import { z } from "zod";
import { FIELD_LABELS, type FieldId } from "../fields";
import { renderOutcome } from "../outcomes";
import type { ImpactBasis, ImpactResult, ImpactStatus, Scenario, SlotValue } from "../types";
import { VERSION_NAMES } from "../versions";

export type VersionData = {
  /** Fuentes de la propuesta en esa version (PDF del texto). */
  sourceIds: string[];
  provisionVersionIds: string[];
  basis: ImpactBasis;
};

export type Intent = "trabajo" | "empresa" | "caja" | "renta";
export type ProfileId = "trabajador" | "independiente" | "empleador-sociedad" | "empleador-natural" | "afiliado-caja";

export type RuleMeta = {
  ruleId: string;
  topicSlug: string;
  title: string;
  /** Pregunta que la regla responde, en lenguaje claro. */
  question: string;
  intents: Intent[];
  /** Perfiles que pueden usar la regla. Vacio: cualquiera. */
  profiles: ProfileId[];
  fieldIds: FieldId[];
  /** Disposiciones del registro que la regla modela (para el estado por camara). */
  provisionIds: string[];
  todaySourceIds: string[];
  versions: Record<string, VersionData>;
  /** Todos los codigos de resultado que la regla puede devolver (el test de cobertura exige su texto). */
  outcomeCodes: string[];
};

export type RuleFn = (input: unknown, versionId?: string) => ImpactResult;

export type Rule = { meta: RuleMeta; evaluate: RuleFn };

type MakeArgs = {
  status: ImpactStatus;
  outcomeCode: string;
  slots: Record<string, SlotValue>;
  today?: Scenario;
  proposal?: Scenario;
  difference?: Scenario;
  assumptions?: string[];
  missingFields?: string[];
};

const FALLBACK: VersionData = { sourceIds: [], provisionVersionIds: [], basis: "texto-ocr" };

export function makeResult(meta: RuleMeta, versionId: string, a: MakeArgs): ImpactResult {
  const v = meta.versions[versionId] ?? FALLBACK;
  const rendered = renderOutcome(meta.ruleId, a.outcomeCode, versionId, a.slots);
  return {
    ruleId: meta.ruleId,
    topicSlug: meta.topicSlug,
    status: a.status,
    outcomeCode: a.outcomeCode,
    ...(a.today ? { today: a.today } : {}),
    ...(a.proposal ? { proposal: a.proposal } : {}),
    ...(a.difference ? { difference: a.difference } : {}),
    explanation: rendered.explanation,
    assumptions: a.assumptions ?? [],
    sourceIds: v.sourceIds,
    todaySourceIds: meta.todaySourceIds,
    provisionVersionIds: v.provisionVersionIds,
    basis: v.basis,
    versionId,
    ...(a.missingFields ? { missingFields: a.missingFields } : {}),
    slots: a.slots,
    texts: rendered.texts,
  };
}

const campos = (ids: string[]) => ids.map((i) => FIELD_LABELS[i] ?? i).join("; ");

/** T-08: sin los datos que la regla necesita no se calcula nada. */
export function needsData(meta: RuleMeta, versionId: string, missing: FieldId[], partial?: Pick<MakeArgs, "today" | "slots" | "assumptions"> & { outcomeCode?: string }): ImpactResult {
  return makeResult(meta, versionId, {
    status: "needs_more_data",
    outcomeCode: partial?.outcomeCode ?? "datos_faltantes",
    slots: { campos: campos(missing), ...(partial?.slots ?? {}) },
    ...(partial?.today ? { today: partial.today } : {}),
    assumptions: partial?.assumptions ?? [],
    missingFields: missing,
  });
}

export function invalidData(meta: RuleMeta, versionId: string, fields: string[]): ImpactResult {
  return makeResult(meta, versionId, {
    status: "needs_more_data",
    outcomeCode: "datos_invalidos",
    slots: { campos: campos(fields) },
    missingFields: fields,
  });
}

/** La regla no esta cargada para esa version del proyecto: no se adivina (T-09). */
export function unsupportedVersion(meta: RuleMeta, versionId: string): ImpactResult {
  return makeResult(meta, versionId, {
    status: "pending_source",
    outcomeCode: "version_no_cargada",
    slots: { version: VERSION_NAMES[versionId] ?? versionId },
  });
}

/** Lee la entrada con Zod. Devuelve los campos invalidos (nombres de campo) o los datos. */
export function readInput<S extends z.ZodType>(
  schema: S,
  input: unknown,
): { ok: true; data: z.infer<S> } | { ok: false; fields: string[] } {
  const parsed = schema.safeParse(input ?? {});
  if (parsed.success) return { ok: true, data: parsed.data };
  const fields = [...new Set(parsed.error.issues.map((i) => String(i.path[0] ?? "")).filter(Boolean))];
  return { ok: false, fields: fields.length > 0 ? fields : ["entrada"] };
}

export const amount = () => z.number().finite().min(0).optional();
export const positive = () => z.number().finite().positive().optional();
