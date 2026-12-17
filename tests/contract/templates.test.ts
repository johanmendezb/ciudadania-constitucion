import { describe, expect, it } from "vitest";
import { loadAllContent } from "@/content/loader";
import { getTopics } from "@/content/topics";
import { DOC_TYPES, LEAF_IDS } from "@/domain/legal-paths";
import { loadOrientador } from "@/domain/legal-paths/content";
import { TUTELA_REASONS } from "@/domain/legal-paths";
import { buildDraft, citationsIn, templateCitationIds, unknownCitations, UnknownCitationError, type SourceRef } from "@/drafts/build";
import { buildDocumentContext } from "@/drafts/context";
import { loadAllTemplates } from "@/drafts/load";
import { BUILTIN_SLOTS, DRAFT_NOTICE, EDITORIAL_MARK } from "@/drafts/schema";
import { markdownToPrintHtml } from "@/drafts/markdown";

const reg = loadAllContent();
const known = new Set(reg.sources.map((s) => s.id));
const templates = loadAllTemplates();

describe("plantillas: cobertura de texto (D-013)", () => {
  it("hay una plantilla por tipo, todas en legal_review", () => {
    expect(templates.map((t) => t.docType).sort()).toEqual([...DOC_TYPES].sort());
    for (const t of templates) expect(t.editorialStatus).toBe("legal_review");
  });

  it("cada seccion y cada campo tiene texto, ayuda y nota para el abogado", () => {
    for (const t of templates) {
      expect(t.sections.length).toBeGreaterThan(0);
      for (const s of t.sections) {
        expect(s.title.trim()).not.toBe("");
        expect(s.body.trim()).not.toBe("");
        expect(s.reviewNote.trim()).not.toBe("");
      }
      for (const f of t.fields) {
        expect(f.help.trim()).not.toBe("");
        if (f.kind === "select" || f.kind === "multi") expect(f.options?.length).toBeGreaterThan(1);
      }
    }
  });

  it("cada espacio {{x}} es un campo, un espacio reservado o una cita", () => {
    for (const t of templates) {
      const fields = new Set(t.fields.map((f) => f.id));
      for (const s of t.sections) {
        for (const m of s.body.matchAll(/\{\{([a-z0-9_:-]+)\}\}/g)) {
          const k = m[1]!;
          expect(k.startsWith("cite:") || fields.has(k) || (BUILTIN_SLOTS as readonly string[]).includes(k), `${t.id}/${s.id}: ${k}`).toBe(true);
        }
        for (const id of s.omitIfEmpty) expect(fields.has(id), `${t.id}/${s.id}: omitIfEmpty ${id}`).toBe(true);
      }
    }
  });
});

describe("T-12: toda cita se resuelve contra el registro de fuentes", () => {
  it("las citas, bases juridicas y lineas de argumento de cada plantilla existen", () => {
    for (const t of templates) {
      expect(unknownCitations(templateCitationIds(t), known), t.id).toEqual([]);
    }
  });
  it("una cita desconocida se rechaza", () => {
    expect(unknownCitations(["src-no-existe", "src-cc-c-173-2017"], known)).toEqual(["src-no-existe"]);
    const t = structuredClone(templates[0]!);
    t.sections[0]!.body += " {{cite:src-inventada}}";
    const sources = Object.fromEntries(reg.sources.map((s) => [s.id, { id: s.id, title: s.title, publisher: s.publisher, url: s.url }])) as Record<string, SourceRef>;
    expect(() => buildDraft({ template: t, values: {}, articles: [], sources, date: "2026-12-17", projectTitle: "P" })).toThrow(UnknownCitationError);
    expect(citationsIn("a {{cite:x}} {{y}}")).toEqual(["x"]);
  });
  it("la Ley 1755 de 2015 tiene fuente oficial antes de citarse", () => {
    expect(known.has("src-secretariasenado-ley-1755-2015")).toBe(true);
    const peticion = templates.find((t) => t.docType === "derecho-peticion")!;
    expect(templateCitationIds(peticion)).toContain("src-secretariasenado-ley-1755-2015");
  });
});

describe("orientador: toda hoja tiene texto", () => {
  const o = loadOrientador();
  it("cubre todas las hojas, motivos de tutela y fuentes", () => {
    for (const id of LEAF_IDS) {
      const l = o.leaves[id];
      expect(l, id).toBeDefined();
      expect(l.title.trim()).not.toBe("");
      expect(l.explanation.every((p) => p.trim() !== "")).toBe(true);
      expect(unknownCitations(l.sourceIds, known), id).toEqual([]);
    }
    for (const r of TUTELA_REASONS) expect(o.tutelaReasons[r], r).toBeTruthy();
    for (const d of DOC_TYPES) expect(o.routes[d]).toBeDefined();
  });
  it("la hoja JEP cita las fuentes de la JEP y la sentencia C-674 de 2017", () => {
    expect(o.leaves["norma-jep"].sourceIds).toEqual(expect.arrayContaining(["src-jep-actos-legislativos", "src-cc-c-674-2017"]));
  });
});

describe("borradores generados", () => {
  const ctxFor = (t: (typeof templates)[number]) => buildDocumentContext(reg, getTopics(), "pl-477-2026", t);
  it("incluyen fecha, version del texto, fuentes, aviso y marca editorial; no inventan datos personales", () => {
    const t = templates.find((x) => x.docType === "observacion-ponentes")!;
    const ctx = ctxFor(t);
    const opt = ctx.options.find((o) => o.provisionId === "pl-477-2026-art-7-facultades-extraordinarias")!;
    const d = buildDraft({
      template: t, values: { destinatario: "ponentes", preocupacion: "No entiendo {{cite:src-falso}} que entidades cubre." },
      articles: opt.versions.slice(-1), sources: ctx.sources, date: "2026-12-17", projectTitle: ctx.projectTitle,
    });
    expect(d.missingRequired).toEqual([]);
    expect(d.markdown).toContain("17 de diciembre de 2026");
    expect(d.markdown).toContain(DRAFT_NOTICE);
    expect(d.markdown).toContain(EDITORIAL_MARK);
    expect(d.markdown).toContain("Hechos aportados por ti");
    expect(d.markdown).toContain("{{cite:src-falso}}"); // el texto de la persona no se reinterpreta
    expect(d.markdown).toContain(opt.versions.slice(-1)[0]!.versionName);
    expect(d.markdown).toMatch(/\[Tu nombre completo\]/);
    expect(d.citations.length).toBeGreaterThan(1);
    expect(markdownToPrintHtml(d.markdown, "t")).toContain("<h1>");
  });
  it("marca lo obligatorio que falta", () => {
    const t = templates.find((x) => x.docType === "derecho-peticion")!;
    const d = buildDraft({ template: t, values: {}, articles: [], sources: ctxFor(t).sources, date: "2026-12-17", projectTitle: "P" });
    expect(d.missingRequired.length).toBeGreaterThan(0);
    expect(d.markdown).toContain("[PENDIENTE:");
  });
});
