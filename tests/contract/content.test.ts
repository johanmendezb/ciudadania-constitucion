import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildRegistry, ContentValidationError, emptyRaw, filterForMode, loadAllContent } from "@/content/loader";
import type { RawContent } from "@/content/loader";

describe("contenido real de content/", () => {
  const reg = loadAllContent();

  const REAL = "pl-477-2026";

  it("carga y pasa validacion e integridad referencial", () => {
    expect(reg.projects.length).toBeGreaterThan(0);
    expect(reg.events.length).toBeGreaterThanOrEqual(5);
  });

  it("content/ solo contiene el proyecto real: el proyecto de ejemplo vive en tests/fixtures/ejemplo", () => {
    expect(reg.projects.map((p) => p.id)).toEqual([REAL]);
    for (const e of reg.events) expect(e.projectId).toBe(REAL);
  });

  it("el fixture de ejemplo carga con el mismo cargador y todo queda marcado como ejemplo", () => {
    const ex = loadAllContent(path.join(process.cwd(), "tests", "fixtures", "ejemplo"));
    const isExample = (id: string) => id.startsWith("ejemplo");
    expect(ex.projects.length).toBeGreaterThan(0);
    for (const p of ex.projects) {
      expect(isExample(p.id)).toBe(true);
      expect(p.title).toMatch(/^\[EJEMPLO\]/);
    }
    for (const v of ex.versions) expect(v.certainty).toBe("illustrative_example");
    for (const e of ex.events) expect(e.certainty).toBe("illustrative_example");
    for (const c of ex.claims) expect(c.certainty).toBe("illustrative_example");
    for (const s of ex.sources) expect(s.url).toContain("example.org");
    expect(JSON.stringify(ex).toLowerCase()).not.toContain("ficticio");
  });

  describe("pl-477-2026 (Etapa 1)", () => {
    const project = reg.projects.find((p) => p.id === REAL);
    const versions = reg.versions.filter((v) => v.projectId === REAL);
    const provisionIds = new Set(reg.provisions.filter((p) => p.projectId === REAL).map((p) => p.id));
    const pvs = reg.provisionVersions.filter((pv) => provisionIds.has(pv.provisionId));
    const events = reg.events.filter((e) => e.projectId === REAL);

    it("carga proyecto, al menos 25 fuentes, 5 versiones, disposiciones y eventos", () => {
      expect(project?.editorialStatus).toBe("draft");
      expect(reg.sources.filter((s) => s.id.startsWith("src-")).length).toBeGreaterThanOrEqual(25);
      expect(versions).toHaveLength(5);
      expect(provisionIds.size).toBeGreaterThan(0);
      expect(events.length).toBeGreaterThan(0);
    });

    it("ninguna ProvisionVersion esta verificada o publicada todavia; todo fullText no nulo declara pagina y origen", () => {
      expect(pvs.length).toBeGreaterThan(0);
      for (const pv of pvs) {
        expect(pv.verificationStatus, pv.id).toBe("pending");
        expect(pv.editorialStatus, pv.id).toBe("draft");
        if (pv.fullText !== null) {
          expect(pv.fullText.trim().length, pv.id).toBeGreaterThan(0);
          expect(pv.sourceLocator, `${pv.id}: sourceLocator`).toMatch(/^p\. \d+(-\d+)?$/);
          expect(["native_pdf", "ocr"], `${pv.id}: textOrigin`).toContain(pv.textOrigin);
        } else {
          expect(pv.textOrigin, `${pv.id}: textOrigin sin fullText`).toBeUndefined();
        }
      }
    });

    it("todo fullText proviene de una fuente oficial en PDF", () => {
      const official = new Set(
        reg.sources.filter((s) => s.officiality === "official" && /\.pdf/i.test(s.url)).map((s) => s.id),
      );
      for (const pv of pvs) if (pv.fullText !== null) expect(official.has(pv.sourceId), pv.id).toBe(true);
    });

    it("todo evento es reported_vote, secondary_analysis u official_record y cita fuentes", () => {
      for (const e of events) {
        expect(["reported_vote", "secondary_analysis", "official_record"], e.id).toContain(e.certainty);
        expect(e.sourceIds.length, e.id).toBeGreaterThan(0);
      }
    });

    it("D-024: primer debate con rango 3 a 4 dic., hechos oficiales no votados y Gaceta del radicado", () => {
      const first = events.find((e) => e.id === "pl-477-2026-ev-primer-debate-aprobado");
      expect(first?.date).toBe("2026-12-03");
      expect(first?.endDate).toBe("2026-12-04");
      for (const id of ["pl-477-2026-ev-sesiones-extraordinarias-convocadas", "pl-477-2026-ev-senado-niega-archivo"]) {
        expect(events.find((e) => e.id === id)?.certainty, id).toBe("official_record");
      }
      expect(versions.find((v) => v.id === "pl-477-2026-radicado")?.gazetteRef).toBe("Gaceta 1717 de 2026");
      for (const v of versions) expect(v.notes?.length, v.id).toBeGreaterThan(0);
    });

    it("las fuentes de prensa y secundarias no se marcan como oficiales", () => {
      const byId = new Map(reg.sources.map((s) => [s.id, s]));
      expect(byId.get("src-infobae-plenarias-20261217")?.officiality).toBe("press");
      expect(byId.get("src-lasillavacia-plenarias-20261217")?.officiality).toBe("press");
      expect(byId.get("src-anif-comparador")?.officiality).toBe("secondary");
      expect(byId.get("src-actualicese-ponencia-segundo-debate-20261215")?.officiality).toBe("secondary");
    });
  });

  it("el filtro de produccion no expone contenido que no esta publicado", () => {
    const prod = filterForMode(reg, undefined);
    expect(prod.projects).toHaveLength(0);
    expect(prod.provisionVersions).toHaveLength(0);
    expect(prod.events).toHaveLength(0);
    expect(prod.versions).toHaveLength(0);
    expect(prod.claims).toHaveLength(0);
    expect(prod.sources).toHaveLength(0);
    expect(filterForMode(reg, "preview").projects).toHaveLength(reg.projects.length);
  });
});

