import type { Certainty, Corporation, EventType, VersionStage } from "@/content/schema";

export const CERTAINTY_LABELS: Record<Certainty, string> = {
  official_text: "Texto oficial",
  official_vote: "Votación oficial",
  official_record: "Hecho oficial (no es votación)",
  reported_vote: "Votación reportada por prensa, pendiente de acta",
  secondary_analysis: "Análisis de terceros",
  editorial_analysis: "Análisis editorial revisado",
  illustrative_example: "Ejemplo ilustrativo",
};

export const CORPORATION_LABELS: Record<Corporation, string> = {
  chamber: "la Cámara de Representantes",
  senate: "el Senado",
  joint_committees: "las comisiones conjuntas",
  both: "ambas cámaras",
  na: "no aplica",
};

export const CORPORATION_SHORT: Record<Corporation, string> = {
  chamber: "Cámara",
  senate: "Senado",
  joint_committees: "Comisiones conjuntas",
  both: "Ambas cámaras",
  na: "No aplica",
};

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  filed: "Radicado",
  ponencia_filed: "Ponencia radicada",
  approved: "Aprobado",
  rejected: "Rechazado",
  deleted_by_proposition: "Eliminado por proposición",
  modified_by_proposition: "Modificado por proposición",
  archive_ponencia_denied: "Solicitud de archivo de la ponencia negada",
  sent_to_conciliation: "Enviado a conciliación",
  sanctioned: "Sancionado",
  published: "Publicado oficialmente",
  session_convened: "Sesión convocada",
};

export const STAGE_LABELS: Record<VersionStage, string> = {
  filed: "Radicado",
  first_debate_ponencia: "Ponencia para primer debate",
  first_debate_approved: "Texto aprobado en primer debate",
  second_debate_ponencia: "Ponencia para segundo debate",
  second_debate_alternative_ponencia: "Ponencia alternativa para segundo debate",
  plenary_approved: "Texto aprobado en plenaria",
  conciliation: "Conciliación",
  sanctioned: "Sancionado",
  officially_published: "Publicado oficialmente",
};

export const STAGE_ORDER: VersionStage[] = [
  "filed", "first_debate_ponencia", "first_debate_approved", "second_debate_ponencia",
  "second_debate_alternative_ponencia", "plenary_approved", "conciliation", "sanctioned", "officially_published",
];
