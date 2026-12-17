/**
 * Puertas de cada documento (docs/10 §3 y §4, CLAUDE.md reglas 5 a 8). Funciones puras.
 * La puerta de la accion publica depende del estado DERIVADO del proyecto (src/domain/status/derive.ts):
 * hace falta sancion y publicacion oficial registradas Y un texto oficial publicado y verificado.
 */
import type { LegislativeVersion, ProvisionVersion } from "@/content/schema";
import type { DocType } from "./evaluate";
import { evaluateTutelaGate, type TutelaAnswers } from "./tutela-gate";

export type GateReason = "en-tramite" | "sin-texto-oficial" | "ya-vigente" | "tutela-no-superada";

export type GateResult = {
  enabled: boolean;
  reason?: GateReason;
  /** Documentos que si se pueden preparar mientras esta puerta este cerrada. */
  alternatives: DocType[];
};

export type GateContext = {
  inForce: boolean;
  /** Versiones de disposicion con texto oficial publicado y verificado (ver demandableProvisionVersions). */
  demandableCount: number;
  tutela?: TutelaAnswers;
};

/**
 * Versiones de disposicion que podrian ser objeto de una demanda: pertenecen a una version legislativa en etapa
 * "officially_published" con certeza de texto oficial, tienen texto completo transcrito y verificado.
 */
export function demandableProvisionVersions(
  versions: LegislativeVersion[],
  provisionVersions: ProvisionVersion[],
): ProvisionVersion[] {
  const published = new Set(
    versions.filter((v) => v.stage === "officially_published" && v.certainty === "official_text").map((v) => v.id),
  );
  return provisionVersions.filter(
    (pv) =>
      published.has(pv.legislativeVersionId) &&
      pv.fullText !== null &&
      pv.fullText.trim() !== "" &&
      pv.verificationStatus === "verified" &&
      pv.textOrigin !== "ocr",
  );
}

export function evaluateDocumentGate(doc: DocType, ctx: GateContext): GateResult {
  switch (doc) {
    case "derecho-peticion":
      return { enabled: true, alternatives: [] };
    case "observacion-ponentes":
      // Observar a ponentes solo tiene sentido mientras el proyecto este en tramite.
      return ctx.inForce
        ? { enabled: false, reason: "ya-vigente", alternatives: ["derecho-peticion"] }
        : { enabled: true, alternatives: [] };
    case "tutela": {
      const g = evaluateTutelaGate(ctx.tutela ?? {});
      return g.verdict === "posible_ruta"
        ? { enabled: true, alternatives: [] }
        : { enabled: false, reason: "tutela-no-superada", alternatives: ["derecho-peticion"] };
    }
    case "accion-publica": {
      if (!ctx.inForce) return { enabled: false, reason: "en-tramite", alternatives: ["observacion-ponentes", "derecho-peticion"] };
      if (ctx.demandableCount === 0) return { enabled: false, reason: "sin-texto-oficial", alternatives: ["derecho-peticion"] };
      return { enabled: true, alternatives: [] };
    }
  }
}

// ---------------------------------------------------------------------------
// Validacion del cargo de la accion publica (Decreto 2067 de 1991 art. 2 y cinco requisitos).
// Heuristica de apoyo y NO un dictamen: la revision es de una persona abogada.
// ---------------------------------------------------------------------------

export const REQUISITOS = ["claridad", "certeza", "especificidad", "pertinencia", "suficiencia"] as const;
export type Requisito = (typeof REQUISITOS)[number];

export type CargoValues = Partial<Record<string, string>>;

export type CargoIssueCode =
  | "falta-objeto"
  | "falta-norma-constitucional"
  | "falta-regla-contraste"
  | "falta-conflicto"
  | "desacuerdo-politico"
  | "falta-evidencia"
  | "falta-competencia"
  | "falta-peticion"
  | "vicio-sin-fecha"
  | "falta-cosa-juzgada"
  | "falta-confirmacion";

export type CargoReport = {
  /** Elementos del art. 2 del Decreto 2067 (1 a 5) y requisitos de argumentacion. */
  issues: Array<{ code: CargoIssueCode; requisito?: Requisito }>;
  /** Hay norma acusada con texto literal y publicacion oficial (T-02). */
  hasObject: boolean;
  /** Solo true si no hay ningun problema: habilita el borrador. */
  canGenerate: boolean;
  requisitos: Record<Requisito, boolean>;
};

const POLICY_MARKERS =
  /(no me gusta|injust[oa]|inconvenien|mala idea|me parece (mal|mala)|es un abuso|pol[ií]tic|ideol[oó]g|perjudica|costos[oa]|no estoy de acuerdo)/i;
const ARTICLE_REF = /(art[ií]culo|art\.)\s*\d+/i;

/** Desacuerdo con la politica publica sin ninguna referencia a una regla constitucional (T-03). */
export function isPolicyDisagreement(conflict: string, constitutionalNorms: string): boolean {
  const c = conflict.trim();
  if (c === "") return false;
  return POLICY_MARKERS.test(c) && !ARTICLE_REF.test(constitutionalNorms) && !ARTICLE_REF.test(c);
}

const len = (v: string | undefined) => (v ?? "").trim().length;

export function validateCargo(v: CargoValues): CargoReport {
  const issues: CargoReport["issues"] = [];
  const add = (code: CargoIssueCode, requisito?: Requisito) => issues.push({ code, requisito });

  const hasObject = len(v.norma_identificacion) >= 5 && len(v.norma_texto) >= 20 && len(v.norma_publicacion) >= 5;
  if (!hasObject) add("falta-objeto", "certeza");
  if (len(v.norma_constitucional) < 5) add("falta-norma-constitucional", "especificidad");
  if (len(v.regla_contraste) < 40) add("falta-regla-contraste", "especificidad");
  if (len(v.conflicto) < 80) add("falta-conflicto", "claridad");
  if (isPolicyDisagreement(v.conflicto ?? "", v.norma_constitucional ?? "")) add("desacuerdo-politico", "pertinencia");
  if (len(v.evidencia) < 20) add("falta-evidencia", "suficiencia");
  if (len(v.competencia) < 3) add("falta-competencia");
  if (len(v.peticion) < 3) add("falta-peticion");
  if (len(v.vicio_procedimiento) > 0 && len(v.fecha_publicacion_norma) < 4) add("vicio-sin-fecha");
  if (v.cosa_juzgada !== "revisado") add("falta-cosa-juzgada");
  for (const r of REQUISITOS) if (v[`chk_${r}`] !== "si") add("falta-confirmacion", r);

  const failed = new Set(issues.flatMap((i) => (i.requisito ? [i.requisito] : [])));
  const requisitos = Object.fromEntries(REQUISITOS.map((r) => [r, !failed.has(r)])) as Record<Requisito, boolean>;
  return { issues, hasObject, canGenerate: issues.length === 0, requisitos };
}
