import { z } from "zod";
import { Id } from "./common";

export const GlossaryEntry = z.object({
  id: Id,
  term: z.string(),
  definition: z.string(),
  sourceIds: z.array(Id).default([]),
});
export type GlossaryEntry = z.infer<typeof GlossaryEntry>;
