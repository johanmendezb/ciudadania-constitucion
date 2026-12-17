import { z } from "zod";
import { Id, IsoDate } from "./common";

export const Source = z.object({
  id: Id,
  title: z.string(),
  publisher: z.string(),
  sourceType: z.enum([
    "constitution", "law", "decree", "gazette", "bill_text", "ponencia",
    "proposition", "minutes", "vote_record", "ruling", "official_page", "think_tank", "press",
  ]),
  officiality: z.enum(["official", "secondary", "press"]),
  url: z.url(),
  publishedAt: IsoDate.optional(),
  accessedAt: IsoDate,
  documentHash: z.string().optional(),
  notes: z.string().optional(),
});
export type Source = z.infer<typeof Source>;
