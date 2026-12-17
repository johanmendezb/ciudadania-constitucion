/**
 * Generacion de borradores en el navegador a partir de plantilla + datos de la persona (D-013, sin IA).
 * Una sola pasada de sustitucion: el texto de la persona nunca se reinterpreta como espacio reservado.
 * Toda cita debe resolverse contra el registro de fuentes (T-12): una cita desconocida lanza UnknownCitationError.
 */
import { formatDate } from "@/lib/format";
import { BUILTIN_SLOTS, DRAFT_NOTICE, EDITORIAL_MARK, type Template } from "./schema";

export type SourceRef = { id: string; title: string; publisher: string; url: string };

export type ArticleInfo = {
  provisionId: string;
  provisionVersionId: string;
  /** Rotulo de la disposicion, p. ej. "Artículo 7: facultades extraordinarias al presidente". */
  label: string;
  articleNumber: string;
  /** Nombre de la version legislativa del texto citado. */
  versionName: string;
  versionStageLabel: string;
  sourceId: string;
  /** Transcripcion por OCR, pendiente de cotejo manual. */
  ocr: boolean;
};

export type BuildInput = {
  template: Template;
  values: Record<string, string>;
  articles: ArticleInfo[];
  sources: Record<string, SourceRef>;
  /** AAAA-MM-DD */
  date: string;
  projectTitle: string;
};

export type Draft = {
  markdown: string;
  title: string;
  citations: SourceRef[];
  missingRequired: string[];
};

export class UnknownCitationError extends Error {
  readonly unknownIds: string[];
  constructor(unknownIds: string[]) {
    super(`Cita(s) sin fuente en el registro: ${unknownIds.join(", ")}`);
    this.name = "UnknownCitationError";
    this.unknownIds = unknownIds;
  }
}

const SLOT_RE = /\{\{([a-z0-9_:-]+)\}\}/g;

export function citationsIn(text: string): string[] {
  return [...text.matchAll(SLOT_RE)].flatMap((m) => (m[1]!.startsWith("cite:") ? [m[1]!.slice(5)] : []));
}

/** Ids citados por una plantilla (cuerpos, bases juridicas, fuentes obligatorias y lineas de argumento). */
export function templateCitationIds(t: Template): string[] {
  return [
    ...t.sections.flatMap((s) => citationsIn(s.body)),
    ...t.legalBasis.map((b) => b.sourceId),
    ...t.sourceIds,
    ...t.starters.flatMap((s) => s.sourceIds),
  ];
}

/** T-12: devuelve los ids citados que no existen en el registro. */
export function unknownCitations(ids: Iterable<string>, known: ReadonlySet<string>): string[] {
  return [...new Set([...ids].filter((id) => !known.has(id)))];
}

export function describeVersions(articles: ArticleInfo[]): string {
  const names = [...new Set(articles.map((a) => a.versionName))];
  return names.length > 0 ? names.join("; ") : "sin artículos seleccionados";
}

function articlesBlock(articles: ArticleInfo[], cite: (id: string) => string): string {
  if (articles.length === 0) return "[PENDIENTE: elige al menos un artículo]";
  return articles
    .map(
      (a) =>
        `- Artículo ${a.articleNumber} (${a.label}), según "${a.versionName}" (${a.versionStageLabel}) ${cite(a.sourceId)}.` +
        (a.ocr ? " Transcripción por OCR: cotejar con el documento oficial." : ""),
    )
    .join("\n");
}

export function buildDraft(input: BuildInput): Draft {
  const { template: t, values, articles, sources } = input;
  const known = new Set(Object.keys(sources));
  const unknown = unknownCitations(
    [...templateCitationIds(t), ...articles.map((a) => a.sourceId)],
    known,
  );
  if (unknown.length > 0) throw new UnknownCitationError(unknown);

  const order: string[] = [];
  const cite = (id: string) => {
    if (!order.includes(id)) order.push(id);
    return `[${order.indexOf(id) + 1}]`;
  };
  const fieldById = new Map(t.fields.map((f) => [f.id, f]));
  const missing = new Set<string>();
  const slots: Record<string, string> = {
    fecha: formatDate(input.date),
    version_texto: describeVersions(articles),
    proyecto: input.projectTitle,
    articulos: articlesBlock(articles, cite),
  };
  const val = (id: string) => (values[id] ?? "").trim();

  const render = (body: string): string =>
    body.replace(SLOT_RE, (_m, key: string) => {
      if (key.startsWith("cite:")) return cite(key.slice(5));
      if ((BUILTIN_SLOTS as readonly string[]).includes(key)) return slots[key] ?? "";
      const f = fieldById.get(key);
      if (!f) return `[CAMPO DESCONOCIDO: ${key}]`;
      let v = val(key);
      if (v !== "" && f.options) {
        const label = (x: string) => f.options!.find((o) => o.value === x)?.label ?? x;
        v = f.kind === "multi" ? v.split(",").filter(Boolean).map((x) => `- ${label(x)}`).join("\n") : label(v);
      }
      if (v === "") {
        if (f.required) {
          missing.add(f.label);
          return `[PENDIENTE: ${f.label}]`;
        }
        return "";
      }
      return v;
    });

  const parts: string[] = [];
  parts.push(`# ${t.title}`);
  parts.push(`> ${DRAFT_NOTICE}`);
  parts.push(`> ${EDITORIAL_MARK} (plantilla ${t.id}, versión ${t.version}).`);
  parts.push(`**Fecha del borrador:** ${slots.fecha}\n\n**Versión del texto del proyecto usada:** ${slots.version_texto}`);

  for (const s of t.sections) {
    if (s.omitIfEmpty.some((id) => val(id) === "")) continue;
    const body = render(s.body);
    parts.push(`## ${s.title}`);
    if (s.userFacts) parts.push("> Hechos aportados por ti. La plataforma no los verifica: revisa que sean exactos.");
    parts.push(body);
  }

  // Las bases juridicas y fuentes obligatorias se numeran despues de las citadas en el cuerpo.
  const basis = t.legalBasis.map((b) => `- ${b.label} ${cite(b.sourceId)}`).join("\n");
  parts.push("## Bases jurídicas citadas");
  parts.push(basis);
  for (const id of t.sourceIds) cite(id);
  parts.push("## Fuentes");
  const citations = order.map((id) => sources[id]!);
  parts.push(citations.map((c, i) => `${i + 1}. ${c.title}. ${c.publisher}. ${c.url}`).join("\n"));
  parts.push("## Firma");
  parts.push("[Tu nombre completo]\n\n[Tu documento de identidad]\n\n[Dirección o correo donde recibirás respuesta]\n\nFirma: ____________________");
  parts.push(`> ${DRAFT_NOTICE}`);

  return { markdown: parts.join("\n\n") + "\n", title: t.title, citations, missingRequired: [...missing] };
}
