/**
 * Puerta de la tutela (docs/06 §5, docs/10 §3, Decreto 2591 de 1991 art. 6). Funcion pura.
 * Evalua si el relato permite siquiera preparar un borrador; nunca promete procedencia.
 */
import type { Verdict } from "./evaluate";

export const TUTELA_SCOPE = ["situacion-concreta", "ley-en-general"] as const;
export const TUTELA_TIMING = ["actual", "amenaza-inminente", "continua", "ya-termino"] as const;
export const TUTELA_OTHER_MEANS = ["no-hay", "hay-no-idoneos", "hay-sin-usar"] as const;
export const TUTELA_IMMEDIACY = ["reciente", "antigua-con-razon", "antigua-sin-razon"] as const;

export type TutelaAnswers = {
  scope?: (typeof TUTELA_SCOPE)[number];
  facts?: string;
  right?: string;
  responsible?: string;
  timing?: (typeof TUTELA_TIMING)[number];
  otherMeans?: (typeof TUTELA_OTHER_MEANS)[number];
  /** Por que los otros medios no son idoneos o eficaces en tu caso concreto. */
  otherMeansWhy?: string;
  irreparable?: "si" | "no";
  immediacy?: (typeof TUTELA_IMMEDIACY)[number];
  immediacyWhy?: string;
  evidence?: string;
  request?: string;
};

export const TUTELA_REASONS = [
  "abstracta",
  "sin-alcance",
  "sin-hechos",
  "sin-derecho",
  "sin-responsable",
  "dano-consumado",
  "sin-actualidad",
  "subsidiariedad-sin-usar",
  "subsidiariedad-sin-explicar",
  "inmediatez-sin-razon",
  "inmediatez-sin-explicar",
  "sin-pretension",
] as const;
export type TutelaReason = (typeof TUTELA_REASONS)[number];

export type TutelaGateResult = {
  verdict: Verdict;
  /** Si hay un bloqueo (la tutela no parece la via) frente a solo faltar informacion. */
  blocked: boolean;
  reasons: TutelaReason[];
};

export const MIN_FACTS_CHARS = 40;
const filled = (s: string | undefined, min = 3) => (s ?? "").trim().length >= min;

export function evaluateTutelaGate(a: TutelaAnswers): TutelaGateResult {
  if (a.scope === "ley-en-general") {
    return { verdict: "no_adecuada", blocked: true, reasons: ["abstracta"] };
  }
  const reasons: TutelaReason[] = [];
  let blocked = false;
  if (!filled(a.facts, MIN_FACTS_CHARS)) reasons.push("sin-hechos");
  if (!filled(a.right)) reasons.push("sin-derecho");
  if (!filled(a.responsible)) reasons.push("sin-responsable");
  if (a.timing === "ya-termino") {
    reasons.push("dano-consumado");
    blocked = true;
  } else if (a.timing === undefined) reasons.push("sin-actualidad");
  if (a.otherMeans === "hay-sin-usar" && a.irreparable !== "si") reasons.push("subsidiariedad-sin-usar");
  if (a.otherMeans === "hay-no-idoneos" && !filled(a.otherMeansWhy, 20)) reasons.push("subsidiariedad-sin-explicar");
  if (a.otherMeans === undefined) reasons.push("subsidiariedad-sin-explicar");
  if (a.immediacy === "antigua-sin-razon") reasons.push("inmediatez-sin-razon");
  if (a.immediacy === "antigua-con-razon" && !filled(a.immediacyWhy, 20)) reasons.push("inmediatez-sin-explicar");
  if (a.immediacy === undefined) reasons.push("inmediatez-sin-explicar");
  if (!filled(a.request, 10)) reasons.push("sin-pretension");
  if (a.scope !== "situacion-concreta") reasons.unshift("sin-alcance");
  const uniq = [...new Set(reasons)];
  if (uniq.length === 0) return { verdict: "posible_ruta", blocked: false, reasons: [] };
  return { verdict: blocked ? "no_adecuada" : "informacion_insuficiente", blocked, reasons: uniq };
}
