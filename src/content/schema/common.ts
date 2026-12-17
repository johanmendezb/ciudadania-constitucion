import { z } from "zod";

export const Corporation = z.enum(["chamber", "senate", "joint_committees", "both", "na"]);
export const Certainty = z.enum([
  "official_text",
  "official_vote",
  "official_record",
  "reported_vote",
  "secondary_analysis",
  "editorial_analysis",
  "illustrative_example",
]);
export const EditorialStatus = z.enum(["draft", "legal_review", "published", "blocked_research_gap", "stale"]);
export const VersionStage = z.enum([
  "filed",
  "first_debate_ponencia",
  "first_debate_approved",
  "second_debate_ponencia",
  "second_debate_alternative_ponencia",
  "plenary_approved",
  "conciliation",
  "sanctioned",
  "officially_published",
]);
export const EventType = z.enum([
  "filed",
  "ponencia_filed",
  "approved",
  "rejected",
  "deleted_by_proposition",
  "modified_by_proposition",
  "archive_ponencia_denied",
  "sent_to_conciliation",
  "sanctioned",
  "published",
  "session_convened",
]);

export const IsoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const Id = z.string().regex(/^[a-z0-9-]+$/);

export type Corporation = z.infer<typeof Corporation>;
export type Certainty = z.infer<typeof Certainty>;
export type EditorialStatus = z.infer<typeof EditorialStatus>;
export type VersionStage = z.infer<typeof VersionStage>;
export type EventType = z.infer<typeof EventType>;
