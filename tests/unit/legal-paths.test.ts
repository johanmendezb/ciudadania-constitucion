import path from "node:path";
import { describe, expect, it } from "vitest";
import { loadAllContent } from "@/content/loader";
import type { LegislativeEvent } from "@/content/schema";
import {
  demandableProvisionVersions, evaluateDocumentGate, evaluateLegalPath, evaluateTutelaGate, isPolicyDisagreement, validateCargo,
} from "@/domain/legal-paths";
import { deriveProjectStatus } from "@/domain/status/derive";

const real = loadAllContent();
const ex = loadAllContent(path.join(process.cwd(), "tests", "fixtures", "ejemplo"));

// Fixture donde la ley esta sancionada y publicada oficialmente, con texto oficial verificado.
function lawInForce() {
  const events: LegislativeEvent[] = [
    ...ex.events,
    { id: "x-sanc", projectId: "ejemplo", date: "2000-06-01", corporation: "na", eventType: "sanctioned", certainty: "official_text", sourceIds: ["ejemplo-fuente-acta"] },
    { id: "x-pub", projectId: "ejemplo", date: "2000-06-02", corporation: "na", eventType: "published", certainty: "official_text", sourceIds: ["ejemplo-fuente-acta"] },
  ];
  const versions = ex.versions.map((v) =>
    v.id === "ejemplo-radicado" ? { ...v, stage: "officially_published" as const, certainty: "official_text" as const } : v,
  );
  const pvs = ex.provisionVersions.map((pv) => (pv.id === "ejemplo-disposicion-a-radicado" ? { ...pv, verificationStatus: "verified" as const } : pv));
  return { events, versions, pvs };
}

describe("T-01: la accion publica esta bloqueada mientras el proyecto no es norma vigente", () => {
  it("el estado derivado real no es vigente y el orientador la bloquea y ofrece participacion", () => {
    const status = deriveProjectStatus("pl-477-2026", real.events);
    expect(status.inForce).toBe(false);
    const r = evaluateLegalPath({ goal: "norma", motive: "contradiccion", exactText: "si" }, status);
    expect(r.leafId).toBe("accion-publica-bloqueada");
    expect(r.blocked).toBe(true);
    expect(r.verdict).toBe("no_adecuada");
    expect(r.routes).toEqual(["observacion-ponentes", "derecho-peticion"]);
    expect(r.routes).not.toContain("accion-publica");
  });

  it("la puerta del documento esta cerrada aunque haya texto", () => {
    const g = evaluateDocumentGate("accion-publica", { inForce: false, demandableCount: 5 });
    expect(g).toMatchObject({ enabled: false, reason: "en-tramite" });
    expect(g.alternatives).toEqual(["observacion-ponentes", "derecho-peticion"]);
  });

  it("ningun texto del proyecto real es demandable hoy", () => {
    expect(demandableProvisionVersions(real.versions, real.provisionVersions)).toHaveLength(0);
  });

  it("se desbloquea con el fixture sancionado y publicado, y solo con texto oficial verificado", () => {
    const { events, versions, pvs } = lawInForce();
    const status = deriveProjectStatus("ejemplo", events);
    expect(status.inForce).toBe(true);
    const dem = demandableProvisionVersions(versions, pvs);
    expect(dem.map((d) => d.id)).toEqual(["ejemplo-disposicion-a-radicado"]);
    expect(evaluateDocumentGate("accion-publica", { inForce: status.inForce, demandableCount: dem.length }).enabled).toBe(true);
    expect(evaluateLegalPath({ goal: "norma", motive: "contradiccion", exactText: "si" }, status).leafId).toBe("accion-publica-posible");
    // Vigente pero sin texto oficial publicado verificado: sigue cerrada.
    const g = evaluateDocumentGate("accion-publica", { inForce: true, demandableCount: 0 });
    expect(g).toMatchObject({ enabled: false, reason: "sin-texto-oficial" });
    expect(demandableProvisionVersions(ex.versions, ex.provisionVersions)).toHaveLength(0);
  });

  it("un texto transcrito por OCR no es demandable", () => {
    const { versions, pvs } = lawInForce();
    const ocr = pvs.map((pv) => ({ ...pv, textOrigin: "ocr" as const }));
    expect(demandableProvisionVersions(versions, ocr)).toHaveLength(0);
  });
});

describe("T-02: sin el texto exacto no hay demanda", () => {
  it("el orientador marca informacion insuficiente", () => {
    const r = evaluateLegalPath({ goal: "norma", motive: "contradiccion", exactText: "no" }, { inForce: true });
    expect(r.leafId).toBe("accion-publica-sin-texto");
    expect(r.verdict).toBe("informacion_insuficiente");
  });
  it("el cargo sin norma acusada no se puede generar", () => {
    const rep = validateCargo({ norma_identificacion: "Ley X", conflicto: "x".repeat(100) });
    expect(rep.hasObject).toBe(false);
    expect(rep.canGenerate).toBe(false);
    expect(rep.issues.map((i) => i.code)).toContain("falta-objeto");
  });
});

