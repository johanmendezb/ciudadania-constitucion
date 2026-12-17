import { describe, expect, it } from "vitest";
import { SMLMV_2026, UVT_2026, amountToCop, formatCop, formatQuantity, smlmvToCop, uvtToCop } from "@/lib/units";

describe("lib/units (equivalencias en pesos de 2026)", () => {
  it("usa los valores oficiales de 2026", () => {
    expect(SMLMV_2026).toBe(1750905);
    expect(UVT_2026).toBe(52374);
  });

  it("convierte SMLMV y UVT a pesos", () => {
    expect(smlmvToCop(1)).toBe(1750905);
    expect(smlmvToCop(1.5)).toBe(2626358);
    expect(smlmvToCop(0)).toBe(0);
    expect(uvtToCop(1090)).toBe(57087660);
    expect(uvtToCop(720)).toBe(37709280);
    expect(uvtToCop(40000)).toBe(2094960000);
    expect(amountToCop(1.5, "SMLMV")).toBe(2626358);
    expect(amountToCop(25.2, "UVT")).toBe(1319825);
  });

  it("redondea al peso (mitades hacia arriba)", () => {
    expect(smlmvToCop(0.5)).toBe(875453);
    expect(smlmvToCop(0.27)).toBe(472744);
    expect(uvtToCop(0.5)).toBe(26187);
  });

  it("da formato es-CO sin decimales", () => {
    expect(formatCop(2626358)).toBe("$2.626.358");
    expect(formatCop(999)).toBe("$999");
    expect(formatCop(1000)).toBe("$1.000");
    expect(formatCop(0)).toBe("$0");
    expect(formatCop(1750904.6)).toBe("$1.750.905");
    expect(formatCop(-1234)).toBe("-$1.234");
  });

  it("da formato a las cantidades con coma decimal", () => {
    expect(formatQuantity(1.5)).toBe("1,5");
    expect(formatQuantity(40000)).toBe("40.000");
    expect(formatQuantity(0.06)).toBe("0,06");
    expect(formatQuantity(25.2)).toBe("25,2");
    expect(formatQuantity(0.416)).toBe("0,416");
  });
});
