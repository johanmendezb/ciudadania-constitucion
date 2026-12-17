import { SMLMV_2026, UVT_2026 } from "@/lib/units";

/** Redondea a 6 decimales para que 1,8 + 1,5 se compare bien contra 3,3 (T-07: operadores de limite). */
export function r6(n: number): number {
  return Math.round((n + Number.EPSILON) * 1e6) / 1e6;
}

export const copToSmlmv = (cop: number): number => cop / SMLMV_2026;
export const copToUvt = (cop: number): number => cop / UVT_2026;

/**
 * Lee un numero escrito por una persona en es-CO: "1.750.905", "1,5", "4500", "1.5".
 * Devuelve null si no es un numero valido o es negativo.
 */
export function parseAmount(raw: string): number | null {
  const s = raw.trim().replace(/[\s$]/g, "");
  if (s === "") return null;
  let normalized: string;
  if (s.includes(",") && s.includes(".")) {
    normalized = s.replace(/\./g, "").replace(",", ".");
  } else if (s.includes(",")) {
    normalized = s.replace(",", ".");
  } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
    normalized = s.replace(/\./g, "");
  } else {
    normalized = s;
  }
  if (!/^\d+(\.\d+)?$/.test(normalized)) return null;
  const n = Number(normalized);
  return Number.isFinite(n) ? n : null;
}