describe("T-03: 'no me gusta la reforma' no es un cargo", () => {
  it("el orientador lo dice y redirige", () => {
    const r = evaluateLegalPath({ goal: "norma", motive: "desacuerdo" }, { inForce: true });
    expect(r.leafId).toBe("norma-desacuerdo");
    expect(r.verdict).toBe("no_adecuada");
    expect(r.routes).not.toContain("accion-publica");
  });
  it("el validador detecta desacuerdo politico y no deja generar", () => {
    const v = {
      norma_identificacion: "Ley 1 de 2030, art. 2", norma_texto: "Texto exacto de la disposicion acusada.", norma_publicacion: "Diario Oficial 1",
      norma_constitucional: "Constitucion", regla_contraste: "x".repeat(50), evidencia: "x".repeat(30), competencia: "ley", peticion: "total",
      conflicto: "No me gusta la reforma, me parece injusta y costosa para todos los trabajadores del pais en general.",
      cosa_juzgada: "revisado", chk_claridad: "si", chk_certeza: "si", chk_especificidad: "si", chk_pertinencia: "si", chk_suficiencia: "si",
    };
    expect(isPolicyDisagreement(v.conflicto, v.norma_constitucional)).toBe(true);
    const rep = validateCargo(v);
    expect(rep.issues.map((i) => i.code)).toContain("desacuerdo-politico");
    expect(rep.canGenerate).toBe(false);
    expect(validateCargo({ ...v, norma_constitucional: "Constitucion, articulo 13" , conflicto: "El articulo 2 trata distinto a personas iguales sin un criterio razonable, contra el articulo 13 de la Constitucion."}).canGenerate).toBe(true);
  });
});

describe("T-04: tutela solo para hechos concretos", () => {
  const ok = {
    scope: "situacion-concreta", facts: "El 3 de marzo la entidad me nego el servicio sin explicacion y desde entonces no puedo acceder.",
    right: "salud", responsible: "La entidad X", timing: "actual", otherMeans: "no-hay", immediacy: "reciente", request: "Que se ordene prestar el servicio",
  } as const;
  it("una situacion completa pasa la puerta sin prometer procedencia", () => {
    const g = evaluateTutelaGate(ok);
    expect(g).toEqual({ verdict: "posible_ruta", blocked: false, reasons: [] });
    expect(evaluateDocumentGate("tutela", { inForce: false, demandableCount: 0, tutela: ok }).enabled).toBe(true);
  });
  it("contra una ley en abstracto se bloquea y redirige", () => {
    const g = evaluateTutelaGate({ ...ok, scope: "ley-en-general" });
    expect(g).toMatchObject({ verdict: "no_adecuada", blocked: true, reasons: ["abstracta"] });
    expect(evaluateDocumentGate("tutela", { inForce: false, demandableCount: 0, tutela: { ...ok, scope: "ley-en-general" } }).enabled).toBe(false);
    const r = evaluateLegalPath({ goal: "tutela", concrete: "general" }, { inForce: false });
    expect(r).toMatchObject({ leafId: "tutela-abstracta", blocked: true, verdict: "no_adecuada" });
  });
  it("sin datos suficientes o con dano consumado, no", () => {
    expect(evaluateTutelaGate({}).verdict).toBe("informacion_insuficiente");
    expect(evaluateTutelaGate({ ...ok, timing: "ya-termino" })).toMatchObject({ verdict: "no_adecuada", reasons: ["dano-consumado"] });
    expect(evaluateTutelaGate({ ...ok, otherMeans: "hay-sin-usar" }).reasons).toContain("subsidiariedad-sin-usar");
    expect(evaluateTutelaGate({ ...ok, immediacy: "antigua-sin-razon" }).reasons).toContain("inmediatez-sin-razon");
  });
  it("la situacion concreta en el orientador lleva a la tutela como posible ruta", () => {
    expect(evaluateLegalPath({ goal: "tutela", concrete: "concreta" }, { inForce: false })).toMatchObject({ leafId: "tutela-posible", verdict: "posible_ruta", routes: ["tutela"] });
  });
});

describe("T-05: JEP", () => {
  it("el orientador corrige la confusion con una hoja propia", () => {
    const r = evaluateLegalPath({ goal: "norma", motive: "jep" }, { inForce: false });
    expect(r.leafId).toBe("norma-jep");
    expect(r.verdict).toBe("no_adecuada");
  });
});

describe("otros", () => {
  it("sin respuesta no hay veredicto", () => {
    expect(evaluateLegalPath({}, { inForce: false }).verdict).toBe("informacion_insuficiente");
  });
  it("mientras el proyecto esta en tramite se ofrecen observaciones; vigente, no", () => {
    expect(evaluateDocumentGate("observacion-ponentes", { inForce: false, demandableCount: 0 }).enabled).toBe(true);
    expect(evaluateDocumentGate("observacion-ponentes", { inForce: true, demandableCount: 0 }).enabled).toBe(false);
    expect(evaluateDocumentGate("derecho-peticion", { inForce: false, demandableCount: 0 }).enabled).toBe(true);
  });
});
