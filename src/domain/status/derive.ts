import type { Certainty, Corporation, EventType, LegislativeEvent } from "@/content/schema";
import { CERTAINTY_LABELS, CORPORATION_LABELS, CORPORATION_SHORT, EVENT_TYPE_LABELS } from "@/lib/labels";
import { formatDate } from "@/lib/format";

export type PendingStage =
  | "first_debate"
  | "chamber_plenary"
  | "senate_plenary"
  | "conciliation"
  | "sanction"
  | "official_publication";

export const PENDING_STAGES: PendingStage[] = [
  "first_debate", "chamber_plenary", "senate_plenary", "conciliation", "sanction", "official_publication",
];

export const PENDING_LABELS: Record<PendingStage, string> = {
  first_debate: "primer debate en comisiones",
  chamber_plenary: "plenaria de la Cámara",
  senate_plenary: "plenaria del Senado",
  conciliation: "conciliación",
  sanction: "sanción presidencial",
  official_publication: "publicación oficial",
};

export type LatestEvent = {
  eventId: string;
  date: string;
  eventType: EventType;
  certainty: Certainty;
  sourceIds: string[];
  discrepancyNote?: string;
  /** El evento es del proyecto (sin disposicion) y se aplica por la regla de D-023 (ampliacion): texto aprobado en primer debate. */
  inheritedFromProject?: boolean;
};

export type CorporationKey = "chamber" | "senate" | "joint_committees";

export type DerivedStatus = {
  chamber: LatestEvent | null;
  senate: LatestEvent | null;
  joint_committees: LatestEvent | null;
  pending: PendingStage[];
  inForce: boolean;
  /** Todos los eventos (incluidos los sustituidos), en orden cronologico. */
  history: Array<LegislativeEvent & { superseded: boolean }>;
};

// "official_record" (hecho oficial que no es votacion, p. ej. una noticia o un decreto) NO cuenta para la vigencia (D-024).
const OFFICIAL: Certainty[] = ["official_text", "official_vote"];

function sortChrono(events: LegislativeEvent[]): LegislativeEvent[] {
  return events
    .map((e, i) => ({ e, i }))
    .sort((a, b) => (a.e.date < b.e.date ? -1 : a.e.date > b.e.date ? 1 : a.i - b.i))
    .map((x) => x.e);
}

function targets(c: Corporation): CorporationKey[] {
  if (c === "both") return ["chamber", "senate"];
  if (c === "na") return [];
  return [c];
}

/** Nucleo comun: deriva el estado a partir de un conjunto de eventos ya filtrado. */
export function deriveStatusFromEvents(events: LegislativeEvent[], inheritedIds: ReadonlySet<string> = new Set()): DerivedStatus {
  const ordered = sortChrono(events);
  const supersededIds = new Set(ordered.flatMap((e) => (e.supersedesEventId ? [e.supersedesEventId] : [])));
  const history = ordered.map((e) => ({ ...e, superseded: supersededIds.has(e.id) }));
  const active = ordered.filter((e) => !supersededIds.has(e.id));

  const latest: Record<CorporationKey, LatestEvent | null> = { chamber: null, senate: null, joint_committees: null };
  for (const e of active) {
    for (const key of targets(e.corporation)) {
      latest[key] = {
        eventId: e.id, date: e.date, eventType: e.eventType, certainty: e.certainty,
        sourceIds: e.sourceIds, discrepancyNote: e.discrepancyNote,
        ...(inheritedIds.has(e.id) ? { inheritedFromProject: true } : {}),
      };
    }
  }

  const done = new Set<PendingStage>();
  for (const e of active) {
    if (e.eventType === "approved") {
      if (e.corporation === "joint_committees") done.add("first_debate");
      if (e.corporation === "chamber" || e.corporation === "both") done.add("chamber_plenary");
      if (e.corporation === "senate" || e.corporation === "both") done.add("senate_plenary");
      // Un acta de aprobacion de ambas camaras se toma como conciliacion resuelta.
      if (e.corporation === "both") done.add("conciliation");
    }
    if (e.eventType === "sanctioned") done.add("sanction");
    if (e.eventType === "published") done.add("official_publication");
  }

  const hasOfficial = (type: EventType) => active.some((e) => e.eventType === type && OFFICIAL.includes(e.certainty));
  return {
    ...latest,
    pending: PENDING_STAGES.filter((s) => !done.has(s)),
    inForce: hasOfficial("sanctioned") && hasOfficial("published"),
    history,
  };
}

