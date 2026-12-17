import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { ContentValidationError } from "@/content/loader";
import { Id } from "@/content/schema/common";
import { DOC_TYPES, GOALS, LEAF_IDS } from "./evaluate";
import { TUTELA_REASONS } from "./tutela-gate";

const Option = z.object({ id: z.string(), label: z.string().min(1) });
const Question = z.object({ legend: z.string().min(1), options: z.array(Option).min(2) });
const Leaf = z.object({
  title: z.string().min(1),
  explanation: z.array(z.string().min(1)).min(1),
  warning: z.string().optional(),
  sourceIds: z.array(Id),
});

export const OrientadorContent = z.object({
  heading: z.string(),
  intro: z.string(),
  goals: z.array(z.object({ id: z.enum(GOALS), label: z.string().min(1), hint: z.string().min(1) })).length(GOALS.length),
  questions: z.object({ concrete: Question, motive: Question, exact: Question }),
  routes: z.record(z.enum(DOC_TYPES as [string, ...string[]]), z.object({ label: z.string().min(1), description: z.string().min(1) })),
  leaves: z.record(z.enum(LEAF_IDS), Leaf),
  tutelaReasons: z.record(z.enum(TUTELA_REASONS), z.string().min(1)),
  documentGates: z.record(z.string(), z.string().min(1)),
});
export type OrientadorContent = z.infer<typeof OrientadorContent>;

export function loadOrientador(root: string = path.join(process.cwd(), "content")): OrientadorContent {
  const data: unknown = JSON.parse(fs.readFileSync(path.join(root, "orientador.json"), "utf8"));
  const r = OrientadorContent.safeParse(data);
  if (!r.success) {
    throw new ContentValidationError(r.error.issues.map((i) => `orientador.json: ${i.path.join(".")}: ${i.message}`));
  }
  return r.data;
}
