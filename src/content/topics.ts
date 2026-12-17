import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { ContentValidationError, getRegistry, loadAllContent } from "./loader";
import type { Registry } from "./loader";
import { LegalPaths, TopicFrontmatter } from "./schema";

export type Topic = TopicFrontmatter & { body: string };

export type RawTopic = { file: string; source: string };

/** Valida el frontmatter de cada ficha y sus referencias contra el registro. */
export function buildTopics(raw: RawTopic[], reg: Registry): Topic[] {
  const problems: string[] = [];
  const topics: Topic[] = [];
  for (const { file, source } of raw) {
    let parsed: matter.GrayMatterFile<string>;
    try {
      parsed = matter(source);
    } catch (err) {
      problems.push(`Topic ${file}: frontmatter ilegible (${(err as Error).message})`);
      continue;
    }
    const r = TopicFrontmatter.safeParse(parsed.data);
    if (!r.success) {
      for (const issue of r.error.issues) problems.push(`Topic ${file}: ${issue.path.join(".") || "(raiz)"}: ${issue.message}`);
      continue;
    }
    const fm = r.data;
    const where = `Topic ${fm.id}`;
    if (file.replace(/\.mdx$/, "") !== fm.slug) problems.push(`${where}: el nombre de archivo "${file}" no coincide con slug "${fm.slug}"`);
    if (parsed.content.trim() === "") problems.push(`${where}: cuerpo vacio`);
    if (!reg.projects.some((p) => p.id === fm.projectId)) problems.push(`${where}: proyecto "${fm.projectId}" no existe`);
    for (const id of fm.provisionIds) {
      const prov = reg.provisions.find((p) => p.id === id);
      if (!prov) problems.push(`${where}: disposicion "${id}" no existe`);
      else if (prov.projectId !== fm.projectId) problems.push(`${where}: disposicion "${id}" es de otro proyecto`);
    }
    for (const id of fm.sourceIds) if (!reg.sources.some((s) => s.id === id)) problems.push(`${where}: fuente "${id}" no existe`);
    for (const id of fm.claimIds ?? []) if (!reg.claims.some((c) => c.id === id)) problems.push(`${where}: claim "${id}" no existe`);
    topics.push({ ...fm, body: parsed.content });
  }
  const seen = new Set<string>();
  for (const t of topics) {
    for (const key of [`id:${t.id}`, `slug:${t.slug}`]) {
      if (seen.has(key)) problems.push(`Topic: ${key} duplicado`);
      seen.add(key);
    }
  }
  if (problems.length > 0) throw new ContentValidationError(problems);
  return topics;
}

export function readRawTopics(root: string = path.join(process.cwd(), "content")): RawTopic[] {
  const dir = path.join(root, "topics");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".mdx"))
    .sort()
    .map((file) => ({ file, source: fs.readFileSync(path.join(dir, file), "utf8") }));
}

/** Todas las fichas validadas, sin filtro de modo. */
export function loadAllTopics(root?: string): Topic[] {
  return buildTopics(readRawTopics(root), loadAllContent(root));
}

/** Filtro de produccion: solo fichas publicadas de proyectos publicados (salvo CONTENT_MODE=preview). */
export function filterTopicsForMode(topics: Topic[], reg: Registry, mode: string | undefined): Topic[] {
  if (mode === "preview") return topics;
  const published = new Set(reg.projects.map((p) => p.id));
  return topics.filter((t) => t.editorialStatus === "published" && published.has(t.projectId));
}

let cached: Topic[] | undefined;

export function getTopics(): Topic[] {
  cached ??= filterTopicsForMode(loadAllTopics(), getRegistry(), process.env.CONTENT_MODE);
  return cached;
}

export function getTopicBySlug(slug: string): Topic | undefined {
  return getTopics().find((t) => t.slug === slug);
}

let pathsCache: LegalPaths | undefined;

/** content/legal-paths.json validado (docs/06, solo lectura). */
export function getLegalPaths(root: string = path.join(process.cwd(), "content")): LegalPaths {
  if (pathsCache && root === path.join(process.cwd(), "content")) return pathsCache;
  const data: unknown = JSON.parse(fs.readFileSync(path.join(root, "legal-paths.json"), "utf8"));
  const r = LegalPaths.safeParse(data);
  if (!r.success) {
    throw new ContentValidationError(r.error.issues.map((i) => `legal-paths.json: ${i.path.join(".")}: ${i.message}`));
  }
  if (root === path.join(process.cwd(), "content")) pathsCache = r.data;
  return r.data;
}
