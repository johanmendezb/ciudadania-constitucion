import type { SimulatorSummary } from "@/domain/impacts";

export type { SimulatorSummary };

export const emptySummary = (): SimulatorSummary => ({ ruleIds: [], outcomeCodes: [], topicSlugs: [], provisionVersionIds: [] });

const list = (v: string | null) => (v ?? "").split(",").map((s) => s.trim()).filter((s) => /^[a-z0-9-]+$/.test(s));

/** El simulador enlaza a /documentos/[tipo]/?temas=a,b&pv=x,y&reglas=r&resultados=c. Nada se guarda. */
export function summaryFromSearch(search: string): SimulatorSummary {
  const p = new URLSearchParams(search);
  return {
    topicSlugs: list(p.get("temas")),
    provisionVersionIds: list(p.get("pv")),
    ruleIds: list(p.get("reglas")),
    outcomeCodes: list(p.get("resultados")),
  };
}

export function summaryToSearch(s: SimulatorSummary): string {
  const p = new URLSearchParams();
  if (s.topicSlugs.length) p.set("temas", s.topicSlugs.join(","));
  if (s.provisionVersionIds.length) p.set("pv", s.provisionVersionIds.join(","));
  if (s.ruleIds.length) p.set("reglas", s.ruleIds.join(","));
  if (s.outcomeCodes.length) p.set("resultados", s.outcomeCodes.join(","));
  const q = p.toString();
  return q ? `?${q}` : "";
}
