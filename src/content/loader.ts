import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import {
  ChangelogEntry,
  Claim,
  GlossaryEntry,
  LegislativeEvent,
  LegislativeVersion,
  Project,
  Provision,
  ProvisionFile,
  ProvisionVersion,
  Source,
} from "./schema";

export type RawContent = {
  projects: unknown[];
  versions: unknown[];
  provisions: unknown[];
  events: unknown[];
  sources: unknown[];
  claims: unknown[];
  glossary: unknown[];
  changelog: unknown[];
};

export type Registry = {
  projects: Project[];
  versions: LegislativeVersion[];
  provisions: Provision[];
  provisionVersions: ProvisionVersion[];
  events: LegislativeEvent[];
  sources: Source[];
  claims: Claim[];
  glossary: GlossaryEntry[];
  changelog: ChangelogEntry[];
};

export class ContentValidationError extends Error {
  readonly problems: string[];
  constructor(problems: string[]) {
    super(
      `Contenido invalido (${problems.length} problema${problems.length === 1 ? "" : "s"}):\n` +
        problems.map((p) => `  - ${p}`).join("\n"),
    );
    this.name = "ContentValidationError";
    this.problems = problems;
  }
}

export const emptyRaw = (): RawContent => ({
  projects: [], versions: [], provisions: [], events: [], sources: [], claims: [], glossary: [], changelog: [],
});

function parseAll<T>(schema: z.ZodType<T>, items: unknown[], label: string, problems: string[]): T[] {
  const out: T[] = [];
  items.forEach((item, i) => {
    const r = schema.safeParse(item);
    if (r.success) out.push(r.data);
    else {
      const id = typeof item === "object" && item && "id" in item ? String((item as { id: unknown }).id) : `#${i}`;
      for (const issue of r.error.issues) {
        problems.push(`${label} ${id}: ${issue.path.join(".") || "(raiz)"}: ${issue.message}`);
      }
    }
  });
  return out;
}

function checkUnique(label: string, ids: string[], problems: string[]) {
  const seen = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) problems.push(`${label}: id duplicado "${id}"`);
    seen.add(id);
  }
}

/** Valida contenido crudo, construye el registro y ejecuta las comprobaciones de integridad referencial. */
export function buildRegistry(raw: RawContent): Registry {
  const problems: string[] = [];
  const projects = parseAll(Project, raw.projects, "Project", problems);
  const versions = parseAll(LegislativeVersion, raw.versions, "LegislativeVersion", problems);
  const provisionFiles = parseAll(ProvisionFile, raw.provisions, "ProvisionFile", problems);
  const events = parseAll(LegislativeEvent, raw.events, "LegislativeEvent", problems);
  const sources = parseAll(Source, raw.sources, "Source", problems);
  const claims = parseAll(Claim, raw.claims, "Claim", problems);
  const glossary = parseAll(GlossaryEntry, raw.glossary, "GlossaryEntry", problems);
  const changelog = parseAll(ChangelogEntry, raw.changelog, "ChangelogEntry", problems);
  const provisions = provisionFiles.map((f) => f.provision);
  const provisionVersions = provisionFiles.flatMap((f) => f.versions);

  checkUnique("Project", projects.map((x) => x.id), problems);
  checkUnique("Project slug", projects.map((x) => x.slug), problems);
  checkUnique("LegislativeVersion", versions.map((x) => x.id), problems);
  checkUnique("Provision", provisions.map((x) => x.id), problems);
  checkUnique("ProvisionVersion", provisionVersions.map((x) => x.id), problems);
  checkUnique("LegislativeEvent", events.map((x) => x.id), problems);
  checkUnique("Source", sources.map((x) => x.id), problems);
  checkUnique("Claim", claims.map((x) => x.id), problems);

  const projectIds = new Set(projects.map((x) => x.id));
  const versionById = new Map(versions.map((x) => [x.id, x]));
  const provisionById = new Map(provisions.map((x) => [x.id, x]));
  const pvById = new Map(provisionVersions.map((x) => [x.id, x]));
  const eventById = new Map(events.map((x) => [x.id, x]));
  const sourceIds = new Set(sources.map((x) => x.id));

  const need = (set: Set<string> | Map<string, unknown>, id: string | undefined, what: string, where: string) => {
    if (id !== undefined && !set.has(id)) problems.push(`${where}: ${what} "${id}" no existe`);
  };

  for (const p of projects) p.sourceIds.forEach((s) => need(sourceIds, s, "fuente", `Project ${p.id}`));
  for (const v of versions) {
    need(projectIds, v.projectId, "proyecto", `LegislativeVersion ${v.id}`);
    need(sourceIds, v.documentSourceId, "fuente", `LegislativeVersion ${v.id}`);
  }
  for (const p of provisions) need(projectIds, p.projectId, "proyecto", `Provision ${p.id}`);
  for (const pv of provisionVersions) {
    const where = `ProvisionVersion ${pv.id}`;
    need(provisionById, pv.provisionId, "disposicion", where);
    need(versionById, pv.legislativeVersionId, "version legislativa", where);
    need(sourceIds, pv.sourceId, "fuente", where);
    if (pv.editorialStatus === "published" && pv.fullText === null) {
      problems.push(`${where}: esta publicada pero fullText es null (falta transcribir texto oficial)`);
    }
    const prov = provisionById.get(pv.provisionId);
    const ver = versionById.get(pv.legislativeVersionId);
    if (prov && ver && prov.projectId !== ver.projectId) {
      problems.push(`${where}: la disposicion y la version legislativa pertenecen a proyectos distintos`);
    }
  }
  for (const e of events) {
    const where = `LegislativeEvent ${e.id}`;
    need(projectIds, e.projectId, "proyecto", where);
    need(provisionById, e.provisionId, "disposicion", where);
    need(pvById, e.provisionVersionId, "version de disposicion", where);
    need(eventById, e.supersedesEventId, "evento sustituido", where);
    e.sourceIds.forEach((s) => need(sourceIds, s, "fuente", where));
    if (e.supersedesEventId === e.id) problems.push(`${where}: un evento no puede sustituirse a si mismo`);
  }
  for (const c of claims) {
    const where = `Claim ${c.id}`;
    c.sourceIds.forEach((s) => need(sourceIds, s, "fuente", where));
    c.provisionVersionIds.forEach((id) => need(pvById, id, "version de disposicion", where));
    if (c.editorialStatus === "published" && !c.reviewer?.trim()) {
      problems.push(`${where}: esta publicado pero no tiene revisor humano (reviewer)`);
    }
  }
  for (const g of glossary) g.sourceIds.forEach((s) => need(sourceIds, s, "fuente", `GlossaryEntry ${g.id}`));

  if (problems.length > 0) throw new ContentValidationError(problems);
  return { projects, versions, provisions, provisionVersions, events, sources, claims, glossary, changelog };
}

