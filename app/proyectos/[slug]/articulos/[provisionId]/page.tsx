import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getRegistry } from "@/content/loader";
import { getProjectBySlug, getProvisionData, getSourcesByIds, getVersion } from "@/content/queries";
import { deriveProvisionStatus } from "@/domain/status/derive";
import { PLACEHOLDER, withPlaceholder } from "@/lib/static-params";
import { EmptyContent } from "@/ui/EmptyContent";
import { CORPORATION_SHORT, STAGE_LABELS } from "@/lib/labels";
import { CertaintyLabel } from "@/ui/CertaintyLabel";
import { SourceList } from "@/ui/SourceList";
import { StatusBadge } from "@/ui/StatusBadge";
import { VersionComparator, type ComparableVersion } from "@/ui/VersionComparator";

type Params = { slug: string; provisionId: string };

export function generateStaticParams(): Params[] {
  const reg = getRegistry();
  return withPlaceholder(reg.provisions.flatMap((pr) => {
    const project = reg.projects.find((p) => p.id === pr.projectId);
    return project ? [{ slug: project.slug, provisionId: pr.id }] : [];
  }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { provisionId } = await params;
  return { title: getProvisionData(provisionId).provision?.label ?? "Disposición" };
}

const VERIFICATION: Record<string, string> = {
  verified: "Verificado contra la fuente",
  pending: "Verificación pendiente",
  discrepancy: "Discrepancia entre fuentes",
};

export default async function ProvisionPage({ params }: { params: Promise<Params> }) {
  const { slug, provisionId } = await params;
  const project = getProjectBySlug(slug);
  const { provision, provisionVersions } = getProvisionData(provisionId);
  if (slug === PLACEHOLDER && !project) return <EmptyContent />;
  if (!project || !provision || provision.projectId !== project.id) notFound();
  const events = getRegistry().events.filter((e) => e.projectId === project.id);
  const versionLabel = (legislativeVersionId: string) => {
    const v = getVersion(legislativeVersionId);
    return v ? `${v.name} · ${STAGE_LABELS[v.stage]} · ${CORPORATION_SHORT[v.corporation]}` : legislativeVersionId;
  };
  const comparable: ComparableVersion[] = provisionVersions.flatMap((pv) =>
    pv.fullText === null
      ? []
      : [{
          id: pv.id,
          label: versionLabel(pv.legislativeVersionId),
          articleNumber: pv.articleNumber,
          fullText: pv.fullText,
          textOrigin: pv.textOrigin,
        }],
  );
  return (
    <>
      <p>
        <Link className="text-blue-900 underline" href={`/proyectos/${project.slug}/`}>← {project.title}</Link>
      </p>
      <h1 className="text-2xl font-bold">{provision.label}</h1>
      <StatusBadge status={deriveProvisionStatus(provision.id, events)} />
      {provisionVersions.map((pv) => {
        const version = getVersion(pv.legislativeVersionId);
        return (
          <section key={pv.id} aria-labelledby={`h-${pv.id}`} className="space-y-2 rounded border border-slate-300 p-4">
            <h2 id={`h-${pv.id}`} className="text-lg font-semibold">
              Artículo {pv.articleNumber}
              {pv.heading ? `: ${pv.heading}` : ""}
            </h2>
            {version ? (
              <p className="text-sm text-slate-700">
                {version.name} · {STAGE_LABELS[version.stage]} · {CORPORATION_SHORT[version.corporation]}{" "}
                <CertaintyLabel certainty={version.certainty} />
              </p>
            ) : null}
            {pv.fullText === null ? (
              <p className="italic">Texto oficial aún no transcrito</p>
            ) : (
              <figure className="space-y-1">
                <figcaption className="text-sm font-medium">
                  Texto oficial transcrito de {getSourcesByIds([pv.sourceId])[0]?.title ?? pv.sourceId}
                  {pv.sourceLocator ? `, ${pv.sourceLocator}` : ""}
                  {pv.textOrigin === "ocr" ? (
                    <strong className="ml-1 block text-amber-950">Transcripción por OCR, pendiente de cotejo manual</strong>
                  ) : null}
                </figcaption>
                <blockquote className="space-y-2 border-l-4 border-slate-400 pl-3">
                  {pv.fullText.split(/\n{2,}/).map((para, i) => (
                    <p key={i} className="whitespace-pre-line">{para}</p>
                  ))}
                </blockquote>
              </figure>
            )}
            {pv.plainSummary ? <p>Resumen: {pv.plainSummary}</p> : null}
            {pv.changesFromPrevious ? <p>Cambios frente a la versión anterior: {pv.changesFromPrevious}</p> : null}
            <p className="text-sm">
              {VERIFICATION[pv.verificationStatus]}
              {pv.sourceLocator ? ` · ${pv.sourceLocator}` : ""}
            </p>
            <SourceList sources={getSourcesByIds([pv.sourceId])} />
          </section>
        );
      })}
      <VersionComparator versions={comparable} />
    </>
  );
}
