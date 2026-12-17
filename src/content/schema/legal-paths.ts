import { z } from "zod";
import { Id } from "./common";

// Contenido de solo lectura de docs/06 (vias ciudadanas).
export const LegalPaths = z.object({
  keyMessage: z.string(),
  tree: z.array(
    z.object({
      id: Id,
      question: z.string(),
      answer: z.string(),
      routes: z.array(z.string()).default([]),
      conditions: z.array(z.string()).default([]),
      warning: z.string().optional(),
    }),
  ).length(3),
  requiredElements: z.object({ intro: z.string(), items: z.array(z.string()).min(1) }),
  argumentMinimums: z.array(z.object({ name: z.string(), text: z.string() })),
  channels: z.array(z.object({ title: z.string(), url: z.url(), note: z.string() })).min(1),
  channelNote: z.string(),
  mustNot: z.array(z.string()).min(1),
  sourceIds: z.array(Id).default([]),
});
export type LegalPaths = z.infer<typeof LegalPaths>;
