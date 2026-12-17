import { describe, expect, it } from "vitest";
import type { LegislativeEvent } from "@/content/schema";
import { deriveProjectStatus, deriveProvisionStatus, formatStatusLabel } from "@/domain/status/derive";

let n = 0;
function ev(p: Partial<LegislativeEvent> & Pick<LegislativeEvent, "corporation" | "eventType" | "date">): LegislativeEvent {
  n += 1;
  return { id: `e${n}`, projectId: "p", provisionId: "a", certainty: "illustrative_example", sourceIds: ["s"], ...p };
}

describe("deriveProvisionStatus", () => {
  it("sin eventos: todo pendiente y no vigente", () => {
    const s = deriveProvisionStatus("a", []);
    expect(s.chamber).toBeNull();
    expect(s.pending).toEqual([
      "first_debate", "chamber_plenary", "senate_plenary", "conciliation", "sanction", "official_publication",
    ]);
    expect(s.inForce).toBe(false);
  });

  it("separa camara y senado y devuelve el ultimo evento con sus datos", () => {
    const s = deriveProvisionStatus("a", [
      ev({ id: "x1", corporation: "chamber", eventType: "approved", date: "2000-03-01", certainty: "reported_vote", sourceIds: ["s1"] }),
      ev({ id: "x2", corporation: "senate", eventType: "rejected", date: "2000-04-01" }),
    ]);
    expect(s.chamber).toMatchObject({ eventId: "x1", date: "2000-03-01", eventType: "approved", certainty: "reported_vote", sourceIds: ["s1"] });
    expect(s.senate?.eventType).toBe("rejected");
    expect(s.pending).toContain("senate_plenary");
    expect(s.pending).not.toContain("chamber_plenary");
  });

  it("un evento sustituido sale del estado pero se conserva en el historial", () => {
    const s = deriveProvisionStatus("a", [
      ev({ id: "orig", corporation: "chamber", eventType: "approved", date: "2000-03-01" }),
      ev({ id: "fix", corporation: "chamber", eventType: "rejected", date: "2000-03-02", supersedesEventId: "orig" }),
    ]);
    expect(s.chamber?.eventId).toBe("fix");
    expect(s.pending).toContain("chamber_plenary");
    expect(s.history.find((h) => h.id === "orig")?.superseded).toBe(true);
    expect(s.history).toHaveLength(2);
  });

  it("si el evento que corrige es sustituido, el original no vuelve por fecha", () => {
    const s = deriveProvisionStatus("a", [
      ev({ id: "orig", corporation: "chamber", eventType: "approved", date: "2000-03-05" }),
      ev({ id: "fix", corporation: "chamber", eventType: "approved", date: "2000-03-02", supersedesEventId: "orig" }),
    ]);
    expect(s.chamber?.eventId).toBe("fix");
  });

  it("inForce exige sancion y publicacion con certeza oficial", () => {
    const base = [
      ev({ corporation: "na", eventType: "sanctioned", date: "2001-01-01", certainty: "official_text" }),
      ev({ corporation: "na", eventType: "published", date: "2001-01-02", certainty: "official_text" }),
    ];
    expect(deriveProvisionStatus("a", base).inForce).toBe(true);
    expect(deriveProvisionStatus("a", base.slice(0, 1)).inForce).toBe(false);
    const reported = base.map((e) => ({ ...e, certainty: "reported_vote" as const }));
    expect(deriveProvisionStatus("a", reported).inForce).toBe(false);
    const example = base.map((e) => ({ ...e, certainty: "illustrative_example" as const }));
    expect(deriveProvisionStatus("a", example).inForce).toBe(false);
  });

  it("una sancion sustituida no cuenta para la vigencia", () => {
    const s = deriveProvisionStatus("a", [
      ev({ id: "s1", corporation: "na", eventType: "sanctioned", date: "2001-01-01", certainty: "official_text" }),
      ev({ corporation: "na", eventType: "published", date: "2001-01-02", certainty: "official_text" }),
      ev({ corporation: "na", eventType: "session_convened", date: "2001-01-03", supersedesEventId: "s1" }),
    ]);
    expect(s.inForce).toBe(false);
    expect(s.pending).toContain("sanction");
  });

  it("ignora eventos de otras disposiciones y usa los de proyecto solo para sancion y publicacion", () => {
    const s = deriveProvisionStatus("a", [
      ev({ provisionId: "b", corporation: "chamber", eventType: "approved", date: "2000-01-01" }),
      ev({ provisionId: undefined, corporation: "chamber", eventType: "approved", date: "2000-01-02" }),
      ev({ provisionId: undefined, corporation: "na", eventType: "sanctioned", date: "2000-01-03" }),
    ]);
    expect(s.chamber).toBeNull();
    expect(s.pending).not.toContain("sanction");
  });

  it("'both' aplica a camara y senado", () => {
    const s = deriveProvisionStatus("a", [ev({ corporation: "both", eventType: "approved", date: "2000-01-01" })]);
    expect(s.chamber).not.toBeNull();
    expect(s.senate).not.toBeNull();
  });
});

