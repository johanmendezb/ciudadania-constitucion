import { z } from "zod";
import { r6 } from "../numbers";
import { VERSION_APROBADO_PRIMER_DEBATE as APR, VERSION_PONENCIA_SEGUNDO_DEBATE as SEG, DEFAULT_VERSION_ID } from "../versions";
import { amount, invalidData, makeResult, needsData, readInput, unsupportedVersion, type Rule, type RuleMeta } from "./common";

export const meta: RuleMeta = {
  ruleId: "cuota-monetaria",
  topicSlug: "cajas-de-compensacion",
  title: "Subsidio familiar en dinero (cuota monetaria)",
  question: "¿Tendría derecho al subsidio familiar en dinero?",
  intents: ["caja"],
  profiles: ["trabajador", "afiliado-caja"],
  fieldIds: ["ingresoIndividual", "ingresoPareja", "horasMes"],
  provisionIds: ["pl-477-2026-cajas-art-37"],
  todaySourceIds: ["src-senado-ley-789-2002-art-3"],
  versions: {
    [APR]: { sourceIds: ["src-camara-texto-aprobado-primer-debate-pdf"], provisionVersionIds: ["pl-477-2026-cajas-art-37-apr"], basis: "texto-ocr" },
    [SEG]: { sourceIds: ["src-camara-ponencia-segundo-debate-pdf"], provisionVersionIds: ["pl-477-2026-cajas-art-37-seg"], basis: "texto-ocr" },
  },
  outcomeCodes: [
    "cumple_hoy_cumple_propuesta",
    "cumple_hoy_no_cumple_propuesta",
    "no_cumple_hoy_no_cumple_propuesta",
    "no_cumple_hoy_cumple_propuesta",
  ],
};

/** Ley 789 de 2002, art. 3 (hoy): individual hasta 4 SMLMV, conjunto hasta 6 SMLMV, al menos 96 horas al mes. */
const HOY = { individual: 4, conjunto: 6, horas: 96 };
/** Propuesta (art. 37 de P2 y del texto de primer debate): individual hasta 2, conjunto hasta 3, al menos 96 horas. */
const PROP = { individual: 2, conjunto: 3, horas: 96 };

const schema = z.object({ ingresoIndividual: amount(), ingresoPareja: amount(), horasMes: z.number().finite().min(0).max(744).optional() });

const ASSUMPTIONS = [
  "Solo se revisan los tres límites del inicio del artículo 3 de la Ley 789 de 2002 (ingreso individual, ingreso conjunto y horas). El derecho también depende de otras condiciones, por ejemplo las personas a cargo.",
  "Si no escribiste ingreso de pareja se tomó 0 (sin pareja o sin ingresos de la pareja).",
  "Los topes dicen que el ingreso no debe sobrepasarlos: igual al tope todavía cumple. Las horas deben ser al menos 96.",
];

export function evaluate(input: unknown, versionId: string = DEFAULT_VERSION_ID) {
  if (!meta.versions[versionId]) return unsupportedVersion(meta, versionId);
  const r = readInput(schema, input);
  if (!r.ok) return invalidData(meta, versionId, r.fields);
  const { ingresoIndividual, ingresoPareja, horasMes } = r.data;
  const missing = ([["ingresoIndividual", ingresoIndividual], ["horasMes", horasMes]] as const).filter(([, v]) => v === undefined).map(([k]) => k);
  if (missing.length > 0) return needsData(meta, versionId, missing);
  const indiv = r6(ingresoIndividual as number);
  const pareja = r6(ingresoPareja ?? 0);
  const conjunto = r6(indiv + pareja);
  const horas = horasMes as number;

  const okIndHoy = indiv <= HOY.individual;
  const okConjHoy = conjunto <= HOY.conjunto;
  const okHorasHoy = horas >= HOY.horas;
  const okIndProp = indiv <= PROP.individual;
  const okConjProp = conjunto <= PROP.conjunto;
  const okHorasProp = horas >= PROP.horas;
  const hoy = okIndHoy && okConjHoy && okHorasHoy;
  const prop = okIndProp && okConjProp && okHorasProp;

  return makeResult(meta, versionId, {
    status: "calculable",
    outcomeCode: `${hoy ? "cumple" : "no_cumple"}_hoy_${prop ? "cumple" : "no_cumple"}_propuesta`,
    slots: {
      indiv, pareja, conjunto, horas,
      topeIndHoy: HOY.individual, topeConjHoy: HOY.conjunto, horasMin: HOY.horas,
      topeIndProp: PROP.individual, topeConjProp: PROP.conjunto,
      okIndHoy, okConjHoy, okHorasHoy, okIndProp, okConjProp, okHorasProp,
    },
    today: { cumpleLosLimites: hoy, ingresoIndividualSmlmv: indiv, ingresoConjuntoSmlmv: conjunto, topeIndividualSmlmv: HOY.individual, topeConjuntoSmlmv: HOY.conjunto },
    proposal: { cumpleLosLimites: prop, ingresoIndividualSmlmv: indiv, ingresoConjuntoSmlmv: conjunto, topeIndividualSmlmv: PROP.individual, topeConjuntoSmlmv: PROP.conjunto },
    difference: { cambiaElResultado: hoy !== prop },
    assumptions: ASSUMPTIONS,
  });
}

export const rule: Rule = { meta, evaluate };
