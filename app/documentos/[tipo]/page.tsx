import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getRegistry } from "@/content/loader";
import { getTopics } from "@/content/topics";
import { DOC_TYPES, type DocType } from "@/domain/legal-paths";
import { loadOrientador } from "@/domain/legal-paths/content";
import { buildDocumentContext } from "@/drafts/context";
import { loadTemplate } from "@/drafts/load";
import { isPreview } from "@/lib/mode";
import { Breadcrumbs } from "@/ui/Breadcrumbs";
import { EmptyContent } from "@/ui/EmptyContent";
import { DocumentBuilder } from "@/ui/legal/DocumentBuilder";

type Params = { tipo: string };

export function generateStaticParams(): Params[] {
  return DOC_TYPES.map((tipo) => ({ tipo }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { tipo } = await params;
  return { title: DOC_TYPES.includes(tipo as DocType) ? loadTemplate(tipo as DocType).title : "Documento" };
}

export default async function DocumentPage({ params }: { params: Promise<Params> }) {
  const { tipo } = await params;
  if (!DOC_TYPES.includes(tipo as DocType)) notFound();
  if (!isPreview()) return <EmptyContent />;
  const template = loadTemplate(tipo as DocType);
  const reg = getRegistry();
  const project = reg.projects[0];
  if (!project) return <EmptyContent />;
  const ctx = buildDocumentContext(reg, getTopics(), project.id, template);
  const o = loadOrientador();
  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: "Inicio", href: "/" }, { label: "Herramientas ciudadanas", href: "/rutas-ciudadanas/" }, { label: template.title }]} />
      <h1 className="text-3xl font-semibold md:text-4xl">{template.title}</h1>
      <p className="text-lg text-muted">{template.summary}</p>
      <DocumentBuilder
        template={template}
        ctx={ctx}
        gateTexts={o.documentGates}
        tutelaReasons={o.tutelaReasons}
        routeLabels={Object.fromEntries(Object.entries(o.routes).map(([k, v]) => [k, v.label]))}
      />
      <section aria-labelledby="bases" className="space-y-2">
        <h2 id="bases" className="text-xl font-semibold">Bases jurídicas y fuentes</h2>
        <ul className="list-disc space-y-1 pl-6">
          {template.legalBasis.map((b) => (
            <li key={b.label}>{b.label} <a href={ctx.sources[b.sourceId]?.url} rel="noopener noreferrer">Fuente oficial</a></li>
          ))}
        </ul>
        {template.sourceRequirements.length > 0 ? (
          <>
            <h3 className="font-semibold">Qué debes aportar o verificar</h3>
            <ul className="list-disc space-y-1 pl-6">{template.sourceRequirements.map((r) => <li key={r}>{r}</li>)}</ul>
          </>
        ) : null}
      </section>
    </div>
  );
}
