import { z } from "zod";
import { Certainty, Corporation, Id, IsoDate, VersionStage } from "./common";

// Inmutable: corregir = nueva revision + changelog
export const LegislativeVersion = z.object({
  id: Id,
  projectId: Id,
  name: z.string(),
  stage: VersionStage,
  corporation: Corporation,
  isMajority: z.boolean(),
  documentSourceId: Id,
  publishedAt: IsoDate.optional(),
  articleCount: z.number().int().optional(),
  contentHash: z.string().optional(),
  verifiedAt: IsoDate,
  certainty: Certainty,
  /** Referencia de gaceta de publicacion, p. ej. "Gaceta 1717 de 2026". */
  gazetteRef: z.string().optional(),
  /** Salvedades sobre la fuente o el alcance de la verificacion. */
  notes: z.string().optional(),
});
export type LegislativeVersion = z.infer<typeof LegislativeVersion>;