describe("deriveProjectStatus", () => {
  it("usa solo eventos sin disposicion", () => {
    const s = deriveProjectStatus("p", [
      ev({ provisionId: undefined, corporation: "chamber", eventType: "filed", date: "2000-01-01" }),
      ev({ provisionId: "a", corporation: "senate", eventType: "approved", date: "2000-01-02" }),
    ]);
    expect(s.chamber?.eventType).toBe("filed");
    expect(s.senate).toBeNull();
  });
});

describe("formatStatusLabel", () => {
  it("nombra quien, fecha y lo pendiente; nunca un 'Aprobado' suelto", () => {
    const label = formatStatusLabel(
      deriveProvisionStatus("a", [ev({ corporation: "chamber", eventType: "approved", date: "2000-03-01" })]),
    );
    expect(label).toContain("Aprobado por la Cámara de Representantes el 1 de marzo de 2000");
    expect(label).toContain("Pendiente:");
    expect(label).toContain("plenaria del Senado");
    expect(label).toContain("No es norma vigente.");
    expect(label).not.toMatch(/Aprobado(?! por)/);
  });

  it("sin eventos sigue diciendo quien y que falta", () => {
    const label = formatStatusLabel(deriveProvisionStatus("a", []));
    expect(label).toContain("Cámara: sin eventos registrados");
    expect(label).toContain("Pendiente:");
    expect(label).not.toMatch(/Aprobado/);
  });
});

describe("official_record (D-024)", () => {
  it("un hecho oficial que no es votacion no cuenta para la vigencia", () => {
    const s = deriveProvisionStatus("a", [
      ev({ id: "s1", provisionId: undefined, corporation: "na", eventType: "sanctioned", date: "2000-05-01", certainty: "official_record" }),
      ev({ id: "p1", provisionId: undefined, corporation: "na", eventType: "published", date: "2000-05-02", certainty: "official_record" }),
    ]);
    expect(s.inForce).toBe(false);
  });

  it("sancion oficial con publicacion solo como official_record sigue sin ser vigente", () => {
    const s = deriveProvisionStatus("a", [
      ev({ id: "s1", provisionId: undefined, corporation: "na", eventType: "sanctioned", date: "2000-05-01", certainty: "official_text" }),
      ev({ id: "p1", provisionId: undefined, corporation: "na", eventType: "published", date: "2000-05-02", certainty: "official_record" }),
    ]);
    expect(s.inForce).toBe(false);
  });

  it("un evento official_record aparece en el estado por camara con su etiqueta", () => {
    const s = deriveProvisionStatus("a", [
      ev({ id: "r1", corporation: "senate", eventType: "archive_ponencia_denied", date: "2000-06-01", certainty: "official_record" }),
    ]);
    expect(s.senate?.certainty).toBe("official_record");
    expect(formatStatusLabel(s)).toContain("Hecho oficial (no es votación)");
  });
});

describe("deriveProvisionStatus: herencia del primer debate (ampliacion de D-023)", () => {
  const project = ev({ id: "pj1", provisionId: undefined, corporation: "joint_committees", eventType: "approved", date: "2000-12-03", certainty: "reported_vote" });
  const plenary = ev({ id: "pj2", provisionId: undefined, corporation: "chamber", eventType: "approved", date: "2000-12-16", certainty: "official_record" });

  it("hereda la aprobacion de comisiones si esta en el texto de primer debate, con certeza de origen y marca", () => {
    const s = deriveProvisionStatus("a", [project], { inFirstDebateText: true });
    expect(s.joint_committees).toMatchObject({ eventId: "pj1", certainty: "reported_vote", inheritedFromProject: true });
    expect(s.pending).not.toContain("first_debate");
    expect(formatStatusLabel(s)).toContain("(aplica a todo el texto aprobado en primer debate)");
  });

  it("NO hereda si la disposicion no esta en el texto aprobado en primer debate", () => {
    const s = deriveProvisionStatus("a", [project], { inFirstDebateText: false });
    expect(s.joint_committees).toBeNull();
    expect(s.pending).toContain("first_debate");
    expect(deriveProvisionStatus("a", [project]).joint_committees).toBeNull();
  });

  it("los eventos de plenaria del proyecto no se propagan", () => {
    const s = deriveProvisionStatus("a", [plenary], { inFirstDebateText: true });
    expect(s.chamber).toBeNull();
    expect(s.pending).toContain("chamber_plenary");
  });

  it("el evento propio de comisiones manda sobre el del proyecto", () => {
    const own = ev({ id: "own", corporation: "joint_committees", eventType: "approved", date: "2000-12-03", certainty: "official_record" });
    const s = deriveProvisionStatus("a", [project, own], { inFirstDebateText: true });
    expect(s.joint_committees).toMatchObject({ eventId: "own" });
    expect(s.joint_committees?.inheritedFromProject).toBeUndefined();
  });
});
