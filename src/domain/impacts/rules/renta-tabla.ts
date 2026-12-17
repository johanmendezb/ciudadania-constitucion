import { z } from "zod";
import { r6 } from "../numbers";
import {
  VERSION_APROBADO_PRIMER_DEBATE as APR,
  VERSION_PONENCIA_SEGUNDO_DEBATE as SEG,
  VERSION_RADICADO as RAD,
  DEFAULT_VERSION_ID,
} from "../versions";
import { amount, invalidData, makeResult, needsData, readInput, unsupportedVersion, type Rule, type RuleMeta } from "./common";

const DIAN = "src-dian-normograma-estatuto-tributario-vigente";

export const meta: RuleMeta = {
  ruleId: "renta-tabla-241",
  topicSlug: "renta-personas-naturales",
  title: "Impuesto de renta según la tabla del artículo 241",
  question: "¿Cuánto impuesto de renta saldría por la tabla?",
  intents: ["renta"],
  profiles: [],
  fieldIds: ["rentaLiquida", "pagosLaborales"],
  provisionIds: ["pl-477-2026-renta-et-241-tabla"],
  todaySourceIds: [DIAN],
  versions: {
    [RAD]: { sourceIds: ["src-camara-radicado-pdf"], provisionVersionIds: ["pl-477-2026-renta-et-241-tabla-rad"], basis: "texto-oficial" },
    [APR]: { sourceIds: ["src-camara-texto-aprobado-primer-debate-pdf"], provisionVersionIds: ["pl-477-2026-renta-et-241-tabla-apr"], basis: "texto-ocr" },
    [SEG]: { sourceIds: ["src-camara-ponencia-segundo-debate-pdf"], provisionVersionIds: ["pl-477-2026-renta-et-241-tabla-seg"], basis: "texto-ocr" },
  },
  outcomeCodes: ["sin_cambio", "impuesto_sube", "impuesto_baja", "solo_salario_faltan_deducciones"],
};

/** Un tramo: base en UVT mayor que `desde` y hasta `hasta` (inclusive). Impuesto = (base - desde) x tarifa + fijo. */
export type Tramo = { desde: number; hasta: number; tarifa: number; fijo: number };

/** ET art. 241 vigente (Ley 2010 de 2019, art. 34). Tabla leida visualmente de una imagen del Normograma de la DIAN. */
export const TABLA_HOY: Tramo[] = [
  { desde: 0, hasta: 1090, tarifa: 0, fijo: 0 },
  { desde: 1090, hasta: 1700, tarifa: 19, fijo: 0 },
  { desde: 1700, hasta: 4100, tarifa: 28, fijo: 116 },
  { desde: 4100, hasta: 8670, tarifa: 33, fijo: 788 },
  { desde: 8670, hasta: 18970, tarifa: 35, fijo: 2296 },
  { desde: 18970, hasta: 31000, tarifa: 37, fijo: 5901 },
  { desde: 31000, hasta: Number.POSITIVE_INFINITY, tarifa: 39, fijo: 10352 },
];

/** Tabla propuesta (art. 48 del radicado; art. 60 de P2; art. 61 del texto de primer debate). Mismo contenido en las tres versiones. */
export const TABLA_PROPUESTA: Tramo[] = [
  { desde: 0, hasta: 720, tarifa: 0, fijo: 0 },
  { desde: 720, hasta: 1090, tarifa: 9, fijo: 0 },
  { desde: 1090, hasta: 1700, tarifa: 19, fijo: 33 },
  { desde: 1700, hasta: 4100, tarifa: 28, fijo: 149 },
  { desde: 4100, hasta: 8670, tarifa: 33, fijo: 821 },
  { desde: 8670, hasta: Number.POSITIVE_INFINITY, tarifa: 39, fijo: 2329 },
];

export function tramoDe(tabla: Tramo[], base: number): Tramo {
  const t = tabla.find((x) => base <= x.hasta) ?? (tabla[tabla.length - 1] as Tramo);
  return t;
}

export function impuestoUvt(tabla: Tramo[], base: number): number {
  const t = tramoDe(tabla, base);
  return r6(Math.max(0, base - t.desde) * (t.tarifa / 100) + t.fijo);
}

const schema = z.object({ rentaLiquida: amount(), pagosLaborales: amount() });

const ASSUMPTIONS = [
  "La base es tu renta líquida gravable del año (la que resulta después de restar costos, deducciones y rentas exentas). No la estimamos a partir del salario.",
  "No incluye dividendos con tarifa propia, descuentos tributarios, ganancias ocasionales ni el impuesto de otros años.",
  "Se supone que eres persona natural residente en Colombia.",
  "La tabla de hoy se leyó de una imagen del Normograma de la DIAN y la de la propuesta de un texto leído por OCR: ambas pendientes de una segunda lectura humana.",
];

export function evaluate(input: unknown, versionId: string = DEFAULT_VERSION_ID) {
  if (!meta.versions[versionId]) return unsupportedVersion(meta, versionId);
  const r = readInput(schema, input);
  if (!r.ok) return invalidData(meta, versionId, r.fields);
  const { rentaLiquida, pagosLaborales } = r.data;
  if (rentaLiquida === undefined) {
    // docs/07 seccion 6: con solo el salario faltan deducciones, rentas exentas y otras variables.
    if (pagosLaborales !== undefined) {
      return needsData(meta, versionId, ["rentaLiquida"], { outcomeCode: "solo_salario_faltan_deducciones", slots: { pagosLaborales: r6(pagosLaborales) }, assumptions: ASSUMPTIONS });
    }
    return needsData(meta, versionId, ["rentaLiquida"]);
  }
  const base = r6(rentaLiquida);
  const th = tramoDe(TABLA_HOY, base);
  const tp = tramoDe(TABLA_PROPUESTA, base);
  const hoy = impuestoUvt(TABLA_HOY, base);
  const prop = impuestoUvt(TABLA_PROPUESTA, base);
  const dif = r6(prop - hoy);
  const outcomeCode = dif > 0 ? "impuesto_sube" : dif < 0 ? "impuesto_baja" : "sin_cambio";
  return makeResult(meta, versionId, {
    status: "calculable",
    outcomeCode,
    slots: {
      rentaLiquida: base,
      impuestoHoy: hoy,
      impuestoProp: prop,
      diferencia: Math.abs(dif),
      tarifaHoy: th.tarifa,
      tarifaProp: tp.tarifa,
      desdeHoy: th.desde,
      desdeProp: tp.desde,
      fijoHoy: th.fijo,
      fijoProp: tp.fijo,
    },
    today: { rentaLiquidaUvt: base, impuestoUvt: hoy, tarifaMarginalPct: th.tarifa },
    proposal: { rentaLiquidaUvt: base, impuestoUvt: prop, tarifaMarginalPct: tp.tarifa },
    difference: { impuestoUvt: dif },
    assumptions: ASSUMPTIONS,
  });
}

export const rule: Rule = { meta, evaluate };
