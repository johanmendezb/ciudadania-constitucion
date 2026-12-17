import { describe, expect, it } from "vitest";
import { emptyRaw, buildRegistry } from "@/content/loader";
import { lastReviewDate, visibleChangelog } from "@/lib/review";

describe("revision y correcciones", () => {
  it("sin eventos ni correcciones no hay ultima fecha", () => {
    expect(lastReviewDate(buildRegistry(emptyRaw()))).toBeUndefined();
  });

  it("la ultima fecha sale de la correccion mas reciente y se ocultan las que apuntan a contenido no visible", () => {
    const raw = emptyRaw();
    raw.changelog = [
      { id: "a", date: "2026-01-02", summary: "x", affectedIds: [] },
      { id: "b", date: "2026-12-17", summary: "y", affectedIds: ["no-visible"] },
    ];
    const reg = buildRegistry(raw);
    expect(visibleChangelog(reg).map((c) => c.id)).toEqual(["a"]);
    expect(lastReviewDate(reg)).toBe("2026-01-02");
  });
});
