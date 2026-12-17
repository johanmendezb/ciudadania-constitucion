import type { Metadata } from "next";
import { getTopics } from "@/content/topics";
import { Breadcrumbs } from "@/ui/Breadcrumbs";
import { EmptyContent } from "@/ui/EmptyContent";
import { AXES, topicsByAxis } from "@/lib/axes";
import { TopicCard } from "@/ui/TopicCard";

export const metadata: Metadata = { title: "Temas" };

export default function TopicsPage() {
  const topics = getTopics();
  if (topics.length === 0) return <EmptyContent />;
  return (
    <div className="space-y-8">
      <Breadcrumbs items={[{ label: "Inicio", href: "/" }, { label: "Temas" }]} />
      <header className="space-y-3">
        <h1 className="text-3xl font-semibold md:text-4xl">Temas</h1>
        <p className="prose-civic text-lg text-muted">Cada tema responde una pregunta sobre el proyecto de ley. Ninguno es todavía una ley aprobada.</p>
      </header>
      {AXES.map((a) => {
        const list = topicsByAxis(topics, a.id);
        if (list.length === 0) return null;
        return (
          <section key={a.id} aria-labelledby={`eje-${a.id}`} className="space-y-4">
            <div className="space-y-1">
              <h2 id={`eje-${a.id}`} className="text-2xl font-semibold md:text-3xl">{a.title}</h2>
              <p className="prose-civic text-muted">{a.intro}</p>
            </div>
            <ul className="grid gap-4 md:grid-cols-2">
              {list.map((t) => <li key={t.id}><TopicCard topic={t} headingLevel={3} /></li>)}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
