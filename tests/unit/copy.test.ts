import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import { describe, expect, it } from "vitest";

// Estilo de copy (docs/32, D-037): prueba automatica sobre el texto que ve la ciudadania.
// No revisa legalNote, el cuerpo juridico de las plantillas ni las fuentes: ahi van los nombres de leyes.

const CONTENT = join(process.cwd(), "content");

type Piece = { where: string; text: string };

const FORBIDDEN: Array<[string, RegExp]> = [
  ["raya larga", /[—–]/],
  ["signo de exclamacion", /[!¡]/],
  ["dos puntos dentro de una frase", /:(?:\s|$)/],
  ["potenciar", /\bpotenci(?:ar|a|an|arse|ando|ado|ará|arán)\b/i],
  ["navegar", /\bnaveg(?:ar|a|an|ando|ará|arán)\b/i],
  ["sin duda", /\bsin duda\b/i],
  ["en definitiva", /\ben definitiva\b/i],
  ["ecosistema", /\becosistemas?\b/i],
  ["robusto", /\brobust[oa]s?\b/i],
  ["fundamental (adjetivo de relleno)", /(?<!derechos? )\bfundamental\b/i],
  ["clave", /\bclaves?\b/i],
  ["cabe mencionar", /\bcabe mencionar\b/i],
  ["es importante destacar", /\bes importante destacar\b/i],
];

const strings = (value: unknown, where: string, out: Piece[]): void => {
  if (typeof value === "string") out.push({ where, text: value });
  else if (Array.isArray(value)) value.forEach((v, i) => strings(v, `${where}[${i}]`, out));
  else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) strings(v, `${where}.${k}`, out);
};

const pick = (obj: Record<string, unknown>, keys: string[], where: string, out: Piece[]): void => {
  for (const k of keys) if (obj[k] !== undefined) strings(obj[k], `${where}.${k}`, out);
};

/** Quita enlaces y direcciones: los dos puntos de una URL no cuentan. */
const clean = (s: string): string => s.replace(/\]\([^)]*\)/g, "]").replace(/https?:\/\/\S+/g, "").replace(/\{\{[^}]*\}\}/g, "");

function collectTopics(): Piece[] {
  const out: Piece[] = [];
  const dir = join(CONTENT, "topics");
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".mdx"))) {
    const { data, content } = matter(readFileSync(join(dir, f), "utf8"));
    const w = `topics/${f}`;
    pick(data, ["title", "question", "summary", "impactReason", "whyItMatters", "whoIsAffected", "whoIsNot", "notMeaning", "pending"], w, out);
    for (const [i, ex] of ((data.examples ?? []) as Array<Record<string, unknown>>).entries()) {
      pick(ex, ["persona", "situation", "today", "proposal", "takeaway", "calculation"], `${w}.examples[${i}]`, out);
      for (const [j, a] of ((ex.amounts ?? []) as Array<Record<string, unknown>>).entries()) pick(a, ["label"], `${w}.examples[${i}].amounts[${j}]`, out);
    }
    out.push({ where: `${w}.body`, text: content });
  }
  return out;
}

function collectOutcomes(): Piece[] {
  const out: Piece[] = [];
  const dir = join(CONTENT, "outcomes");
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".json"))) {
    const json = JSON.parse(readFileSync(join(dir, f), "utf8")) as Record<string, unknown>;
    strings(json.calculation, `outcomes/${f}.calculation`, out);
    for (const [i, e] of ((json.entries ?? []) as Array<Record<string, unknown>>).entries())
      pick(e, ["conclusion", "summary", "today", "proposal", "difference", "calculation"], `outcomes/${f}.entries[${i}]`, out);
  }
  return out;
}

function collectTemplates(): Piece[] {
  const out: Piece[] = [];
  const dir = join(CONTENT, "templates");
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".json"))) {
    const t = JSON.parse(readFileSync(join(dir, f), "utf8")) as Record<string, unknown>;
    const w = `templates/${f}`;
    pick(t, ["title", "summary", "notices", "sourceRequirements"], w, out);
    for (const [i, fl] of ((t.fields ?? []) as Array<Record<string, unknown>>).entries()) {
      pick(fl, ["label", "help", "placeholder"], `${w}.fields[${i}]`, out);
      for (const [j, o] of ((fl.options ?? []) as Array<Record<string, unknown>>).entries()) pick(o, ["label"], `${w}.fields[${i}].options[${j}]`, out);
    }
  }
  return out;
}

function collectGlossary(): Piece[] {
  const out: Piece[] = [];
  const g = JSON.parse(readFileSync(join(CONTENT, "glossary.json"), "utf8")) as Array<Record<string, unknown>>;
  for (const [i, e] of g.entries()) pick(e, ["term", "definition"], `glossary[${i}]`, out);
  return out;
}

const findings = (pieces: Piece[]): string[] => {
  const bad: string[] = [];
  for (const p of pieces) {
    const text = clean(p.text);
    for (const [name, re] of FORBIDDEN) {
      const m = re.exec(text);
      if (m) {
        const at = Math.max(0, m.index - 30);
        bad.push(`${p.where}: ${name} en "...${text.slice(at, m.index + 40).replace(/\n/g, " ")}..."`);
      }
    }
  }
  return bad;
};

describe("estilo de copy (docs/32)", () => {
  const groups: Array<[string, () => Piece[]]> = [
    ["fichas (frontmatter y cuerpo)", collectTopics],
    ["resultados del simulador", collectOutcomes],
    ["textos de ayuda de las plantillas", collectTemplates],
    ["glosario", collectGlossary],
  ];
  for (const [name, collect] of groups) {
    it(`${name}: sin rayas largas, exclamaciones, dos puntos de suspenso ni palabras prohibidas`, () => {
      const pieces = collect();
      expect(pieces.length).toBeGreaterThan(0);
      expect(findings(pieces)).toEqual([]);
    });
  }

  it("los ejemplos: today y proposal sin nombres de leyes ni articulos, maximo 30 palabras", () => {
    const bad: string[] = [];
    const dir = join(CONTENT, "topics");
    for (const f of readdirSync(dir).filter((x) => x.endsWith(".mdx"))) {
      const { data } = matter(readFileSync(join(dir, f), "utf8"));
      for (const ex of (data.examples ?? []) as Array<Record<string, string>>) {
        for (const k of ["today", "proposal"] as const) {
          const words = (ex[k] ?? "").trim().split(/\s+/).length;
          if (words > 30) bad.push(`${f} ${ex.persona}: ${k} tiene ${words} palabras`);
          if (/\b(?:Ley|Decreto|Acto Legislativo|ET)\s+\d|Estatuto Tributario|\bart(?:[ií]culo|\.)?\s*\d|OCR/.test(ex[k] ?? "")) bad.push(`${f} ${ex.persona}: ${k} nombra una norma, un articulo o el OCR`);
        }
      }
    }
    expect(bad).toEqual([]);
  });
});
