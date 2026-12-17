import { z } from "zod";
import { formatCop, formatQuantity, smlmvToCop, uvtToCop } from "@/lib/units";
import type { ImpactTexts, SlotValue } from "./types";
import comunes from "../../../content/outcomes/comunes.json";
import rentaDeclarar from "../../../content/outcomes/renta-declarar.json";
import rentaTabla from "../../../content/outcomes/renta-tabla-241.json";
import rentaExenta from "../../../content/outcomes/renta-exenta-206-10.json";
import aportes from "../../../content/outcomes/aportes-exoneracion.json";
import salud from "../../../content/outcomes/salud-cotizacion.json";
import cuota from "../../../content/outcomes/cuota-monetaria.json";
import sobretasa from "../../../content/outcomes/sobretasa-renta.json";

/** Tipos de hueco: como se escribe cada cifra en el texto (D-013: contenido finito con slots tipados). */
export const SlotType = z.enum(["uvt", "smlmv", "cop", "pct", "num", "text", "ok", "yesno"]);
export type SlotType = z.infer<typeof SlotType>;

export const OutcomeEntry = z.object({
  outcomeCode: z.string().min(1),
  /** "*" aplica a cualquier version con la regla cargada. */
  versionIds: z.array(z.string().min(1)).min(1),
  today: z.string().optional(),
  proposal: z.string().optional(),
  difference: z.string().optional(),
  conclusion: z.string().min(1),
  /** Frase sin cifras ni huecos: es lo unico que sale en el resumen descargable y en las rutas. */
  summary: z.string().min(1),
  calculation: z.array(z.string()).optional(),
});
export type OutcomeEntry = z.infer<typeof OutcomeEntry>;

export const OutcomeFile = z.object({
  /** "*" para los resultados comunes a todas las reglas. */
  ruleId: z.string().min(1),
  slots: z.record(z.string(), SlotType),
  calculation: z.array(z.string()).default([]),
  entries: z.array(OutcomeEntry).min(1),
});
export type OutcomeFile = z.infer<typeof OutcomeFile>;

export const OUTCOME_FILES: OutcomeFile[] = [
  comunes, rentaDeclarar, rentaTabla, rentaExenta, aportes, salud, cuota, sobretasa,
].map((f) => OutcomeFile.parse(f));

const byRule = new Map(OUTCOME_FILES.map((f) => [f.ruleId, f]));

const PLACEHOLDER = /\{([a-zA-Z0-9_]+)\}/g;

export function placeholdersOf(template: string): string[] {
  return [...template.matchAll(PLACEHOLDER)].map((m) => m[1] as string);
}

function withCop(label: string, cop: number): string {
  return `${label} (${formatCop(cop)})`;
}

export function formatSlot(value: SlotValue, type: SlotType): string {
  switch (type) {
    case "uvt":
      return withCop(`${formatQuantity(Number(value))} UVT`, uvtToCop(Number(value)));
    case "smlmv":
      return withCop(`${formatQuantity(Number(value))} SMLMV`, smlmvToCop(Number(value)));
    case "cop":
      return formatCop(Number(value));
    case "pct":
      return `${formatQuantity(Number(value))}%`;
    case "num":
      return formatQuantity(Number(value));
    case "ok":
      return value ? "cumple" : "no cumple";
    case "yesno":
      return value ? "sí" : "no";
    case "text":
      return String(value);
  }
}

export function renderTemplate(template: string, slots: Record<string, SlotValue>, types: Record<string, SlotType>): string {
  return template.replace(PLACEHOLDER, (_m, name: string) => {
    const type = types[name];
    if (!type) throw new Error(`Hueco "${name}" sin tipo en el catalogo de resultados`);
    const value = slots[name];
    if (value === undefined) throw new Error(`Falta la cifra "${name}" para redactar el resultado`);
    return formatSlot(value, type);
  });
}

export function findOutcome(
  ruleId: string,
  outcomeCode: string,
  versionId: string,
): { entry: OutcomeEntry; file: OutcomeFile } | undefined {
  for (const id of [ruleId, "*"]) {
    const file = byRule.get(id);
    const entry = file?.entries.find(
      (e) => e.outcomeCode === outcomeCode && (e.versionIds.includes("*") || e.versionIds.includes(versionId)),
    );
    if (file && entry) return { entry, file };
  }
  return undefined;
}

export type RenderedOutcome = { texts: ImpactTexts; explanation: string[]; summary: string };

export function renderOutcome(
  ruleId: string,
  outcomeCode: string,
  versionId: string,
  slots: Record<string, SlotValue>,
): RenderedOutcome {
  const found = findOutcome(ruleId, outcomeCode, versionId);
  if (!found) throw new Error(`Sin texto para ${ruleId} / ${outcomeCode} / ${versionId}`);
  const { entry, file } = found;
  const r = (t: string) => renderTemplate(t, slots, file.slots);
  const texts: ImpactTexts = {
    ...(entry.today ? { today: r(entry.today) } : {}),
    ...(entry.proposal ? { proposal: r(entry.proposal) } : {}),
    ...(entry.difference ? { difference: r(entry.difference) } : {}),
    conclusion: r(entry.conclusion),
  };
  return { texts, explanation: (entry.calculation ?? file.calculation).map(r), summary: entry.summary };
}

/** Frase sin cifras de un resultado, para resumenes y rutas. */
export function summaryLine(ruleId: string, outcomeCode: string, versionId: string): string | undefined {
  return findOutcome(ruleId, outcomeCode, versionId)?.entry.summary;
}
