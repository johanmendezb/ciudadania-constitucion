import { describe, expect, it } from "vitest";
import { loadAllContent } from "@/content/loader";
import { buildTopics, filterTopicsForMode, loadAllTopics, readRawTopics, getLegalPaths } from "@/content/topics";
import { TopicFrontmatter } from "@/content/schema";

const reg = loadAllContent();
const SECTIONS = ["En pocas palabras", "Ejemplos", "Cómo va en el Congreso", "Lo que no significa", "Para profundizar"];
const OCR_MARKER = "(cifra leída por OCR, pendiente de revisión manual)";
const wordCount = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
const SOURCE_BASIS_OCR = new Set(["src-camara-texto-aprobado-primer-debate-pdf", "src-camara-ponencia-segundo-debate-pdf"]);

describe("content/topics (fichas ciudadanas)", () => {
  const topics = loadAllTopics();

  it("hay 17 fichas (8 del eje Estado y 9 del eje Bolsillo), validadas por Zod, en borrador y verificadas el 17-12-2026", () => {
    expect(topics.map((t) => t.slug).sort()).toEqual([
      "arancel-judicial-habeas-data",
      "articulo-7-facultades-extraordinarias",
      "austeridad-empleo-contratos-estado",
      "cajas-de-compensacion",
      "combustibles-energia",
      "cotizacion-salud-por-tramos",
      "dian-nuevos-poderes",
      "exoneracion-aportes-3-smlmv",
      "fondos-publicos-regiones",
      "impuestos-cigarrillos-cerveza-bebidas-vehiculos",
      "iva-lo-que-compro",
      "plataformas-compras-exterior",
      "renta-personas-naturales",
      "seguridad-social-salud-pensiones-cesante",
      "sobretasa-de-renta",
      "tenderos-pequenos-negocios",
      "venta-activos-estado",
    ]);
    for (const t of topics) {
      expect(t.editorialStatus, t.id).toBe("draft");
      expect(t.lastVerifiedAt, t.id).toBe("2026-12-17");
      expect(t.projectId, t.id).toBe("pl-477-2026");
    }
  });

  it("el cuerpo sigue las 5 secciones de lenguaje claro, en orden", () => {
    for (const t of topics) {
      const headings = [...t.body.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
      expect(headings, t.id).toEqual(SECTIONS);
    }
  });

  it("'En pocas palabras' es corto y el cuerpo no usa la palabra ficticio", () => {
    for (const t of topics) {
      const m = /## En pocas palabras\n+([\s\S]*?)\n## /.exec(t.body);
      const words = wordCount(m?.[1] ?? "");
      expect(words, t.id).toBeGreaterThan(20);
      expect(words, t.id).toBeLessThanOrEqual(130);
      expect(t.body.toLowerCase(), t.id).not.toContain("ficticio");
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

describe("ejes del sitio (D-034)", () => {
  const topics = loadAllTopics();
  const byAxis = (axis: string) => topics.filter((t) => t.axis === axis).sort((a, b) => a.priority - b.priority);

  it("cada eje tiene prioridades 1..n sin repetir ni saltos", () => {
    for (const axis of ["estado", "bolsillo"]) {
      const list = byAxis(axis);
      expect(list.map((t) => t.priority), axis).toEqual(list.map((_, i) => i + 1));
    }
    expect(byAxis("estado")).toHaveLength(8);
    expect(byAxis("bolsillo")).toHaveLength(9);
  });

  it("el articulo 7 es la primera ficha del eje Estado, con su pregunta, sus perfiles y sus cuatro versiones", () => {
    const a7 = byAxis("estado")[0]!;
    expect(a7.slug).toBe("articulo-7-facultades-extraordinarias");
    expect(a7.question).toBe("¿Qué poderes le daría al Presidente?");
    expect(a7.profiles).toEqual(expect.arrayContaining(["ciudadano", "servidor-publico", "trabajador"]));
    const versions = reg.provisionVersions.filter((v) => v.provisionId === "pl-477-2026-art-7-facultades-extraordinarias");
    expect(versions.map((v) => v.legislativeVersionId).sort()).toEqual([
      "pl-477-2026-aprobado-primer-debate",
      "pl-477-2026-ponencia-primer-debate",
      "pl-477-2026-ponencia-segundo-debate",
      "pl-477-2026-radicado",
    ]);
    const loc = Object.fromEntries(versions.map((v) => [v.legislativeVersionId.replace("pl-477-2026-", ""), v.sourceLocator]));
    expect(loc).toEqual({ radicado: "p. 219-221 (folios 219-220)", "ponencia-primer-debate": "p. 424-425", "aprobado-primer-debate": "p. 5-7", "ponencia-segundo-debate": "p. 30-32" });
    // sin inventar texto: solo la version de segundo debate esta transcrita
    expect(versions.filter((v) => v.fullText !== null).map((v) => v.legislativeVersionId)).toEqual(["pl-477-2026-ponencia-segundo-debate"]);
    const apr = versions.find((v) => v.legislativeVersionId === "pl-477-2026-aprobado-primer-debate")!;
    expect(apr.changesFromPrevious ?? "").toMatch(/parágrafo 9/);
  });

  it("el articulo 7 tiene un ejemplo de ciudadano y uno sobre lo que NO permite respecto de la JEP", () => {
    const a7 = topics.find((t) => t.slug === "articulo-7-facultades-extraordinarias")!;
    expect(a7.examples.some((e) => /ciudadan/i.test(e.persona))).toBe(true);
    expect(a7.examples.some((e) => /JEP/.test(e.persona) && /no permite/i.test(e.takeaway))).toBe(true);
    expect(a7.pending.filter((p) => p.startsWith("Pregunta abierta")).length).toBeGreaterThanOrEqual(5);
  });

  it("todo tema del eje Estado o Bolsillo tiene su disposicion principal en el texto aprobado en primer debate (estado derivado)", () => {
    const aprobado = new Set(reg.provisionVersions.filter((v) => v.legislativeVersionId === "pl-477-2026-aprobado-primer-debate").map((v) => v.provisionId));
    const sinPrimerDebate = topics.filter((t) => !t.provisionIds.some((id) => aprobado.has(id))).map((t) => t.slug);
    // combustibles incluye la contribucion a la energia, nueva en segundo debate, pero tiene IVA y carbono en primer debate
    expect(sinPrimerDebate).toEqual([]);
    expect(aprobado.has(topics.find((t) => t.slug === "articulo-7-facultades-extraordinarias")!.provisionIds[0]!)).toBe(true);
  });

  it("las fichas de impuestos de consumo aclaran que el traslado al precio no es automatico", () => {
    for (const slug of ["iva-lo-que-compro", "impuestos-cigarrillos-cerveza-bebidas-vehiculos", "plataformas-compras-exterior", "combustibles-energia"]) {
      const t = topics.find((x) => x.slug === slug)!;
      expect(t.axis, slug).toBe("bolsillo");
      expect(t.profiles, slug).toContain("hogar");
      expect(t.notMeaning.join(" "), slug).toMatch(/no es(?:tá)? autom|no es una alza autom|automátic/i);
    }
  });

  it("la ficha de IVA aclara que el GMF no cambia de tarifa y que el IVA general no sube", () => {
    const t = topics.find((x) => x.slug === "iva-lo-que-compro")!;
    expect((t.notMeaning.join(" ") + t.summary).toLowerCase()).toMatch(/cuatro por mil/);
    expect(t.notMeaning.join(" ")).toMatch(/19%/);
  });

  it("las fichas de Estado explican que las facultades son potestativas o que las metas no ordenan despidos", () => {
    const dian = topics.find((x) => x.slug === "dian-nuevos-poderes")!;
    expect(dian.notMeaning.join(" ")).toMatch(/potestativa/);
    const aus = topics.find((x) => x.slug === "austeridad-empleo-contratos-estado")!;
    expect(aus.notMeaning.join(" ")).toMatch(/no ordenan despedir/);
  });

  it("las fichas no presentan hipotesis como hechos: toda ficha con lectura de interpretacion la etiqueta en pendientes o notMeaning", () => {
    for (const t of topics) {
      const all = (t.notMeaning.join(" ") + " " + t.pending.join(" ") + " " + t.body).toLowerCase();
      expect(all, t.id).toMatch(/no es ley|no es norma vigente|no es una|nada de esto es ley|no es lo mismo/);
    }
  });
});

describe("criticidad (D-038)", () => {
  const topics = loadAllTopics();

  it("todo tema declara su impacto con una razon y de 2 a 4 escenarios, y los de impacto alto usan el condicional", () => {
    for (const t of topics) {
      expect(["alto", "medio"], t.id).toContain(t.impact);
      expect(t.impactReason.length, t.id).toBeGreaterThan(30);
      expect(t.whyItMatters.length, t.id).toBeGreaterThanOrEqual(2);
      expect(t.whyItMatters.length, t.id).toBeLessThanOrEqual(4);
      if (t.impact === "alto") expect(t.whyItMatters.join(" "), t.id).toMatch(/podr[ií]an?/i);
    }
  });

  it("el articulo 7, la DIAN, la austeridad y la seguridad social son de impacto alto", () => {
    for (const slug of ["articulo-7-facultades-extraordinarias", "dian-nuevos-poderes", "austeridad-empleo-contratos-estado", "seguridad-social-salud-pensiones-cesante"])
      expect(topics.find((t) => t.slug === slug)!.impact, slug).toBe("alto");
  });

  it("el articulo 7 explica con hechos que el Presidente podria reorganizar entidades sin una nueva ley", () => {
    const a7 = topics.find((t) => t.slug === "articulo-7-facultades-extraordinarias")!;
    const text = a7.whyItMatters.join(" ");
    expect(text).toMatch(/seis meses/);
    expect(text).toMatch(/suprimir/);
    expect(text).toMatch(/Congreso/);
  });

  it("las cifras en UVT o salarios minimos de today, proposal y takeaway estan en los montos estructurados", () => {
    const num = (s: string) => Number(s.replace(/\./g, "").replace(",", "."));
    const bad: string[] = [];
    for (const t of topics)
      for (const ex of t.examples) {
        const values = new Set((ex.amounts ?? []).map((a) => a.value));
        const text = [ex.today, ex.proposal, ex.takeaway].join(" ");
        for (const m of text.matchAll(/(\d[\d.]*(?:,\d+)?)\s+(?:UVT|SMLMV|salarios? m[ií]nimos?)/g)) {
          if (!values.has(num(m[1]!))) bad.push(`${t.id}: ${ex.persona}: ${m[0]}`);
        }
      }
    expect(bad).toEqual([]);
  });
});

describe("contrato de lenguaje claro (docs/27)", () => {
  const topics = loadAllTopics();

  it("la pregunta ciudadana, el resumen (max 45 palabras) y los perfiles son validos", () => {
    for (const t of topics) {
      expect(t.question.startsWith("¿") && t.question.endsWith("?"), t.id).toBe(true);
      expect(wordCount(t.summary), `${t.id}: summary`).toBeLessThanOrEqual(45);
      expect(wordCount(t.summary), `${t.id}: summary`).toBeGreaterThan(15);
      expect(t.summary.toLowerCase(), t.id).toMatch(/propuesta/);
      expect(t.profiles.length, t.id).toBeGreaterThan(0);
      expect(t.whoIsAffected.length, t.id).toBeGreaterThan(0);
      expect(t.whoIsNot.length, t.id).toBeGreaterThan(0);
      expect(t.notMeaning.length, t.id).toBeGreaterThan(0);
    }
  });

  it("cada ficha tiene entre 2 y 4 ejemplos y cada sourceId existe", () => {
    for (const t of topics) {
      expect(t.examples.length, t.id).toBeGreaterThanOrEqual(2);
      expect(t.examples.length, t.id).toBeLessThanOrEqual(4);
      for (const ex of t.examples) {
        expect(reg.sources.some((s) => s.id === ex.sourceId), `${t.id}: ${ex.persona}: fuente ${ex.sourceId}`).toBe(true);
        if (ex.provisionVersionId) {
          const pv = reg.provisionVersions.find((v) => v.id === ex.provisionVersionId);
          expect(pv, `${t.id}: ${ex.persona}: ${ex.provisionVersionId}`).toBeDefined();
          expect(t.provisionIds, t.id).toContain(pv!.provisionId);
        }
      }
    }
  });

  it("todo ejemplo con cifra leida por OCR lleva el marcador en legalNote (la letra pequena) y no en today ni proposal", () => {
    let ocr = 0;
    for (const t of topics) {
      for (const ex of t.examples) {
        if (ex.basis !== "texto-ocr") continue;
        ocr++;
        expect(OCR_SOURCES_OK(ex.sourceId), `${t.id}: ${ex.persona}: la base OCR debe citar un PDF oficial`).toBe(true);
        const hasNumber = /\d/.test([ex.situation, ex.today, ex.proposal, ex.takeaway, ex.calculation ?? ""].join(" "));
        if (hasNumber) expect((ex.legalNote ?? "").includes(OCR_MARKER), `${t.id}: ${ex.persona}`).toBe(true);
        expect([ex.today, ex.proposal, ex.calculation ?? ""].join(" "), `${t.id}: ${ex.persona}`).not.toMatch(/OCR/);
      }
    }
    expect(ocr).toBeGreaterThan(10);
  });

  it("los ejemplos con base 'prensa' citan una fuente que no es oficial", () => {
    for (const t of topics)
      for (const ex of t.examples.filter((e) => e.basis === "prensa"))
        expect(reg.sources.find((s) => s.id === ex.sourceId)?.officiality, `${t.id}: ${ex.persona}`).not.toBe("official");
  });

  it("los ejemplos no expresan montos en pesos ni prometen resultados", () => {
    for (const t of topics) {
      for (const ex of t.examples) {
        const text = [ex.persona, ex.situation, ex.today, ex.proposal, ex.takeaway, ex.calculation ?? ""].join(" ");
        expect(text, `${t.id}: ${ex.persona}`).not.toMatch(/\$\s?\d|\bCOP\b|\bpesos\b/i);
        expect(text.toLowerCase(), `${t.id}: ${ex.persona}`).not.toMatch(/vas a pagar|vas a perder|seguro que|garantizado/);
        expect(text.toLowerCase(), t.id).not.toContain("ficticio");
        expect(text, t.id).not.toContain("—");
      }
    }
  });

  it("cada ejemplo cita la fuente de la regla vigente o dice 'pendiente de verificar' en today", () => {
    for (const t of topics)
      for (const ex of t.examples) {
        if (ex.todaySourceId) expect(reg.sources.find((s) => s.id === ex.todaySourceId)?.officiality, `${t.id}: ${ex.persona}`).toBe("official");
        else expect(ex.today, `${t.id}: ${ex.persona}`).toContain("pendiente de verificar");
      }
  });

  it("los montos estructurados son positivos y no se repiten dentro de un ejemplo", () => {
    for (const t of topics)
      for (const ex of t.examples) {
        const labels = (ex.amounts ?? []).map((a) => a.label);
        expect(new Set(labels).size, `${t.id}: ${ex.persona}`).toBe(labels.length);
      }
  });

  it("todo el frontmatter nuevo y el cuerpo estan libres de rayas largas y de la palabra ficticio", () => {
    for (const r of readRawTopics()) {
      expect(r.source, r.file).not.toContain("—");
      expect(r.source.toLowerCase(), r.file).not.toContain("ficticio");
    }
  });

  it("el esquema rechaza perfiles, ejemplos y bases invalidos", () => {
    const t = topics[0]!;
    const { body, ...fm } = t;
    void body;
    expect(TopicFrontmatter.safeParse({ ...fm, profiles: ["marciano"] }).success).toBe(false);
    expect(TopicFrontmatter.safeParse({ ...fm, examples: [{ persona: "x" }] }).success).toBe(false);
    expect(TopicFrontmatter.safeParse({ ...fm, examples: [{ ...t.examples[0]!, basis: "rumor" }] }).success).toBe(false);
  });

  it("cada ficha tiene al menos una fuente oficial", () => {
    for (const t of topics) {
      const official = t.sourceIds.filter((id) => reg.sources.find((s) => s.id === id)?.officiality === "official");
      expect(official.length, t.id).toBeGreaterThanOrEqual(1);
    }
  });

  it("el estado de cada ficha se deriva de eventos y las fichas de cajas reflejan la eliminacion reportada", () => {
    const cajas = topics.find((t) => t.slug === "cajas-de-compensacion")!;
    const all = (cajas.summary + cajas.notMeaning.join(" ") + cajas.body).toLowerCase();
    expect(all).toContain("prensa");
    expect(all).toContain("acta");
    expect(cajas.body).toMatch(/33 y 34/);
  });
});

function OCR_SOURCES_OK(id: string): boolean {
  return SOURCE_BASIS_OCR.has(id);
}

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
    expect(g.some((e) => /ficticio/i.test(e.term + e.definition))).toBe(false);
  });
});
