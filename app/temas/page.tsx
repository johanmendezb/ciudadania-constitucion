import type { Metadata } from "next";
import { getTopics } from "@/content/topics";
import { Breadcrumbs } from "@/ui/Breadcrumbs";
import { EmptyContent } from "@/ui/EmptyContent";
import { AXES, topicsByAxis } from "@/lib/axes";
import { Icon } from "@/ui/icons";
import { TopicCard } from "@/ui/TopicCard";

export const metadata: Metadata = { title: "Temas" };

export default function TopicsPage() {
  const topics = getTopics();
  if (topics.length === 0) return <EmptyContent />;
  return (
    <div className="space-y-10">
      <Breadcrumbs items={[{ label: "Inicio", href: "/" }, { label: "Temas" }]} />
      <header className="space-y-3">
        <h1 className="text-3xl font-semibold md:text-4xl">Temas</h1>
        <p className="prose-civic text-lg text-muted">Cada tema responde una pregunta sobre el proyecto de ley.</p>
      </header>
      {AXES.map((a) => {
        const list = topicsByAxis(topics, a.id);
        if (list.length === 0) return null;
        return (
          <section key={a.id} aria-labelledby={`eje-${a.id}`} className={`full-bleed scroll-mt-24 ${a.style.band} py-10`}>
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl ${a.style.iconBox}`}>
                  <Icon name={a.icon} size={32} />
                </span>
                <div className="space-y-1">
                  <h2 id={`eje-${a.id}`} className={`text-3xl font-bold ${a.style.ink}`}>{a.title}</h2>
                  <p className="text-lg">{a.intro}</p>
                </div>
              </div>
              <ul className="grid gap-4 md:grid-cols-2">
                {list.map((t) => <li key={t.id}><TopicCard topic={t} headingLevel={3} /></li>)}
              </ul>
            </div>
          </section>
        );
      })}
    </div>
  );
}
