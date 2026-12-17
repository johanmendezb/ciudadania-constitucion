import type { Intent, ProfileId, Rule } from "./rules/common";
import { RULES, getRule } from "./rules-registry";
import type { ImpactResult, SimulatorSummary } from "./types";
import { DEFAULT_VERSION_ID } from "./versions";

export type { ImpactResult, ImpactStatus, ImpactBasis, SimulatorSummary, Scenario } from "./types";
export type { Intent, ProfileId, Rule, RuleMeta } from "./rules/common";
export { DEFAULT_VERSION_ID, SIMULATOR_VERSION_IDS, VERSION_NAMES } from "./versions";

export { RULES, getRule };
export { buildSummaryMarkdown } from "./summary";

export function runRule(ruleId: string, input: unknown, versionId: string = DEFAULT_VERSION_ID): ImpactResult {
  const r = getRule(ruleId);
  if (!r) throw new Error(`Regla desconocida: ${ruleId}`);
  return r.evaluate(input, versionId);
}

export const INTENTS: { id: Intent; label: string; hint: string }[] = [
  { id: "trabajo", label: "Mi trabajo", hint: "Salud, descuentos y lo que te toca como trabajador." },
  { id: "empresa", label: "Mi empresa", hint: "Aportes de nómina y sobretasa de renta." },
  { id: "caja", label: "Mi caja de compensación", hint: "Subsidio familiar en dinero." },
  { id: "renta", label: "Mis impuestos de renta", hint: "Quién declara y cuánto saldría por la tabla." },
];

export const PROFILES: { id: ProfileId; label: string }[] = [
  { id: "trabajador", label: "Trabajo con contrato" },
  { id: "independiente", label: "Soy independiente" },
  { id: "empleador-sociedad", label: "Tengo una empresa o sociedad" },
  { id: "empleador-natural", label: "Soy persona natural y tengo empleados" },
  { id: "afiliado-caja", label: "Estoy afiliado a una caja de compensación" },
];

/** Reglas para una intencion y, si se escogen perfiles, solo las que aplican a alguno de ellos. */
export function rulesFor(intents: Intent[], profiles: ProfileId[]): Rule[] {
  return RULES.filter(
    (r) =>
      r.meta.intents.some((i) => intents.includes(i)) &&
      (r.meta.profiles.length === 0 || profiles.length === 0 || r.meta.profiles.some((p) => profiles.includes(p))),
  );
}

/** Resumen sin montos ni datos personales: solo ids de reglas, codigos de resultado, temas y disposiciones. */
export function buildSimulatorSummary(results: ImpactResult[]): SimulatorSummary {
  const uniq = (xs: string[]) => [...new Set(xs)];
  return {
    ruleIds: uniq(results.map((r) => r.ruleId)),
    outcomeCodes: uniq(results.map((r) => r.outcomeCode)),
    topicSlugs: uniq(results.map((r) => r.topicSlug)),
    provisionVersionIds: uniq(results.flatMap((r) => r.provisionVersionIds)),
  };
}

export { toRuleInput, validateFields, FIELDS, FIELD_BY_ID, isVisible, unitNote } from "./fields";
export type { FieldId, FieldValues, FieldUnits, UnitChoice } from "./fields";
export { summaryLine, OUTCOME_FILES, findOutcome } from "./outcomes";
