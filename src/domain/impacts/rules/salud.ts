import { z } from "zod";
import { r6 } from "../numbers";
import {
  VERSION_APROBADO_PRIMER_DEBATE as APR,
  VERSION_PONENCIA_SEGUNDO_DEBATE as SEG,
  VERSION_RADICADO as RAD,
  DEFAULT_VERSION_ID,
} from "../versions";
import { amount, invalidData, makeResult, needsData, readInput, unsupportedVersion, type Rule, type RuleMeta } from "./common";

export const meta: RuleMeta = {
  ruleId: "salud-cotizacion",
  topicSlug: "cotizacion-salud-por-tramos",
  title: "Cotización a salud por tramos de ingreso",
  question: "¿Cuánto cotizaría yo a salud?",
  intents: ["trabajo"],
  profiles: ["trabajador", "independiente"],
  fieldIds: ["vinculacion", "ibc"],
  provisionIds: ["pl-477-2026-salud-ley-100-art-204"],
  todaySourceIds: ["src-senado-ley-100-1993-art-204", "src-senado-ley-1122-2007-art-10"],
  versions: {
    [RAD]: { sourceIds: ["src-camara-radicado-pdf"], provisionVersionIds: ["pl-477-2026-salud-ley-100-art-204-rad"], basis: "texto-oficial" },
    [APR]: { sourceIds: ["src-camara-texto-aprobado-primer-debate-pdf"], provisionVersionIds: ["pl-477-2026-salud-ley-100-art-204-apr"], basis: "texto-ocr" },
    [SEG]: { sourceIds: ["src-camara-ponencia-segundo-debate-pdf"], provisionVersionIds: ["pl-477-2026-salud-ley-100-art-204-seg"], basis: "texto-ocr" },
  },
  outcomeCodes: ["aporte_igual", "aporte_sube", "aporte_baja", "ibc_bajo_minimo", "ibc_sobre_tabla"],
};

/** Hasta cuantos SMLMV llega cada tramo (el tramo incluye su limite superior) y el porcentaje que cotiza el trabajador. */
type Tabla = { hasta: number; pct: number }[];

const DEP_RAD: Tabla = [
  { hasta: 2, pct: 4 }, { hasta: 4, pct: 5.5 }, { hasta: 5, pct: 6 }, { hasta: 10, pct: 6.5 },
  { hasta: 15, pct: 7 }, { hasta: 20, pct: 7.5 }, { hasta: 25, pct: 8 },
];
const DEP_P: Tabla = [
  { hasta: 2, pct: 4 }, { hasta: 3, pct: 4.5 }, { hasta: 4, pct: 5 }, { hasta: 5, pct: 6 },
  { hasta: 10, pct: 7 }, { hasta: 15, pct: 8 }, { hasta: 20, pct: 8.5 }, { hasta: 25, pct: 9 },
];
const IND: Tabla = [
  { hasta: 2, pct: 12.5 }, { hasta: 4, pct: 13 }, { hasta: 5, pct: 13.5 }, { hasta: 10, pct: 14 },
  { hasta: 15, pct: 14.5 }, { hasta: 20, pct: 15 }, { hasta: 25, pct: 15.5 },
];

export const TABLAS: Record<string, { dependiente: Tabla; independiente: Tabla }> = {
  [RAD]: { dependiente: DEP_RAD, independiente: IND },
  [APR]: { dependiente: DEP_P, independiente: IND },
  [SEG]: { dependiente: DEP_P, independiente: IND },
};

/** Ley 100 de 1993 art. 204 (Ley 1122 de 2007, art. 10): 12,5% del ingreso; 4% a cargo del trabajador. */
const HOY = { dependiente: 4, independiente: 12.5 };

const schema = z.object({ vinculacion: z.enum(["dependiente", "independiente"]).optional(), ibc: amount() });

function tramoLabel(tabla: Tabla, i: number): string {
  const t = tabla[i] as { hasta: number };
  if (i === 0) return `hasta ${t.hasta} SMLMV`;
  return `más de ${(tabla[i - 1] as { hasta: number }).hasta} y hasta ${t.hasta} SMLMV`;
}

export function evaluate(input: unknown, versionId: string = DEFAULT_VERSION_ID) {
  if (!meta.versions[versionId]) return unsupportedVersion(meta, versionId);
  const r = readInput(schema, input);
  if (!r.ok) return invalidData(meta, versionId, r.fields);
  const { vinculacion, ibc } = r.data;
  const missing = ([["vinculacion", vinculacion], ["ibc", ibc]] as const).filter(([, v]) => v === undefined).map(([k]) => k);
  if (missing.length > 0) return needsData(meta, versionId, missing);
  const v = vinculacion as "dependiente" | "independiente";
  const base = r6(ibc as number);
  const tabla = (TABLAS[versionId] as (typeof TABLAS)[string])[v];
  const vinculacionTxt = v === "dependiente" ? "trabajador con contrato" : "trabajador independiente";
  const assumptions =
    v === "dependiente"
      ? [
          "Se supone que tu ingreso base de cotización es tu sueldo mensual. Solo se compara tu parte; la del empleador (8,5%) no cambia en el texto.",
          "No se aplica ningún tope del ingreso base ni los regímenes especiales y de excepción.",
          "Se supone que el porcentaje del tramo se aplica a todo el ingreso base, como dice el texto.",
        ]
      : [
          "El ingreso base de cotización lo escribes tú. No lo estimamos a partir de tus ingresos porque la regla del 40% no se encontró en las leyes consolidadas consultadas.",
          "Se compara la cotización total del independiente: 12,5% hoy y el porcentaje de la tabla de la propuesta.",
          "Se supone que el porcentaje del tramo se aplica a todo el ingreso base, como dice el texto.",
        ];
  const slots = { vinculacion: vinculacionTxt, ibc: base };
  if (base < 1) return needsData(meta, versionId, ["ibc"], { outcomeCode: "ibc_bajo_minimo", slots, assumptions });
  const idx = tabla.findIndex((t) => base <= t.hasta);
  if (idx < 0) {
    return makeResult(meta, versionId, { status: "pending_source", outcomeCode: "ibc_sobre_tabla", slots, assumptions });
  }
  const pctProp = (tabla[idx] as { pct: number }).pct;
  const pctHoy = HOY[v];
  const aporteHoy = r6((base * pctHoy) / 100);
  const aporteProp = r6((base * pctProp) / 100);
  const dif = r6(aporteProp - aporteHoy);
  return makeResult(meta, versionId, {
    status: "calculable",
    outcomeCode: dif > 0 ? "aporte_sube" : dif < 0 ? "aporte_baja" : "aporte_igual",
    slots: { ...slots, tarifaHoy: pctHoy, tarifaProp: pctProp, aporteHoy, aporteProp, diferencia: Math.abs(dif), tramoProp: tramoLabel(tabla, idx) },
    today: { ibcSmlmv: base, porcentaje: pctHoy, aporteMensualSmlmv: aporteHoy },
    proposal: { ibcSmlmv: base, porcentaje: pctProp, aporteMensualSmlmv: aporteProp, tramo: tramoLabel(tabla, idx) },
    difference: { aporteMensualSmlmv: dif },
    assumptions,
  });
}

export const rule: Rule = { meta, evaluate };
