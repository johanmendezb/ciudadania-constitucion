import { describe, expect, it } from "vitest";
import { loadAllContent } from "@/content/loader";
import { buildTopics, filterTopicsForMode, loadAllTopics, readRawTopics, getLegalPaths } from "@/content/topics";
import { TopicFrontmatter } from "@/content/schema";

const reg = loadAllContent();
const SECTIONS = [
  "En una frase",
  "A quién podría afectar",
  "Ejemplo",
  "Estado",
  "Qué dice el artículo",
  "Qué no significa",
  "Fuentes y método",
];

describe("content/topics (fichas ciudadanas)", () => {
  const topics = loadAllTopics();

  it("hay seis fichas, validadas por Zod, en borrador y verificadas el 17-12-2026", () => {
    expect(topics.map((t) => t.slug).sort()).toEqual([
      "articulo-7-facultades-extraordinarias",
      "cajas-de-compensacion",
      "cotizacion-salud-por-tramos",
      "exoneracion-aportes-3-smlmv",
      "renta-personas-naturales",
      "sobretasa-de-renta",
    ]);
    for (const t of topics) {
      expect(t.editorialStatus, t.id).toBe("draft");
      expect(t.lastVerifiedAt, t.id).toBe("2026-12-17");
      expect(t.projectId, t.id).toBe("pl-477-2026");
    }
  });

  it("el cuerpo sigue las 7 partes de la ficha ciudadana, en orden", () => {
    for (const t of topics) {
      const headings = [...t.body.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
      expect(headings, t.id).toEqual(SECTIONS);
    }
  });

  it("'En una frase' tiene como maximo 80 palabras", () => {
    for (const t of topics) {
      const m = /## En una frase\n+([\s\S]*?)\n## /.exec(t.body);
      const words = (m?.[1] ?? "").trim().split(/\s+/).length;
      expect(words, t.id).toBeGreaterThan(5);
      expect(words, t.id).toBeLessThanOrEqual(80);
    }
  });

  it("el estado y el texto salen de componentes, no escritos a mano; el ejemplo va etiquetado", () => {
    for (const t of topics) {
      expect(t.body, t.id).toContain("<EstadoDerivado />");
      expect(t.body, t.id).toContain("<TextoOficial />");
      expect(t.body, t.id).toContain("<EjemploIlustrativo>");
    }
  });

  it("sin rayas largas en el contenido", () => {
    for (const t of topics) expect(t.body + t.title, t.id).not.toContain("—");
  });

  it("todas las referencias existen (proyecto, disposiciones, fuentes)", () => {
    for (const t of topics) {
      expect(reg.projects.some((p) => p.id === t.projectId)).toBe(true);
      for (const id of t.provisionIds) expect(reg.provisions.some((p) => p.id === id), id).toBe(true);
      for (const id of t.sourceIds) expect(reg.sources.some((s) => s.id === id), id).toBe(true);
    }
  });

  it("el filtro de produccion no expone fichas en borrador", () => {
    expect(filterTopicsForMode(topics, reg, undefined)).toHaveLength(0);
    expect(filterTopicsForMode(topics, reg, "preview")).toHaveLength(topics.length);
  });

  describe("validacion negativa", () => {
    const good = readRawTopics().find((r) => r.file.startsWith("cajas"))!;
    const bad = (source: string, file = "cajas-de-compensacion.mdx") => () => buildTopics([{ file, source }], reg);

    it("rechaza frontmatter incompleto o con valores invalidos", () => {
      expect(bad("---\nid: x\n---\ncuerpo")).toThrow(/slug|title/);
      expect(bad(good.source.replace("editorialStatus: draft", "editorialStatus: inventado"))).toThrow(/editorialStatus/);
      expect(bad(good.source.replace('lastVerifiedAt: "2026-12-17"', "lastVerifiedAt: 2026-12-17"))).toThrow(/lastVerifiedAt/);
    });

    it("rechaza referencias colgantes y nombre de archivo distinto del slug", () => {
      expect(bad(good.source.replace("src-anif-comparador", "src-no-existe"))).toThrow(/src-no-existe/);
      expect(bad(good.source.replace("pl-477-2026-cajas-adres", "no-existe"))).toThrow(/no-existe/);
      expect(bad(good.source, "otro-nombre.mdx")).toThrow(/no coincide con slug/);
    });
  });

  it("TopicFrontmatter acepta claimIds opcionales", () => {
    const t = topics[0]!;
    const { body, ...fm } = t;
    void body;
    expect(TopicFrontmatter.safeParse(fm).success).toBe(true);
    expect(TopicFrontmatter.safeParse({ ...fm, claimIds: ["c1"] }).success).toBe(true);
  });
});

const OCR_MARKER = "(cifra leída por OCR, pendiente de revisión manual)";
const OCR_SOURCES = new Set(["src-camara-texto-aprobado-primer-debate-pdf", "src-camara-ponencia-segundo-debate-pdf"]);
const NEW_TOPICS = ["renta-personas-naturales", "exoneracion-aportes-3-smlmv", "cotizacion-salud-por-tramos", "sobretasa-de-renta"];

describe("fichas nuevas de la etapa 3", () => {
  const topics = loadAllTopics().filter((t) => NEW_TOPICS.includes(t.slug));

  it("hay cuatro fichas nuevas", () => {
    expect(topics.map((t) => t.slug).sort()).toEqual([...NEW_TOPICS].sort());
  });

  it("cada ficha nueva tiene al menos una fuente oficial", () => {
    for (const t of topics) {
      const official = t.sourceIds.filter((id) => reg.sources.find((s) => s.id === id)?.officiality === "official");
      expect(official.length, t.id).toBeGreaterThanOrEqual(1);
    }
  });

  it("toda cifra leida de AP1 o P2 (OCR) lleva el marcador en la misma linea del MDX", () => {
    let checked = 0;
    for (const t of topics) {
      for (const id of t.claimIds ?? []) {
        const claim = reg.claims.find((c) => c.id === id)!;
        // Cifras: numeros que no son solo la sigla de la version (P1, P2, AP1).
        const hasFigure = /\d/.test(claim.text.replace(/\b(AP1|P1|P2)\b/g, ""));
        if (!hasFigure || !claim.sourceIds.some((s) => OCR_SOURCES.has(s))) continue;
        const lines = t.body.split("\n").filter((l) => l.includes(`{/* claim:${id} */}`));
        expect(lines.length, `${t.id}: ${id} no aparece en el MDX`).toBeGreaterThan(0);
        for (const l of lines) expect(l, `${t.id}: ${id}`).toContain(OCR_MARKER);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(10);
  });

  it("las afirmaciones nuevas son borradores y no tienen disposiciones con texto transcrito", () => {
    for (const t of topics) {
      for (const id of t.claimIds ?? []) expect(reg.claims.find((c) => c.id === id)?.editorialStatus, id).toBe("draft");
      expect(t.body, t.id).toContain("<PendienteVerificacion>");
    }
  });

  it("lo etiquetado como prensa o fuente secundaria no usa certeza oficial", () => {
    const press = new Set(reg.sources.filter((s) => s.officiality !== "official").map((s) => s.id));
    for (const c of reg.claims.filter((x) => x.id.startsWith("c-"))) {
      if (c.sourceIds.every((s) => press.has(s))) expect(["official_text", "official_vote"], c.id).not.toContain(c.certainty);
    }
  });
});

describe("content/legal-paths.json y glosario", () => {
  it("rutas: arbol A/B/C y tres canales con las URL exactas de docs/06", () => {
    const p = getLegalPaths();
    expect(p.tree.map((n) => n.question[0])).toEqual(["A", "B", "C"]);
    expect(p.channels.map((c) => c.url)).toEqual([
      "https://www.corteconstitucional.gov.co/sedeelectronica/",
      "https://www.ramajudicial.gov.co/web/ventanilla/servicios/-/asset_publisher/kzguQDYxYEvs/content/id/175425568",
      "https://www.minjusticia.gov.co/programas-co/LegalApp/Paginas/Que-debo-hace-para-solicitar-la-inconstitucionalidad-de-una-norma.aspx",
    ]);
    expect(p.requiredElements.items).toHaveLength(5);
    expect(p.mustNot.length).toBeGreaterThan(0);
  });

  it("glosario: los 14 terminos pedidos; los de siglas, conciliacion y sancion llevan fuente oficial", () => {
    const g = loadAllContent().glossary;
    const srcs = loadAllContent().sources;
    expect(g).toHaveLength(14);
    expect(g.filter((e) => !e.defined).map((e) => e.id).sort()).toEqual([]);
    for (const id of ["smlmv", "adres", "fosfec", "fovis", "foninez", "pae", "conciliacion", "sancion"]) {
      const e = g.find((x) => x.id === id)!;
      expect(e.sourceIds.length, id).toBeGreaterThan(0);
      for (const sid of e.sourceIds) expect(srcs.find((s) => s.id === sid)?.officiality, sid).toBe("official");
    }
    for (const e of g) expect(e.definition + e.term, e.id).not.toContain("—");
    expect(g.some((e) => e.term.includes("EJEMPLO FICTICIO"))).toBe(false);
  });
});