/** Filtro de produccion: solo editorialStatus "published" (salvo CONTENT_MODE=preview). */
export function filterForMode(reg: Registry, mode: string | undefined): Registry {
  if (mode === "preview") return reg;
  const projects = reg.projects.filter((p) => p.editorialStatus === "published");
  const projectIds = new Set(projects.map((p) => p.id));
  const provisionVersions = reg.provisionVersions.filter((pv) => pv.editorialStatus === "published");
  const provisionIdsWithText = new Set(provisionVersions.map((pv) => pv.provisionId));
  const provisions = reg.provisions.filter((p) => projectIds.has(p.projectId) && provisionIdsWithText.has(p.id));
  const provisionIds = new Set(provisions.map((p) => p.id));
  const pvs = provisionVersions.filter((pv) => provisionIds.has(pv.provisionId));
  const versions = reg.versions.filter((v) => projectIds.has(v.projectId));
  const events = reg.events.filter((e) => projectIds.has(e.projectId));
  const claims = reg.claims.filter((c) => c.editorialStatus === "published");
  const usedSources = new Set<string>([
    ...projects.flatMap((p) => p.sourceIds),
    ...versions.map((v) => v.documentSourceId),
    ...pvs.map((pv) => pv.sourceId),
    ...events.flatMap((e) => e.sourceIds),
    ...claims.flatMap((c) => c.sourceIds),
  ]);
  return {
    ...reg,
    projects,
    versions,
    provisions,
    provisionVersions: pvs,
    events,
    claims,
    sources: reg.sources.filter((s) => usedSources.has(s.id)),
  };
}

function readJsonFile(file: string): unknown[] {
  if (!fs.existsSync(file)) return [];
  let data: unknown;
  try {
    data = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (err) {
    throw new ContentValidationError([`${file}: JSON ilegible (${(err as Error).message})`]);
  }
  return Array.isArray(data) ? data : [data];
}

function readJsonFiles(dir: string): unknown[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .flatMap((f) => readJsonFile(path.join(dir, f)));
}

function readSubdirs(dir: string): unknown[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((d) => readJsonFiles(path.join(dir, d.name)));
}

export function readRawContent(root: string = path.join(process.cwd(), "content")): RawContent {
  return {
    projects: readJsonFiles(path.join(root, "projects")),
    versions: readSubdirs(path.join(root, "versions")),
    provisions: readSubdirs(path.join(root, "provisions")),
    events: readJsonFiles(path.join(root, "events")),
    sources: readJsonFiles(path.join(root, "sources")),
    claims: readJsonFiles(path.join(root, "claims")),
    glossary: readJsonFile(path.join(root, "glossary.json")),
    changelog: readJsonFile(path.join(root, "changelog.json")),
  };
}

/** Carga y valida todo el contenido sin aplicar el filtro de modo. */
export function loadAllContent(root?: string): Registry {
  return buildRegistry(readRawContent(root));
}

let cached: Registry | undefined;

/** Registro visible segun CONTENT_MODE. Se cachea por proceso. */
export function getRegistry(): Registry {
  cached ??= filterForMode(loadAllContent(), process.env.CONTENT_MODE);
  return cached;
}
