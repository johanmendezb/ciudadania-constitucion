import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { compileMDX } from "next-mdx-remote/rsc";
import { getRegistry } from "@/content/loader";
import { getSourcesByIds } from "@/content/queries";
import { getTopicBySlug, getTopics } from "@/content/topics";
import { deriveProjectStatus } from "@/domain/status/derive";
import { getCitizen } from "@/lib/citizen";
import { formatDate } from "@/lib/format";
import { PROFILES } from "@/lib/profiles";
import { PLACEHOLDER, withPlaceholder } from "@/lib/static-params";
import { topicChip } from "@/lib/topic-status";
import { Breadcrumbs } from "@/ui/Breadcrumbs";
import { EmptyContent } from "@/ui/EmptyContent";
import { ExampleCard } from "@/ui/ExampleCard";
import { makeGlossifier } from "@/ui/Gloss";
import { Icon } from "@/ui/icons";
import { SourceList } from "@/ui/SourceList";
import { StatusChip } from "@/ui/StatusChip";
import { topicComponents } from "@/ui/topic-mdx";
import { TopicStatus } from "@/ui/TopicStatus";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return withPlaceholder(getTopics().map((t) => ({ slug: t.slug })));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const t = getTopicBySlug(slug);
  return { title: t ? getCitizen(t).question : "Tema" };
}

