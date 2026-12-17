import { describe, expect, it } from "vitest";
import { Certainty, LegislativeEvent, LegislativeVersion } from "@/content/schema";
import { CERTAINTY_LABELS } from "@/lib/labels";

const baseEvent = {
  id: "e1", projectId: "p1", date: "2000-01-02", corporation: "chamber", eventType: "approved",
  certainty: "official_record", sourceIds: ["s1"],
};
const baseVersion = {
  id: "v1", projectId: "p1", name: "n", stage: "filed", corporation: "chamber", isMajority: true,
  documentSourceId: "s1", verifiedAt: "2000-01-01", certainty: "official_text",
};

describe("D-024: esquema", () => {
  it("Certainty admite official_record con su etiqueta", () => {
    expect(Certainty.safeParse("official_record").success).toBe(true);
    expect(CERTAINTY_LABELS.official_record).toBe("Hecho oficial (no es votación)");
  });

  it("LegislativeVersion admite gazetteRef y notes opcionales", () => {
    expect(LegislativeVersion.safeParse(baseVersion).success).toBe(true);
    const r = LegislativeVersion.safeParse({ ...baseVersion, gazetteRef: "Gaceta 1 de 2000", notes: "n" });
    expect(r.success).toBe(true);
    expect(r.success && r.data.gazetteRef).toBe("Gaceta 1 de 2000");
  });

  it("LegislativeEvent acepta endDate igual o posterior a date", () => {
    expect(LegislativeEvent.safeParse({ ...baseEvent, endDate: "2000-01-02" }).success).toBe(true);
    expect(LegislativeEvent.safeParse({ ...baseEvent, endDate: "2000-01-03" }).success).toBe(true);
    expect(LegislativeEvent.safeParse(baseEvent).success).toBe(true);
  });

  it("LegislativeEvent rechaza endDate anterior a date", () => {
    const r = LegislativeEvent.safeParse({ ...baseEvent, endDate: "2000-01-01" });
    expect(r.success).toBe(false);
    expect(!r.success && r.error.issues[0]?.path).toEqual(["endDate"]);
  });
});
