import { z } from "zod";
import { Certainty, EditorialStatus, Id, IsoDate } from "./common";

export const Claim = z.object({
  id: Id,
  text: z.string(),
  claimType: z.enum(["fact", "calculation", "interpretation", "hypothesis"]),
  certainty: Certainty,
  sourceIds: z.array(Id).min(1),
  provisionVersionIds: z.array(Id).default([]),
  lastVerifiedAt: IsoDate,
  reviewer: z.string().optional(),
  editorialStatus: EditorialStatus,
});
export type Claim = z.infer<typeof Claim>;
