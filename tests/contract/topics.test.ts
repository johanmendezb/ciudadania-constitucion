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

  it("hay dos fichas, validadas por Zod, en borrador y verificadas el 17-12-2026", () => {
    expect(topics.map((t) => t.slug).sort()).toEqual(["articulo-7-facultades-extraordinarias", "cajas-de-compensacion"]);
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

  it("glosario: los 14 terminos pedidos, con los no definidos marcados como omitidos", () => {
    const g = loadAllContent().glossary;
    expect(g).toHaveLength(14);
    expect(g.filter((e) => !e.defined).map((e) => e.id).sort()).toEqual(["conciliacion", "sancion"]);
    for (const e of g) expect(e.definition + e.term, e.id).not.toContain("—");
    expect(g.some((e) => e.term.includes("EJEMPLO FICTICIO"))).toBe(false);
  });
});
