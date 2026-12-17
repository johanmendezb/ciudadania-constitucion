import { z } from "zod";
import { Certainty, EditorialStatus, Id, IsoDate } from "./common";

// Frontmatter de content/topics/<slug>.mdx (ficha ciudadana de docs/09).
export const TopicFrontmatter = z.object({
  id: Id,
  slug: Id,
  title: z.string().min(1),
  projectId: Id,
  provisionIds: z.array(Id).min(1),
  claimIds: z.array(Id).optional(),
  certainty: Certainty,
  editorialStatus: EditorialStatus,
  lastVerifiedAt: IsoDate,
  sourceIds: z.array(Id).min(1),
});
export type TopicFrontmatter = z.infer<typeof TopicFrontmatter>;
