import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getRegistry } from "@/content/loader";
import { getProjectBySlug, getProjectData, getSourcesByIds } from "@/content/queries";
import { deriveProjectStatus } from "@/domain/status/derive";
import { provisionStatusById } from "@/lib/topic-status";
import { PLACEHOLDER, withPlaceholder } from "@/lib/static-params";
import { EmptyContent } from "@/ui/EmptyContent";
import { formatDate } from "@/lib/format";
import { CORPORATION_SHORT, EVENT_TYPE_LABELS, STAGE_LABELS } from "@/lib/labels";
import { Breadcrumbs } from "@/ui/Breadcrumbs";
import { CertaintyLabel } from "@/ui/CertaintyLabel";
import { SourceList } from "@/ui/SourceList";
import { StatusBadge } from "@/ui/StatusBadge";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return withPlaceholder(getRegistry().projects.map((p) => ({ slug: p.slug })));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProjectBySlug(slug);
  return { title: p?.title ?? "Proyecto" };
}

export default async function ProjectPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) {
    if (slug === PLACEHOLDER) return <EmptyContent />;
    notFound();
  }
  const { versions, provisions, events } = getProjectData(project.id);
  const publicEvents = [...events].sort((a, b) => (a.date < b.date ? -1 : 1));
  return (
    <div className="space-y-8">
      <Breadcrumbs items={[{ label: "Inicio", href: "/" }, { label: "Para profundizar" }, { label: project.popularName ?? project.title }]} />
      <h1 className="text-3xl font-semibold md:text-4xl">{project.title}</h1>
      <p>{project.summary}</p>
      <StatusBadge status={deriveProjectStatus(project.id, events)} />

      <section aria-labelledby="versiones" className="space-y-3">
        <h2 id="versiones" className="text-2xl font-semibold">Versiones del texto</h2>
        <ol className="space-y-3 border-l-4 border-line pl-4">
          {versions.map((v) => (
            <li key={v.id}>
              <p className="font-medium">{v.name}</p>
              <p className="text-sm text-muted">
                {STAGE_LABELS[v.stage]} · {CORPORATION_SHORT[v.corporation]}
                {v.publishedAt ? ` · ${formatDate(v.publishedAt)}` : ""}
                {v.isMajority ? "" : " · no es la ponencia mayoritaria"}
              </p>
              <CertaintyLabel certainty={v.certainty} />
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="disposiciones" className="space-y-3">
        <h2 id="disposiciones" className="text-2xl font-semibold">Disposiciones</h2>
        <ul className="space-y-4">
          {provisions.map((pr) => (
            <li key={pr.id} className="space-y-2">
              <Link className="font-medium" href={`/proyectos/${project.slug}/articulos/${pr.id}/`}>
                {pr.label}
              </Link>
              <StatusBadge status={provisionStatusById(pr.id, project.id)} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="eventos" className="space-y-3">
        <h2 id="eventos" className="text-2xl font-semibold">Historial de eventos</h2>
        <ul className="space-y-2 text-sm">
          {publicEvents.map((e) => {
            const superseded = events.some((o) => o.supersedesEventId === e.id);
            return (
              <li key={e.id} className="rounded-xl border border-line p-2">
                {formatDate(e.date)}{e.endDate ? ` al ${formatDate(e.endDate)}` : ""} · {CORPORATION_SHORT[e.corporation]} · {EVENT_TYPE_LABELS[e.eventType]}{" "}
                <CertaintyLabel certainty={e.certainty} />
                {superseded ? <strong> (sustituido por una rectificación posterior)</strong> : null}
                {e.discrepancyNote ? <span className="block">Nota: {e.discrepancyNote}</span> : null}
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="fuentes" className="space-y-3">
        <h2 id="fuentes" className="text-2xl font-semibold">Fuentes</h2>
        <SourceList sources={getSourcesByIds(project.sourceIds)} />
      </section>
    </div>
  );
}
