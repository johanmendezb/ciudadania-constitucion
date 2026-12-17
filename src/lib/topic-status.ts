import type { Certainty } from "@/content/schema";
import { getRegistry } from "@/content/loader";
import type { Topic } from "@/content/topics";
import {
  PENDING_LABELS,
  deriveProvisionStatus,
  type CorporationKey,
  type DerivedStatus,
} from "@/domain/status/derive";

export const CERTAINTY_EXPLAIN: Record<Certainty, string> = {
  official_text: "Viene del texto que publicó el Congreso.",
  official_vote: "Viene de un acta o registro oficial de votación.",
  official_record: "Es un hecho que consta en un documento oficial, pero no es una votación.",
  reported_vote: "Lo reportó la prensa y todavía no tenemos el acta oficial. Puede cambiar.",
  secondary_analysis: "Es la lectura de un tercero (un gremio, un medio, un centro de estudios), no una fuente oficial.",
  editorial_analysis: "Es nuestra explicación, revisada contra las fuentes. Es una interpretación, no una norma.",
  illustrative_example: "Es un ejemplo con números redondos para entender; no es el cálculo de tu caso.",
};

export type ProvisionStatusRow = { id: string; label: string; status: DerivedStatus; inFirstDebateText: boolean };

/** La disposicion tiene una ProvisionVersion en la version legislativa de etapa first_debate_approved. */
export function isInFirstDebateText(provisionId: string): boolean {
  const reg = getRegistry();
  const stageById = new Map(reg.versions.map((v) => [v.id, v.stage]));
  return reg.provisionVersions.some(
    (pv) => pv.provisionId === provisionId && stageById.get(pv.legislativeVersionId) === "first_debate_approved",
  );
}

/** Estado derivado de una disposicion con la regla de herencia del primer debate (ampliacion de D-023). */
export function provisionStatusById(provisionId: string, projectId: string): DerivedStatus {
  const events = getRegistry().events.filter((e) => e.projectId === projectId);
  return deriveProvisionStatus(provisionId, events, { inFirstDebateText: isInFirstDebateText(provisionId) });
}

export function topicProvisionStatuses(topic: Topic): ProvisionStatusRow[] {
  const rows: ProvisionStatusRow[] = [];
  for (const id of topic.provisionIds) {
    const provision = getRegistry().provisions.find((p) => p.id === id);
    if (provision) {
      rows.push({ id, label: provision.label, status: provisionStatusById(id, topic.projectId), inFirstDebateText: isInFirstDebateText(id) });
    }
  }
  return rows;
}

/**
 * Disposicion principal del tema: la primera listada en el tema que este en el texto aprobado
 * en primer debate; si ninguna lo esta, la primera listada.
 */
export function mainProvisionRow(rows: ProvisionStatusRow[]): ProvisionStatusRow | undefined {
  return rows.find((r) => r.inFirstDebateText) ?? rows[0];
}

export type TopicChip = { tone: "pending" | "warn" | "ok"; text: string };

const PLACE: Record<CorporationKey, string> = {
  joint_committees: "comisiones",
  chamber: "plenaria de la Cámara",
  senate: "plenaria del Senado",
};
const VERBS: Partial<Record<string, string>> = {
  approved: "Aprobado",
  deleted_by_proposition: "Eliminado",
  rejected: "Rechazado",
};
const KEYS: CorporationKey[] = ["joint_committees", "chamber", "senate"];

/** Firma comparable del avance de una disposicion (para detectar estados distintos dentro de un tema). */
function signature(st: DerivedStatus): string {
  return KEYS.map((k) => st[k]?.eventType ?? "-").join("|") + "#" + st.pending.join(",");
}

/** Texto corto de avance: siempre dice quien aprobo o elimino y que falta. Nunca "Aprobado" suelto. */
export function describeProgress(st: DerivedStatus): { text: string; removedInBoth: boolean } {
  const groups: Array<{ verb: string; places: string[] }> = [];
  let reported = false;
  for (const k of KEYS) {
    const ev = st[k];
    const verb = ev ? VERBS[ev.eventType] : undefined;
    if (!ev || !verb) continue;
    if (ev.certainty === "reported_vote") reported = true;
    const place = PLACE[k];
    const last = groups[groups.length - 1];
    if (last && last.verb === verb) last.places.push(place);
    else groups.push({ verb, places: [place] });
  }
  const removedInBoth =
    ["chamber", "senate"].every((k) => {
      const t = st[k as CorporationKey]?.eventType;
      return t === "rejected" || t === "deleted_by_proposition";
    });
  const said = groups.map((g, i) => `${i === 0 ? g.verb : g.verb.toLowerCase()} en ${g.places.join(" y en ")}`);
  const parts: string[] = [];
  if (said.length > 0) parts.push(said.join(" y luego ") + (reported ? " (reportado por prensa)" : ""));
  if (!removedInBoth) {
    const plenaries = st.pending.filter((s) => s === "chamber_plenary" || s === "senate_plenary");
    const next = plenaries.length > 0 ? plenaries : st.pending.slice(0, 1).filter((s) => s !== "first_debate");
    if (next.length > 0) parts.push(`falta ${next.map((s) => PENDING_LABELS[s]).join(" y ")}`);
    if (st.pending.includes("first_debate") && (st.chamber || st.senate)) {
      parts.push("sin registro del primer debate en comisiones para este artículo");
    } else if (st.pending.includes("first_debate") && parts.length === 0) {
      parts.push("falta primer debate en comisiones");
    }
  }
  return { text: parts.join(" · ") || "En trámite", removedInBoth };
}

/** Etiqueta corta de estado para tarjetas: estado agregado a partir de la disposicion principal del tema. */
export function topicChip(topic: Topic): TopicChip {
  const rows = topicProvisionStatuses(topic);
  const main = mainProvisionRow(rows);
  if (!main) return { tone: "pending", text: "En trámite" };
  if (main.status.inForce) return { tone: "ok", text: "Verifica la vigencia en la fuente oficial" };
  const { text, removedInBoth } = describeProgress(main.status);
  const differs = rows.some((r) => signature(r.status) !== signature(main.status));
  const label = differs ? `${text} · algunos puntos tienen un estado distinto` : text;
  return { tone: removedInBoth ? "warn" : "pending", text: label };
}
