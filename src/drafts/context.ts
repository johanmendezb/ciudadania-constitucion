/** Contexto de servidor para las paginas de documentos: opciones de articulos, estado y fuentes (todo serializable). */
import type { Registry } from "@/content/loader";
import type { Topic } from "@/content/topics";
import { demandableProvisionVersions } from "@/domain/legal-paths/gates";
import { deriveProjectStatus } from "@/domain/status/derive";
import { STAGE_LABELS, STAGE_ORDER } from "@/lib/labels";
import type { ArticleInfo, SourceRef } from "./build";
import { templateCitationIds } from "./build";
import type { Template } from "./schema";

export type ArticleOption = {
  provisionId: string;
  label: string;
  topicSlugs: string[];
  /** Descripcion corta en lenguaje claro (max ~80 caracteres) para el selector. */
  shortLabel: string;
  versions: ArticleInfo[];
  defaultProvisionVersionId: string;
};

export type DocumentContext = {
  projectId: string;
  projectTitle: string;
  inForce: boolean;
  /** Versiones de disposicion con texto oficial publicado y verificado (puerta de la accion publica). */
  demandable: Array<{ provisionVersionId: string; provisionId: string; articleNumber: string; fullText: string; label: string; sourceId: string }>;
  options: ArticleOption[];
  /** Temas que agrupan las opciones, ya ordenados: eje estado primero, luego bolsillo, por prioridad. */
  topicGroups: Array<{ slug: string; question: string; axis: string; priority: number }>;
  sources: Record<string, SourceRef>;
};

export function shortenLabel(text: string, max = 80): string {
  let t = text.replace(/\s+/g, " ").trim();
  if (t.length > max) t = t.replace(/\s*\([^()]*\)\s*$/, "").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  const at = cut.lastIndexOf(" ");
  return `${cut.slice(0, at > 40 ? at : cut.length).replace(/[,;:\s]+$/, "")}…`;
}

export function buildDocumentContext(reg: Registry, topics: Topic[], projectId: string, template?: Template): DocumentContext {
  const project = reg.projects.find((p) => p.id === projectId);
  if (!project) throw new Error(`Proyecto ${projectId} no existe`);
  const status = deriveProjectStatus(projectId, reg.events);
  const versionById = new Map(reg.versions.map((v) => [v.id, v]));
  const options: ArticleOption[] = [];
  for (const prov of reg.provisions.filter((p) => p.projectId === projectId)) {
    const versions: ArticleInfo[] = reg.provisionVersions
      .filter((pv) => pv.provisionId === prov.id && versionById.has(pv.legislativeVersionId))
      .map((pv) => ({ pv, ver: versionById.get(pv.legislativeVersionId)! }))
      .sort((a, b) => STAGE_ORDER.indexOf(a.ver.stage) - STAGE_ORDER.indexOf(b.ver.stage))
      .map(({ pv, ver }) => ({
        provisionId: prov.id,
        provisionVersionId: pv.id,
        label: prov.label,
        articleNumber: pv.articleNumber,
        versionName: ver.name,
        versionStageLabel: STAGE_LABELS[ver.stage],
        sourceId: pv.sourceId,
        ocr: pv.textOrigin === "ocr",
      }));
    if (versions.length === 0) continue;
    options.push({
      provisionId: prov.id,
      label: prov.label,
      shortLabel: shortenLabel(prov.label),
      topicSlugs: topics.filter((t) => t.provisionIds.includes(prov.id)).map((t) => t.slug),
      versions,
      defaultProvisionVersionId: versions[versions.length - 1]!.provisionVersionId,
    });
  }
  const demandablePvs = demandableProvisionVersions(
    reg.versions.filter((v) => v.projectId === projectId),
    reg.provisionVersions,
  );
  const provLabel = new Map(reg.provisions.map((p) => [p.id, p.label]));
  const needed = new Set<string>([
    ...options.flatMap((o) => o.versions.map((v) => v.sourceId)),
    ...demandablePvs.map((pv) => pv.sourceId),
    ...(template ? templateCitationIds(template) : []),
  ]);
  const sources: Record<string, SourceRef> = {};
  for (const s of reg.sources) {
    if (needed.has(s.id)) sources[s.id] = { id: s.id, title: s.title, publisher: s.publisher, url: s.url };
  }
  return {
    projectId,
    projectTitle: project.title,
    inForce: status.inForce,
    demandable: demandablePvs.map((pv) => ({
      provisionVersionId: pv.id,
      provisionId: pv.provisionId,
      articleNumber: pv.articleNumber,
      fullText: pv.fullText ?? "",
      label: provLabel.get(pv.provisionId) ?? pv.provisionId,
      sourceId: pv.sourceId,
    })),
    options,
    topicGroups: [...topics]
      .filter((t) => options.some((o) => o.topicSlugs.includes(t.slug)))
      .sort((a, b) => (a.axis === b.axis ? a.priority - b.priority : a.axis === "estado" ? -1 : 1))
      .map((t) => ({ slug: t.slug, question: t.question, axis: t.axis, priority: t.priority })),
    sources,
  };
}