export default async function TopicPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const topic = getTopicBySlug(slug);
  if (!topic) {
    if (slug === PLACEHOLDER) return <EmptyContent />;
    notFound();
  }
  const reg = getRegistry();
  const c = getCitizen(topic);
  const gloss = makeGlossifier();
  const project = reg.projects.find((p) => p.id === topic.projectId);
  const inForce = project ? deriveProjectStatus(project.id, reg.events).inForce : false;
  const { content } = await compileMDX({ source: topic.body, components: topicComponents(topic) });
  const provisions = topic.provisionIds.flatMap((id) => {
    const pr = reg.provisions.find((p) => p.id === id);
    return pr && project ? [{ id, label: pr.label, href: `/proyectos/${project.slug}/articulos/${id}/` }] : [];
  });
  const profiles = PROFILES.filter((p) => c.profiles.includes(p.id));

  return (
    <div className="space-y-8 md:space-y-12">
      <div className="space-y-5">
        <Breadcrumbs items={[{ label: "Inicio", href: "/" }, { label: "Temas", href: "/temas/" }, { label: c.question }]} />
        <h1 className="max-w-[28ch] text-3xl font-semibold leading-tight md:text-5xl">{c.question}</h1>
        {c.structured ? null : <p className="text-sm font-semibold text-muted">Ficha: {topic.title}</p>}
        <p className="prose-civic text-xl leading-snug md:text-2xl">{gloss(c.summary)}</p>
        <div className="flex flex-wrap items-center gap-3">
          <StatusChip chip={topicChip(topic)} />
          <span className="text-sm text-muted">
            {inForce ? "Verifica la vigencia en la fuente oficial." : "No es ley vigente."}{" "}
            {project ? `Corte: ${formatDate(project.researchCutoff)}. ` : ""}
            Última verificación: {formatDate(topic.lastVerifiedAt)}.
          </span>
        </div>
        {topic.editorialStatus === "draft" ? (
          <p role="note" className="flex items-start gap-2 rounded-xl border border-cautionline bg-cautionsoft p-3 text-sm text-cautionink">
            <span className="mt-0.5 shrink-0"><Icon name="alerta" size={18} /></span>
            Ficha en borrador, pendiente de revisión humana y jurídica.
          </p>
        ) : null}
        {profiles.length > 0 ? (
          <p className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted">Puede interesarte si eres:</span>
            {profiles.map((p) => (
              <Link key={p.id} href={`/como-me-afecta/${p.id}/`} className="rounded-full border border-line bg-surface px-3 py-1 no-underline hover:border-primary">
                {p.label.replace(/^(Soy|Tengo|Estoy|Pienso en) /, "").replace(/^un |^una /, "")}
              </Link>
            ))}
          </p>
        ) : null}
      </div>

      {c.structured ? (
        <>
          <section aria-labelledby="ejemplos" className="space-y-4">
            <h2 id="ejemplos" className="text-2xl font-semibold">Ejemplos para entenderlo</h2>
            {c.examples.length > 0 ? (
              <>
                <p className="prose-civic text-muted">
                  Son casos con números sencillos para que veas la idea. No son el cálculo de tu caso.
                </p>
                <p className="prose-civic text-muted">
                  Las equivalencias en pesos usan el salario mínimo y la UVT de 2026; si la ley se aprueba, aplicaría con los valores del año en que rija.
                </p>
                <div className="space-y-6">
                  {c.examples.map((e) => <ExampleCard key={e.persona + e.situation} example={e} gloss={gloss} />)}
                </div>
              </>
            ) : (
              <p className="card p-4 text-muted">Todavía no hay ejemplos para este tema. Mientras tanto, revisa el texto completo más abajo.</p>
            )}
          </section>

          {c.whoIsAffected.length > 0 || c.whoIsNot.length > 0 ? (
            <section aria-labelledby="a-quien" className="space-y-4">
              <h2 id="a-quien" className="text-2xl font-semibold">¿A quién afecta?</h2>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="card space-y-2 border-primary p-4 md:space-y-3 md:p-5">
                  <h3 className="flex items-center gap-2 text-lg font-semibold text-primaryink"><Icon name="si" size={22} />Sí te podría afectar si...</h3>
                  <ul className="list-disc space-y-1.5 pl-5 leading-snug md:leading-relaxed">{c.whoIsAffected.map((w) => <li key={w}>{gloss(w)}</li>)}</ul>
                </div>
                <div className="card space-y-2 p-4 md:space-y-3 md:p-5">
                  <h3 className="flex items-center gap-2 text-lg font-semibold text-muted"><Icon name="no" size={22} />No necesariamente si...</h3>
                  <ul className="list-disc space-y-1.5 pl-5 leading-snug md:leading-relaxed">{c.whoIsNot.map((w) => <li key={w}>{gloss(w)}</li>)}</ul>
                </div>
              </div>
            </section>
          ) : null}

          {c.notMeaning.length > 0 ? (
            <section aria-labelledby="no-significa" className="space-y-3">
              <h2 id="no-significa" className="text-2xl font-semibold">Lo que no significa</h2>
              <ul className="prose-civic list-disc space-y-1.5 pl-5 leading-snug md:leading-relaxed">{c.notMeaning.map((w) => <li key={w}>{gloss(w)}</li>)}</ul>
            </section>
          ) : null}

        </>
      ) : null}

      <TopicStatus topic={topic} />

      {c.structured ? (
        <>
          {c.pending.length > 0 ? (
            <section aria-labelledby="falta" className="space-y-2 rounded-2xl border border-cautionline bg-cautionsoft px-4 py-3 text-cautionink md:px-5">
              <h2 id="falta" className="text-2xl font-semibold">Lo que falta verificar</h2>
              <details>
                <summary className="py-1 font-medium">Ver los {c.pending.length} puntos pendientes</summary>
                <ul className="list-disc space-y-2 pb-2 pl-5 pt-2">{c.pending.map((w) => <li key={w}>{gloss(w)}</li>)}</ul>
              </details>
            </section>
          ) : null}
        </>
      ) : null}

      <section aria-labelledby="profundizar" className="space-y-5">
        <h2 id="profundizar" className="text-2xl font-semibold">Para profundizar</h2>
        {provisions.length > 0 ? (
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">El texto exacto del proyecto</h3>
            <ul className="space-y-1">
              {provisions.map((p) => (
                <li key={p.id}><Link href={p.href}>{p.label}: texto por versión y comparador</Link></li>
              ))}
            </ul>
          </div>
        ) : null}
        {c.structured ? (
          <details className="card px-4 md:px-5">
            <summary className="py-2 font-medium">Ficha completa con todo el detalle</summary>
            <div className="prose-civic pb-5">{content}</div>
          </details>
        ) : (
          <div className="prose-civic">{content}</div>
        )}
        {c.structured ? (
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">Fuentes de este tema</h3>
            <details className="card px-4 md:px-5">
              <summary className="py-2 font-medium">Ver fuentes ({topic.sourceIds.length})</summary>
              <div className="pb-4"><SourceList sources={getSourcesByIds(topic.sourceIds)} /></div>
            </details>
          </div>
        ) : null}
        {project ? <p><Link href={`/proyectos/${project.slug}/`}>Ver el proyecto completo: versiones, artículos e historial</Link></p> : null}
      </section>
    </div>
  );
}
