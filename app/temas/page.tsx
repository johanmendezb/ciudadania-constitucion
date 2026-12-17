import type { Metadata } from "next";
import { getTopics } from "@/content/topics";
import { Breadcrumbs } from "@/ui/Breadcrumbs";
import { EmptyContent } from "@/ui/EmptyContent";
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
      <ul className="grid gap-4 md:grid-cols-2">
        {topics.map((t) => <li key={t.id}><TopicCard topic={t} headingLevel={2} /></li>)}
      </ul>
    </div>
  );
}
