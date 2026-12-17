import { z } from "zod";
import { EditorialStatus, Id, IsoDate } from "./common";

export const Project = z.object({
  id: Id,
  slug: Id,
  title: z.string(),
  popularName: z.string().optional(),
  numberHouse: z.string(),
  numberSenate: z.string().optional(),
  billType: z.enum(["ordinary", "statutory", "organic", "constitutional_amendment", "other"]),
  introducedAt: IsoDate,
  author: z.string(),
  legislature: z.string().optional(),
  summary: z.string(),
  sourceIds: z.array(Id).min(1),
  researchCutoff: IsoDate,
  // Extension de la Etapa 0: permite filtrar proyectos en produccion (solo "published").
  editorialStatus: EditorialStatus.default("draft"),
});
export type Project = z.infer<typeof Project>;
