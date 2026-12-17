import type { Metadata } from "next";
import { getRegistry } from "@/content/loader";
import { getTopics } from "@/content/topics";
import { RULES, SIMULATOR_VERSION_IDS } from "@/domain/impacts";
import { describeProgress, provisionStatusById } from "@/lib/topic-status";
import { CERTAINTY_LABELS } from "@/lib/labels";
import { isPreview } from "@/lib/mode";
import { Breadcrumbs } from "@/ui/Breadcrumbs";
import { EmptyContent } from "@/ui/EmptyContent";
import { Simulator, type SimulatorData } from "@/ui/simulator/Simulator";

export const metadata: Metadata = { title: "Simula tu caso" };

export default function SimulatorPage() {
  // Como el resto del contenido en borrador, solo se muestra en la vista previa de revision.
  if (!isPreview()) return <EmptyContent />;
  const reg = getRegistry();
  const topics = getTopics();
  const sources: SimulatorData["sources"] = {};
  const rules: SimulatorData["rules"] = {};
  for (const r of RULES) {
    const topic = topics.find((t) => t.slug === r.meta.topicSlug);
    const projectId = topic?.projectId ?? "pl-477-2026";
    const status = r.meta.provisionIds
      .map((id) => describeProgress(provisionStatusById(id, projectId)).text)
      .filter((v, i, a) => a.indexOf(v) === i)
      .join(" · ");
    rules[r.meta.ruleId] = {
      statusText: status || "En trámite",
      topicTitle: topic?.title ?? r.meta.topicSlug,
      certainty: topic ? CERTAINTY_LABELS[topic.certainty] : CERTAINTY_LABELS.editorial_analysis,
    };
    const ids = [...r.meta.todaySourceIds, ...Object.values(r.meta.versions).flatMap((v) => v.sourceIds)];
    for (const id of ids) {
      const s = reg.sources.find((x) => x.id === id);
      if (s) sources[id] = { title: s.title, url: s.url, officiality: s.officiality };
    }
  }
  const versions = SIMULATOR_VERSION_IDS.map((id) => ({
    id,
    name: reg.versions.find((v) => v.id === id)?.name ?? id,
  }));
  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: "Inicio", href: "/" }, { label: "Simula tu caso" }]} />
      <Simulator data={{ sources, rules, versions }} />
    </div>
  );
}
