import { summaryLine } from "./outcomes";
import { getRule } from "./rules-registry";
import type { ImpactResult } from "./types";

const STATUS: Record<ImpactResult["status"], string> = {
  calculable: "calculado con tus datos",
  needs_more_data: "faltan datos",
  not_applicable: "no aplica",
  pending_source: "pendiente de fuente",
};

/**
 * Resumen descargable en Markdown. No lleva datos personales ni montos: solo la regla,
 * la frase del resultado (sin cifras), el estado de calculo, la version y las fuentes.
 */
export function buildSummaryMarkdown(results: ImpactResult[], versionName: string, sourceTitles: Record<string, string>): string {
  const lines: string[] = [
    "# Mi resumen del simulador (sin datos personales)",
    "",
    "> Esto no es asesoría. La medida está en trámite y todavía no es ley vigente. Este resumen no incluye tus cifras.",
    "",
    `Versión del proyecto usada: ${versionName}.`,
    "",
  ];
  for (const r of results) {
    const meta = getRule(r.ruleId)?.meta;
    lines.push(`## ${meta?.title ?? r.ruleId}`);
    lines.push("");
    lines.push(`- Estado del cálculo: ${STATUS[r.status]}.`);
    lines.push(`- Resultado: ${summaryLine(r.ruleId, r.outcomeCode, r.versionId) ?? r.outcomeCode}`);
    if (r.basis === "texto-ocr") lines.push("- La cifra de la propuesta viene de un texto leído por OCR, pendiente de cotejo manual.");
    const src = [...r.todaySourceIds, ...r.sourceIds].map((id) => sourceTitles[id] ?? id);
    if (src.length > 0) lines.push(`- Fuentes: ${src.join("; ")}.`);
    lines.push("");
  }
  return lines.join("\n");
}
