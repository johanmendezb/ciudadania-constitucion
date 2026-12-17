import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { compileMDX } from "next-mdx-remote/rsc";
import { getRegistry } from "@/content/loader";
import { getTopicBySlug, getTopics } from "@/content/topics";
import { deriveProjectStatus } from "@/domain/status/derive";
import { formatDate } from "@/lib/format";
import { PLACEHOLDER, withPlaceholder } from "@/lib/static-params";
import { EmptyContent } from "@/ui/EmptyContent";
import { topicComponents } from "@/ui/topic-mdx";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return withPlaceholder(getTopics().map((t) => ({ slug: t.slug })));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: getTopicBySlug(slug)?.title ?? "Tema" };
}

export default async function TopicPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const topic = getTopicBySlug(slug);
  if (!topic) {
    if (slug === PLACEHOLDER) return <EmptyContent />;
    notFound();
  }
  const reg = getRegistry();
  const project = reg.projects.find((p) => p.id === topic.projectId);
  const inForce = project ? deriveProjectStatus(project.id, reg.events).inForce : false;
  const { content } = await compileMDX({ source: topic.body, components: topicComponents(topic) });
  return (
    <>
      {project ? (
        <p>
          <Link className="text-blue-900 underline" href={`/proyectos/${project.slug}/`}>
            ← {project.title}
          </Link>
        </p>
      ) : null}
      <h1 className="text-2xl font-bold">{topic.title}</h1>
      <div role="note" className="space-y-1 rounded border-2 border-amber-800 bg-amber-50 p-3 text-sm text-amber-950">
        <p>
          <strong>{inForce ? "Verifique la vigencia en la fuente oficial." : "No es ley vigente."}</strong>{" "}
          {topic.editorialStatus === "draft"
            ? "Ficha en borrador, pendiente de revisión humana y jurídica."
            : null}
        </p>
        {project ? <p>Corte de la investigación: {formatDate(project.researchCutoff)}.</p> : null}
        <p>Última verificación de la ficha: {formatDate(topic.lastVerifiedAt)}.</p>
      </div>
      {content}
    </>
  );
}
