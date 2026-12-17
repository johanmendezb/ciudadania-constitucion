import { describe, expect, it } from "vitest";
import { diffVersionTexts } from "@/ui/diff-words";

describe("F-03: diffVersionTexts (diferencia por palabras)", () => {
  it("textos iguales: sin agregados ni eliminados", () => {
    const r = diffVersionTexts("cero coma cinco (0,5) puntos", "cero coma cinco (0,5) puntos");
    expect(r.identical).toBe(true);
    expect(r.addedWords).toBe(0);
    expect(r.removedWords).toBe(0);
    expect(r.parts.every((p) => p.kind === "same")).toBe(true);
  });

  it("marca la palabra cambiada como eliminada y agregada, y cuenta palabras", () => {
    const r = diffVersionTexts("hasta dos (2) SMLMV", "hasta tres (3) SMLMV");
    expect(r.identical).toBe(false);
    const removed = r.parts.filter((p) => p.kind === "removed").map((p) => p.text.trim()).join(" ");
    const added = r.parts.filter((p) => p.kind === "added").map((p) => p.text.trim()).join(" ");
    expect(removed).toContain("dos");
    expect(added).toContain("tres");
    expect(r.removedWords).toBeGreaterThanOrEqual(1);
    expect(r.addedWords).toBeGreaterThanOrEqual(1);
  });

  it("reconstruye cada texto sin mezclarlos: same+removed = base; same+added = comparado", () => {
    const a = "Los gastos de administracion seran maximo del cinco por ciento (5%)";
    const b = "Los gastos de administracion de las Cajas seran maximo del cuatro por ciento (4%)";
    const r = diffVersionTexts(a, b);
    const base = r.parts.filter((p) => p.kind !== "added").map((p) => p.text).join("");
    const cmp = r.parts.filter((p) => p.kind !== "removed").map((p) => p.text).join("");
    expect(base).toBe(a);
    expect(cmp).toBe(b);
  });

  it("texto base vacio: todo es agregado", () => {
    const r = diffVersionTexts("", "dos palabras");
    expect(r.addedWords).toBe(2);
    expect(r.removedWords).toBe(0);
  });
});