export type ProvisionStatusOptions = {
  /** La disposicion tiene una ProvisionVersion en la version legislativa de etapa first_debate_approved. */
  inFirstDebateText?: boolean;
};

/**
 * Estado de una disposicion: sus propios eventos mas los eventos de todo el proyecto
 * que solo pueden aplicar a la norma completa.
 *
 * - Sancion y publicacion (D-023): se heredan siempre.
 * - Ampliacion de D-023: un evento `approved` de las comisiones conjuntas sin disposicion
 *   (aprobacion del texto en primer debate) se aplica a la disposicion SOLO si esta tiene una
 *   ProvisionVersion en el texto aprobado en primer debate (`inFirstDebateText`). Un articulo que
 *   no estaba en ese texto no hereda la aprobacion. Si la disposicion ya tiene su propio evento
 *   de comisiones, manda el propio. Los eventos de plenaria del proyecto NO se propagan.
 *   Se conserva la certeza del evento de origen y el estado marca `inheritedFromProject`.
 */
export function deriveProvisionStatus(
  provisionId: string,
  events: LegislativeEvent[],
  opts: ProvisionStatusOptions = {},
): DerivedStatus {
  const own = events.filter((e) => e.provisionId === provisionId);
  const hasOwnCommittee = own.some((e) => e.eventType === "approved" && e.corporation === "joint_committees");
  const inherited = events.filter(
    (e) =>
      e.provisionId === undefined &&
      (e.eventType === "sanctioned" ||
        e.eventType === "published" ||
        (opts.inFirstDebateText === true &&
          !hasOwnCommittee &&
          e.eventType === "approved" &&
          e.corporation === "joint_committees")),
  );
  const propagated = new Set(
    inherited.filter((e) => e.eventType === "approved").map((e) => e.id),
  );
  return deriveStatusFromEvents([...own, ...inherited], propagated);
}

/** Estado a nivel de proyecto: solo eventos sin disposicion asociada. */
export function deriveProjectStatus(projectId: string, events: LegislativeEvent[]): DerivedStatus {
  return deriveStatusFromEvents(events.filter((e) => e.projectId === projectId && e.provisionId === undefined));
}

export const INHERITED_NOTE = "(aplica a todo el texto aprobado en primer debate)";

function describeEvent(key: CorporationKey, ev: LatestEvent): string {
  const who = CORPORATION_LABELS[key];
  const when = formatDate(ev.date);
  const cert = CERTAINTY_LABELS[ev.certainty];
  const withNote = ev.discrepancyNote ? ` Discrepancia señalada: ${ev.discrepancyNote}` : "";
  const text =
    ev.eventType === "approved"
      ? `Aprobado por ${who} el ${when}`
      : `${EVENT_TYPE_LABELS[ev.eventType]} (${who}) el ${when}`;
  const scope = ev.inheritedFromProject ? ` ${INHERITED_NOTE}` : "";
  return `${text} [${cert}]${scope}.${withNote}`;
}

/** Texto en espanol: siempre dice quien, cuando y que falta. Nunca un "Aprobado" suelto. */
export function formatStatusLabel(status: DerivedStatus): string {
  const parts: string[] = [];
  for (const key of ["joint_committees", "chamber", "senate"] as CorporationKey[]) {
    const ev = status[key];
    parts.push(ev ? describeEvent(key, ev) : `${CORPORATION_SHORT[key]}: sin eventos registrados.`);
  }
  parts.push(
    status.pending.length > 0
      ? `Pendiente: ${status.pending.map((s) => PENDING_LABELS[s]).join(", ")}.`
      : "No quedan etapas pendientes registradas.",
  );
  parts.push(
    status.inForce
      ? "Sanción y publicación oficial registradas; verifique la vigencia específica en la fuente."
      : "No es norma vigente.",
  );
  return parts.join(" ");
}