// Fixtures en memoria
const fixture = (): RawContent => ({
  ...emptyRaw(),
  sources: [{ id: "s1", title: "t", publisher: "p", sourceType: "bill_text", officiality: "official", url: "https://example.org/x", accessedAt: "2000-01-01" }],
  projects: [{
    id: "p1", slug: "p1", title: "t", numberHouse: "1", billType: "ordinary", introducedAt: "2000-01-01", author: "a",
    summary: "s", sourceIds: ["s1"], researchCutoff: "2000-01-01", editorialStatus: "published",
  }],
  versions: [{
    id: "v1", projectId: "p1", name: "n", stage: "filed", corporation: "chamber", isMajority: true,
    documentSourceId: "s1", verifiedAt: "2000-01-01", certainty: "illustrative_example",
  }],
  provisions: [{
    provision: { id: "a1", projectId: "p1", topicIds: [], label: "l" },
    versions: [{
      id: "pv1", provisionId: "a1", legislativeVersionId: "v1", articleNumber: "1", fullText: "texto",
      sourceId: "s1", verificationStatus: "pending", editorialStatus: "published",
    }],
  }],
  events: [{
    id: "e1", projectId: "p1", provisionId: "a1", date: "2000-01-01", corporation: "chamber", eventType: "filed",
    certainty: "illustrative_example", sourceIds: ["s1"],
  }],
  claims: [{
    id: "c1", text: "t", claimType: "fact", certainty: "illustrative_example", sourceIds: ["s1"],
    lastVerifiedAt: "2000-01-01", reviewer: "Persona", editorialStatus: "published",
  }],
});

function problemsOf(raw: RawContent): string[] {
  try {
    buildRegistry(raw);
  } catch (e) {
    expect(e).toBeInstanceOf(ContentValidationError);
    return (e as ContentValidationError).problems;
  }
  return [];
}

describe("validacion negativa con fixtures", () => {
  it("el fixture base es valido", () => {
    expect(problemsOf(fixture())).toEqual([]);
  });

  it("detecta ids colgantes", () => {
    const raw = fixture();
    (raw.events[0] as { sourceIds: string[] }).sourceIds = ["no-existe"];
    (raw.versions[0] as { projectId: string }).projectId = "tampoco";
    const problems = problemsOf(raw);
    expect(problems.some((p) => p.includes('"no-existe"'))).toBe(true);
    expect(problems.some((p) => p.includes('"tampoco"'))).toBe(true);
  });

  it("rechaza una ProvisionVersion publicada con fullText null", () => {
    const raw = fixture();
    (raw.provisions[0] as { versions: Array<{ fullText: string | null }> }).versions[0]!.fullText = null;
    expect(problemsOf(raw).some((p) => p.includes("fullText"))).toBe(true);
  });

  it("rechaza un Claim publicado sin revisor", () => {
    const raw = fixture();
    delete (raw.claims[0] as { reviewer?: string }).reviewer;
    expect(problemsOf(raw).some((p) => p.includes("revisor"))).toBe(true);
  });

  it("rechaza supersedesEventId inexistente e ids duplicados", () => {
    const raw = fixture();
    (raw.events[0] as { supersedesEventId?: string }).supersedesEventId = "fantasma";
    raw.sources.push(raw.sources[0]);
    const problems = problemsOf(raw);
    expect(problems.some((p) => p.includes("fantasma"))).toBe(true);
    expect(problems.some((p) => p.includes("duplicado"))).toBe(true);
  });

  it("reporta errores de esquema (certeza invalida)", () => {
    const raw = fixture();
    (raw.events[0] as { certainty: string }).certainty = "inventada";
    expect(problemsOf(raw).some((p) => p.includes("LegislativeEvent e1"))).toBe(true);
  });
});
