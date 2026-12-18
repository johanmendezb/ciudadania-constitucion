import { getRegistry } from "@/content/loader";
import type { LegislativeEvent } from "@/content/schema";
import { deriveProjectStatus, type PendingStage } from "@/domain/status/derive";
import { lastReviewDate } from "@/lib/review";

export type StepState = "done" | "current" | "pending";
export type ProgressStep = { key: string; label: string; state: StepState; word: string };
export type Progress = {
  steps: ProgressStep[];
  remaining: number;
  title: string;
  /** ISO de la ultima sesion convocada, si el contenido la trae. */
  sessionsUntil?: string;
  lastReview?: string;
  /** Texto completo para lectores de pantalla. */
  summary: string;
};

const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

/** "17 dic" */
export function shortDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]!.slice(0, 3)}` : iso;
}
/** "21 de diciembre" */
export function dayMonth(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? `${Number(m[3])} de ${MONTHS[Number(m[2]) - 1]}` : iso;
}

/** Fin de las sesiones: endDate del evento si existe; si no, el "al N de mes" de su nota de fuente. */
export function sessionsUntil(events: LegislativeEvent[]): string | undefined {
  const ev = events
    .filter((e) => e.eventType === "session_convened")
    .sort((a, b) => b.date.localeCompare(a.date))[0];
  if (!ev) return undefined;
  if (ev.endDate) return ev.endDate;
  const m = /\bal (\d{1,2}) de (\p{L}+)/u.exec(ev.discrepancyNote ?? "");
  const month = m ? MONTHS.indexOf(m[2]!.toLowerCase()) : -1;
  if (!m || month < 0) return undefined;
  return `${ev.date.slice(0, 4)}-${String(month + 1).padStart(2, "0")}-${m[1]!.padStart(2, "0")}`;
}

/**
 * Pasos calculados del estado derivado a nivel de proyecto (D-039), no escritos a mano.
 * Comisiones: aprobado el texto en primer debate. Plenarias: solo "listo" cuando el evento del proyecto
 * da por aprobado todo el texto (conciliacion resuelta o etapas posteriores); un evento de plenaria
 * suelto (un bloque de articulos, una ponencia) deja el paso "en curso".
 */
export function getProgress(): Progress | null {
  const reg = getRegistry();
  const project = reg.projects[0];
  if (!project) return null;
  const st = deriveProjectStatus(project.id, reg.events);
  const pending = new Set<PendingStage>(st.pending);
  const later = !pending.has("conciliation") || !pending.has("sanction") || !pending.has("official_publication");
  const plenary = (key: "chamber" | "senate", stage: PendingStage): StepState =>
    !pending.has(stage) && later ? "done" : st[key] ? "current" : "pending";
  const flag = (stage: PendingStage): StepState => (pending.has(stage) ? "pending" : "done");
  const raw: Array<[string, string, StepState]> = [
    ["comisiones", "Comisiones", flag("first_debate")],
    ["camara", "Cámara", plenary("chamber", "chamber_plenary")],
    ["senado", "Senado", plenary("senate", "senate_plenary")],
    ["conciliacion", "Conciliación", flag("conciliation")],
    ["sancion", "Sanción", flag("sanction")],
    ["publicacion", "Publicación", flag("official_publication")],
  ];
  const WORD: Record<StepState, string> = { done: "listo", current: "en curso", pending: "pendiente" };
  const steps = raw.map(([key, label, state]) => ({ key, label, state, word: WORD[state] }));
  const remaining = steps.filter((s) => s.state !== "done").length;
  const title =
    remaining === 0 ? "Pasos completos, verifica la vigencia en la fuente oficial"
    : remaining === 1 ? "Falta 1 paso para que sea ley"
    : `Faltan ${remaining} pasos para que sea ley`;
  const until = sessionsUntil(reg.events.filter((e) => e.projectId === project.id));
  const lastReview = lastReviewDate(reg);
  const summary = `${title}. ${steps.map((s) => `${s.label}, ${s.word}`).join(". ")}.${until ? ` Sesiones hasta el ${dayMonth(until)}.` : ""}`;
  return { steps, remaining, title, sessionsUntil: until, lastReview, summary };
}
