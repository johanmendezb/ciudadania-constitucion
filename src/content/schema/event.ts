import { z } from "zod";
import { Certainty, Corporation, EventType, Id, IsoDate } from "./common";

export const LegislativeEvent = z
  .object({
    id: Id,
    projectId: Id,
    provisionId: Id.optional(),
    provisionVersionId: Id.optional(),
    date: IsoDate,
    /** Fecha final cuando el evento abarca varios dias (debe ser >= date). */
    endDate: IsoDate.optional(),
    corporation: Corporation,
    eventType: EventType,
    voteYes: z.number().int().optional(),
    voteNo: z.number().int().optional(),
    abstentions: z.number().int().optional(),
    certainty: Certainty,
    sourceIds: z.array(Id).min(1),
    supersedesEventId: Id.optional(),
    discrepancyNote: z.string().optional(),
  })
  .refine((e) => e.endDate === undefined || e.endDate >= e.date, {
    path: ["endDate"],
    message: "endDate no puede ser anterior a date",
  });
export type LegislativeEvent = z.infer<typeof LegislativeEvent>;
