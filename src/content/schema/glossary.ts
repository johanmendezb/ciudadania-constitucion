import { z } from "zod";
import { Id } from "./common";

export const GlossaryEntry = z.object({
  id: Id,
  term: z.string(),
  definition: z.string(),
  /** false = las fuentes del proyecto no definen el termino; se muestra como omitido. */
  defined: z.boolean().default(true),
  sourceIds: z.array(Id).default([]),
});
export type GlossaryEntry = z.infer<typeof GlossaryEntry>;
