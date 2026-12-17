/** Versiones legislativas con reglas cargadas (content/versions/pl-477-2026). */
export const VERSION_RADICADO = "pl-477-2026-radicado";
export const VERSION_APROBADO_PRIMER_DEBATE = "pl-477-2026-aprobado-primer-debate";
/** Ponencia de segundo debate (P2): version por defecto del simulador. */
export const VERSION_PONENCIA_SEGUNDO_DEBATE = "pl-477-2026-ponencia-segundo-debate";
export const DEFAULT_VERSION_ID = VERSION_PONENCIA_SEGUNDO_DEBATE;

export type VersionKey = "rad" | "apr" | "seg";

export const VERSION_KEYS: Record<string, VersionKey> = {
  [VERSION_RADICADO]: "rad",
  [VERSION_APROBADO_PRIMER_DEBATE]: "apr",
  [VERSION_PONENCIA_SEGUNDO_DEBATE]: "seg",
};

/** Orden para mostrar: la mas reciente primero (la predeterminada). */
export const SIMULATOR_VERSION_IDS = [
  VERSION_PONENCIA_SEGUNDO_DEBATE,
  VERSION_APROBADO_PRIMER_DEBATE,
  VERSION_RADICADO,
] as const;

export function versionKeyOf(versionId: string): VersionKey | undefined {
  return VERSION_KEYS[versionId];
}

/** Nombre corto para los textos del simulador (el sitio muestra ademas el nombre completo del registro). */
export const VERSION_NAMES: Record<string, string> = {
  [VERSION_RADICADO]: "el texto radicado",
  [VERSION_APROBADO_PRIMER_DEBATE]: "el texto de primer debate en comisiones",
  [VERSION_PONENCIA_SEGUNDO_DEBATE]: "la ponencia de segundo debate",
};
