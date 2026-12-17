/**
 * Contrato estable del motor de impacto (docs/07 seccion 6, docs/30).
 * Las reglas son funciones puras: mismas entradas y misma version, mismo resultado.
 */

export type ImpactStatus = "calculable" | "needs_more_data" | "not_applicable" | "pending_source";

/** "texto-oficial": texto nativo del PDF. "texto-ocr": PDF escaneado leido por OCR, pendiente de cotejo manual. */
export type ImpactBasis = "texto-oficial" | "texto-ocr";

export type ScenarioValue = number | string | boolean;
/** Cifras de un escenario (hoy, propuesta o diferencia). Los nombres de clave son estables por regla. */
export type Scenario = Record<string, ScenarioValue>;

export type SlotValue = number | string | boolean;

/** Textos ya redactados (content/outcomes) con las cifras del caso en sus huecos. */
export type ImpactTexts = {
  today?: string;
  proposal?: string;
  difference?: string;
  conclusion: string;
};

export type ImpactResult = {
  ruleId: string;
  topicSlug: string;
  status: ImpactStatus;
  outcomeCode: string;
  today?: Scenario;
  proposal?: Scenario;
  difference?: Scenario;
  /** Pasos del calculo, ya con las cifras del caso (la formula visible). */
  explanation: string[];
  assumptions: string[];
  /** Fuentes de la propuesta (version legislativa) y de la regla vigente. */
  sourceIds: string[];
  todaySourceIds: string[];
  provisionVersionIds: string[];
  basis: ImpactBasis;
  /** Version legislativa con la que se calculo (T-09). */
  versionId: string;
  /** Datos que faltan o son invalidos (ids de campo) cuando status = needs_more_data. */
  missingFields?: string[];
  slots: Record<string, SlotValue>;
  texts: ImpactTexts;
};

/** Lo unico que sale del simulador hacia otras partes del sitio: nunca montos ni datos personales. */
export type SimulatorSummary = {
  ruleIds: string[];
  outcomeCodes: string[];
  topicSlugs: string[];
  provisionVersionIds: string[];
};
