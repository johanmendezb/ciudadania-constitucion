/**
 * Orientador de vias (docs/06, docs/09). Funcion pura: nunca dice "procede" ni "es inconstitucional";
 * solo orienta (posible ruta / informacion insuficiente / no parece la via adecuada).
 * El texto de cada hoja vive en content/orientador.json (D-013): aqui solo hay identificadores.
 */

export type DocType = "observacion-ponentes" | "derecho-peticion" | "tutela" | "accion-publica";
export const DOC_TYPES: DocType[] = ["observacion-ponentes", "derecho-peticion", "tutela", "accion-publica"];

export type Verdict = "posible_ruta" | "informacion_insuficiente" | "no_adecuada";
export const VERDICT_LABELS: Record<Verdict, string> = {
  posible_ruta: "Posible ruta",
  informacion_insuficiente: "Información insuficiente",
  no_adecuada: "No parece la vía adecuada",
};

export const GOALS = ["entender", "peticion", "tutela", "norma", "no-se"] as const;
export type Goal = (typeof GOALS)[number];
export const CONCRETE = ["concreta", "general", "no-se"] as const;
export type Concrete = (typeof CONCRETE)[number];
export const MOTIVES = ["desacuerdo", "contradiccion", "jep", "no-se"] as const;
export type Motive = (typeof MOTIVES)[number];
export const EXACT_TEXT = ["si", "no"] as const;
export type ExactText = (typeof EXACT_TEXT)[number];

export type Answers = {
  goal?: Goal;
  /** Solo si goal = tutela: la situacion es concreta (te paso a ti) o es una ley en general. */
  concrete?: Concrete;
  /** Solo si goal = norma: que te preocupa de la norma. */
  motive?: Motive;
  /** Solo si goal = norma y motive = contradiccion: tienes el texto exacto y su publicacion oficial. */
  exactText?: ExactText;
};

/** Estado derivado del proyecto (src/domain/status/derive.ts). */
export type ProjectLegalStatus = { inForce: boolean };

export const LEAF_IDS = [
  "sin-respuesta",
  "entender-en-tramite",
  "entender-vigente",
  "peticion-posible",
  "tutela-faltan-datos",
  "tutela-abstracta",
  "tutela-posible",
  "norma-faltan-datos",
  "norma-desacuerdo",
  "norma-jep",
  "accion-publica-bloqueada",
  "accion-publica-sin-texto",
  "accion-publica-texto-pendiente",
  "accion-publica-posible",
  "no-se",
] as const;
export type LeafId = (typeof LEAF_IDS)[number];

export type LegalPathResult = {
  leafId: LeafId;
  verdict: Verdict;
  /** La via pedida esta bloqueada por el estado del proyecto (T-01). */
  blocked: boolean;
  /** Documentos que se ofrecen (la puerta de cada uno se evalua aparte, en gates.ts). */
  routes: DocType[];
};

function participation(status: ProjectLegalStatus): DocType[] {
  return status.inForce ? ["derecho-peticion"] : ["observacion-ponentes", "derecho-peticion"];
}

const res = (leafId: LeafId, verdict: Verdict, routes: DocType[], blocked = false): LegalPathResult => ({
  leafId, verdict, routes, blocked,
});

export function evaluateLegalPath(answers: Answers, status: ProjectLegalStatus): LegalPathResult {
  switch (answers.goal) {
    case undefined:
      return res("sin-respuesta", "informacion_insuficiente", []);
    case "entender":
      return status.inForce
        ? res("entender-vigente", "posible_ruta", ["derecho-peticion"])
        : res("entender-en-tramite", "posible_ruta", ["observacion-ponentes", "derecho-peticion"]);
    case "peticion":
      return res("peticion-posible", "posible_ruta", ["derecho-peticion"]);
    case "tutela":
      if (answers.concrete === "concreta") return res("tutela-posible", "posible_ruta", ["tutela"]);
      if (answers.concrete === "general") {
        // Docs/10 §3: tutela abstracta contra una ley se bloquea y se redirige.
        return res("tutela-abstracta", "no_adecuada", status.inForce ? ["accion-publica", "derecho-peticion"] : participation(status), true);
      }
      return res("tutela-faltan-datos", "informacion_insuficiente", []);
    case "norma": {
      if (answers.motive === "jep") return res("norma-jep", "no_adecuada", participation(status));
      if (answers.motive === "desacuerdo") return res("norma-desacuerdo", "no_adecuada", participation(status));
      if (answers.motive !== "contradiccion") return res("norma-faltan-datos", "informacion_insuficiente", participation(status));
      // T-01: mientras el proyecto no sea norma vigente (sancionado y publicado oficialmente), la via esta bloqueada.
      if (!status.inForce) return res("accion-publica-bloqueada", "no_adecuada", participation(status), true);
      if (answers.exactText === "no") return res("accion-publica-sin-texto", "informacion_insuficiente", ["derecho-peticion"]);
      if (answers.exactText !== "si") return res("accion-publica-texto-pendiente", "informacion_insuficiente", []);
      return res("accion-publica-posible", "posible_ruta", ["accion-publica"]);
    }
    case "no-se":
      return res("no-se", "informacion_insuficiente", []);
  }
}
