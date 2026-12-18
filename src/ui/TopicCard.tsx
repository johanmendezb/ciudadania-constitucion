import Link from "next/link";
import type { Topic } from "@/content/topics";
import { axisMeta, topicImpact } from "@/lib/axes";
import { getCitizen } from "@/lib/citizen";
import { topicChip } from "@/lib/topic-status";
import { AxisChip, ImpactBadge } from "./AxisChip";
import { Icon } from "./icons";
import { StatusChip } from "./StatusChip";

/** Tarjeta de tema: eje, impacto, pregunta, resumen de una linea y estado. Toda la tarjeta es el enlace. */
export function TopicCard({ topic, headingLevel = 3 }: { topic: Topic; headingLevel?: 2 | 3 }) {
  const c = getCitizen(topic);
  const H = headingLevel === 2 ? "h2" : "h3";
  const impact = topicImpact(topic);
  return (
    <Link href={`/temas/${topic.slug}/`} className={`card card-link flex h-full flex-col gap-3 p-5 ${axisMeta(topic.axis).style.accentBorder}`}>
      <span className="flex flex-wrap items-center gap-2">
        <AxisChip axis={topic.axis} />
        {impact.level === "alto" ? <ImpactBadge /> : null}
      </span>
      <H className="card-title text-xl font-semibold">{c.question}</H>
      <p className="text-muted">{c.summary}</p>
      <span className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-1">
        <StatusChip chip={topicChip(topic)} />
        <span className="inline-flex items-center gap-1 font-medium text-primaryink">
          Ver tema <Icon name="flecha" size={18} />
        </span>
      </span>
    </Link>
  );
}
