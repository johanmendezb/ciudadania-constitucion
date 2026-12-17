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
  ruleId: "renta-exenta-206-10",
  topicSlug: "renta-personas-naturales",
  title: "Descuento del 25% de los pagos laborales",
  question: "¿Cuánto podría descontar del 25% de mis pagos laborales?",
  intents: ["renta", "trabajo"],
  profiles: [],
  fieldIds: ["pagosLaborales"],
  provisionIds: ["pl-477-2026-renta-et-206-num-10"],
  todaySourceIds: [DIAN],
  versions: {
    [RAD]: { sourceIds: ["src-camara-radicado-pdf"], provisionVersionIds: ["pl-477-2026-renta-et-206-num-10-rad"], basis: "texto-oficial" },
    [APR]: { sourceIds: ["src-camara-texto-aprobado-primer-debate-pdf"], provisionVersionIds: ["pl-477-2026-renta-et-206-num-10-apr"], basis: "texto-ocr" },
    [SEG]: { sourceIds: ["src-camara-ponencia-segundo-debate-pdf"], provisionVersionIds: ["pl-477-2026-renta-et-206-num-10-seg"], basis: "texto-ocr" },
  },
  outcomeCodes: ["sin_cambio", "descuento_baja"],
};

/** ET art. 206 num. 10 (Ley 2277 de 2022, art. 2): 25% de los pagos laborales, hasta 790 UVT al año. */
const TOPE_HOY = 790;
/** Propuesta (art. 47 del radicado; art. 59 de P2): mismo 25%, hasta 630 UVT al año. */
const TOPE_PROP = 630;
const PORCENTAJE = 25;

const schema = z.object({ pagosLaborales: amount() });

const ASSUMPTIONS = [
  "Se supone que no tienes otros ingresos no constitutivos de renta, deducciones ni rentas exentas: el texto manda restarlos antes de calcular el 25%.",
  "No se calcula el límite global de rentas exentas y deducciones del artículo 336 ni el impuesto final.",
];

export function evaluate(input: unknown, versionId: string = DEFAULT_VERSION_ID) {
  if (!meta.versions[versionId]) return unsupportedVersion(meta, versionId);
  const r = readInput(schema, input);
  if (!r.ok) return invalidData(meta, versionId, r.fields);
  if (r.data.pagosLaborales === undefined) return needsData(meta, versionId, ["pagosLaborales"]);
  const pagos = r6(r.data.pagosLaborales);
  const veinticinco = r6((pagos * PORCENTAJE) / 100);
  const hoy = Math.min(veinticinco, TOPE_HOY);
  const prop = Math.min(veinticinco, TOPE_PROP);
  const perdida = r6(hoy - prop);
  return makeResult(meta, versionId, {
    status: "calculable",
    outcomeCode: perdida > 0 ? "descuento_baja" : "sin_cambio",
    slots: { pagos, veinticinco, topeHoy: TOPE_HOY, topeProp: TOPE_PROP, descuentoHoy: hoy, descuentoProp: prop, perdida },
    today: { descuentoUvt: hoy, topeUvt: TOPE_HOY },
    proposal: { descuentoUvt: prop, topeUvt: TOPE_PROP },
    difference: { descuentoUvt: r6(prop - hoy) },
    assumptions: ASSUMPTIONS,
  });
}

export const rule: Rule = { meta, evaluate };
