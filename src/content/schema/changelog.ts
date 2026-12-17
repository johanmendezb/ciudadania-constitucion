import { z } from "zod";
import { Id, IsoDate } from "./common";

export const ChangelogEntry = z.object({
  id: Id,
  date: IsoDate,
  summary: z.string(),
  affectedIds: z.array(Id).default([]),
});
export type ChangelogEntry = z.infer<typeof ChangelogEntry>;
