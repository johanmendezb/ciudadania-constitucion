import { z } from "zod";
import { Certainty, Corporation, EventType, Id, IsoDate } from "./common";

export const LegislativeEvent = z.object({
  id: Id,
  projectId: Id,
  provisionId: Id.optional(),
  provisionVersionId: Id.optional(),
  date: IsoDate,
  corporation: Corporation,
  eventType: EventType,
  voteYes: z.number().int().optional(),
  voteNo: z.number().int().optional(),
  abstentions: z.number().int().optional(),
  certainty: Certainty,
  sourceIds: z.array(Id).min(1),
  supersedesEventId: Id.optional(),
  discrepancyNote: z.string().optional(),
});
export type LegislativeEvent = z.infer<typeof LegislativeEvent>;
