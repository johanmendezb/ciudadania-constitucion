/**
 * Equivalencias en pesos de las unidades que usa el sitio (SMLMV y UVT).
 * Los pesos nunca se escriben en el contenido: se calculan aqui, de forma determinista (D-032).
 */

/**
 * Salario minimo legal mensual vigente de 2026: $1.750.905.
 * Fuente: Decreto 1469 de 2025, art. 1 (src-normograma-decreto-1469-2025-smlmv); el Decreto 159 de 2026, art. 1,
 * lo fijo transitoriamente en la misma suma (src-normograma-decreto-159-2026-smlmv).
 * Ver research/2026-12-17-reglas-vigentes.md, seccion 7.
 */
export const SMLMV_2026 = 1750905;

/**
 * Valor de la UVT de 2026: $52.374.
 * Fuente: Resolucion DIAN 000238 de 2025, art. 1 (src-dian-resolucion-238-2025-uvt-2026).
 * Ver research/2026-12-17-reglas-vigentes.md, seccion 7.
 */
export const UVT_2026 = 52374;

export type AmountUnit = "SMLMV" | "UVT";

/** Pesos (redondeados al peso) de una cantidad de salarios minimos de 2026. */
export function smlmvToCop(smlmv: number): number {
  return Math.round(smlmv * SMLMV_2026);
}

/** Pesos (redondeados al peso) de una cantidad de UVT de 2026. */
export function uvtToCop(uvt: number): number {
  return Math.round(uvt * UVT_2026);
}

export function amountToCop(value: number, unit: AmountUnit): number {
  return unit === "SMLMV" ? smlmvToCop(value) : uvtToCop(value);
}

function group(digits: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/** 2626358 -> "$2.626.358" (es-CO: punto de miles, sin decimales). */
export function formatCop(cop: number): string {
  const n = Math.round(cop);
  return `${n < 0 ? "-" : ""}$${group(String(Math.abs(n)))}`;
}

/** 1.5 -> "1,5"; 40000 -> "40.000" (es-CO, hasta 3 decimales). */
export function formatQuantity(value: number): string {
  const [int = "0", dec] = String(Number(value.toFixed(3))).split(".");
  return `${group(int)}${dec ? `,${dec}` : ""}`;
}
