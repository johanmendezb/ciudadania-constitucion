import { z } from "zod";
import { r6 } from "../numbers";
import {
  VERSION_APROBADO_PRIMER_DEBATE as APR,
  VERSION_PONENCIA_SEGUNDO_DEBATE as SEG,
  VERSION_RADICADO as RAD,
  DEFAULT_VERSION_ID,
} from "../versions";
import { amount, invalidData, makeResult, needsData, readInput, unsupportedVersion, type Rule, type RuleMeta } from "./common";
import type { FieldId } from "../fields";

const DIAN = "src-dian-normograma-estatuto-tributario-vigente";

export const meta: RuleMeta = {
  ruleId: "sobretasa-renta",
  topicSlug: "sobretasa-de-renta",
  title: "Sobretasa del impuesto de renta de las empresas",
  question: "¿Mi empresa pagaría una sobretasa de renta?",
  intents: ["empresa"],
  profiles: ["empleador-sociedad"],
  fieldIds: ["rentaLiquidaEmpresa", "sectorFinanciero", "actividadEspecial", "anioGravable"],
  provisionIds: ["pl-477-2026-sobretasa-et-240"],
  todaySourceIds: [DIAN],
  versions: {
    [RAD]: { sourceIds: ["src-camara-radicado-pdf"], provisionVersionIds: ["pl-477-2026-sobretasa-et-240-rad"], basis: "texto-oficial" },
    [APR]: { sourceIds: ["src-camara-texto-aprobado-primer-debate-pdf"], provisionVersionIds: ["pl-477-2026-sobretasa-et-240-apr"], basis: "texto-ocr" },
    [SEG]: { sourceIds: ["src-camara-ponencia-segundo-debate-pdf"], provisionVersionIds: ["pl-477-2026-sobretasa-et-240-seg"], basis: "texto-ocr" },
  },
  outcomeCodes: [
    "sin_sobretasa",
    "sobretasa_nueva",
    "financiera_se_mantiene",
    "financiera_se_extiende",
    "financiera_zona_gris",
    "actividad_especial",
  ],
};

/** ET art. 240 (Ley 2277 de 2022, art. 10): tarifa general 35%; financieras con renta gravable de 120.000 UVT o mas: +5 puntos en 2023 a 2027. */
const HOY = { tarifa: 35, puntosFinanciera: 5, umbralFinanciera: 120000, ultimoAnioFinanciera: 2027 };
/** Propuesta P2 y texto de primer debate: par. 2 (financieras, 2027 a 2030, 120.000 UVT) y par. 8 (otras, 2027 a 2030, 38.000 UVT de renta liquida gravable). */
const PROP = { tarifa: 35, puntos: 5, umbralFinanciera: 120000, umbralGeneral: 38000 };
/** Radicado: tarifa general 33% en 2027 y 31% desde 2028; financieras +5 puntos (38% y 36%) con 120.000 UVT o mas; sin sobretasa general. */
const RAD_ = { tarifa2027: 33, tarifa2028: 31, puntos: 5, umbralFinanciera: 120000 };

const schema = z.object({
  rentaLiquidaEmpresa: amount(),
  sectorFinanciero: z.boolean().optional(),
  actividadEspecial: z.boolean().optional(),
  anioGravable: z.number().int().min(2027).max(2030).optional(),
});

const ASSUMPTIONS = [
  "Se supone una sociedad nacional sujeta a la tarifa general del artículo 240. No se calculan zonas francas, regímenes especiales ni la tasa mínima de tributación (parágrafo 6).",
  "El impuesto adicional es una lectura literal: los puntos se aplican a toda la renta líquida gravable, no solo a lo que pase del umbral. Falta revisión de una persona experta en impuestos.",
  "La sobretasa financiera de hoy aparece hasta el año gravable 2027; para 2028 en adelante se supone que no hay sobretasa vigente.",
  "La cifra de la propuesta viene de un texto leído por OCR (reconocimiento óptico), pendiente de cotejo manual.",
];

export function evaluate(input: unknown, versionId: string = DEFAULT_VERSION_ID) {
  if (!meta.versions[versionId]) return unsupportedVersion(meta, versionId);
  const r = readInput(schema, input);
  if (!r.ok) return invalidData(meta, versionId, r.fields);
  const { rentaLiquidaEmpresa, sectorFinanciero, actividadEspecial, anioGravable } = r.data;
  const missing: FieldId[] = [];
  if (rentaLiquidaEmpresa === undefined) missing.push("rentaLiquidaEmpresa");
  if (sectorFinanciero === undefined) missing.push("sectorFinanciero");
  if (anioGravable === undefined) missing.push("anioGravable");
  if (missing.length > 0) return needsData(meta, versionId, missing);
  const rlg = r6(rentaLiquidaEmpresa as number);
  const fin = sectorFinanciero as boolean;
  const anio = anioGravable as number;

  const baseSlots = { rlg, anio: String(anio), financiera: fin };
  if (actividadEspecial) {
    return makeResult(meta, versionId, { status: "pending_source", outcomeCode: "actividad_especial", slots: baseSlots, assumptions: ASSUMPTIONS });
  }

  // Hoy
  const hoyConSobretasa = fin && rlg >= HOY.umbralFinanciera && anio <= HOY.ultimoAnioFinanciera;
  const puntosHoy = hoyConSobretasa ? HOY.puntosFinanciera : 0;
  const tarifaHoy = HOY.tarifa + puntosHoy;
  const sobretasaHoyUvt = r6((rlg * puntosHoy) / 100);

  // Propuesta
  let tarifaBase: number = PROP.tarifa;
  let puntosProp = 0;
  let umbral: number = PROP.umbralGeneral;
  let zonaGris = false;
  if (versionId === RAD) {
    tarifaBase = anio === 2027 ? RAD_.tarifa2027 : RAD_.tarifa2028;
    umbral = RAD_.umbralFinanciera;
    puntosProp = fin && rlg >= RAD_.umbralFinanciera ? RAD_.puntos : 0;
  } else if (fin) {
    umbral = PROP.umbralFinanciera;
    if (rlg >= PROP.umbralFinanciera) puntosProp = PROP.puntos;
    // El par. 8 no se aplica a quienes estan sujetos a las sobretasas de los par. 2 y 3; el texto no aclara el caso de una financiera bajo 120.000 UVT.
    else if (rlg >= PROP.umbralGeneral) zonaGris = true;
  } else if (rlg >= PROP.umbralGeneral) {
    puntosProp = PROP.puntos;
  }
  const tarifaProp = tarifaBase + puntosProp;
  const sobretasaPropUvt = r6((rlg * puntosProp) / 100);
  const slots = {
    ...baseSlots, umbral, umbralGeneral: PROP.umbralGeneral, umbralFinanciera: PROP.umbralFinanciera,
    tarifaHoy, tarifaProp, puntosHoy, puntosProp, sobretasaHoyUvt, sobretasaPropUvt,
    diferenciaUvt: r6(sobretasaPropUvt - sobretasaHoyUvt), diferenciaTarifa: r6(tarifaProp - tarifaHoy),
  };

  if (zonaGris) {
    return makeResult(meta, versionId, {
      status: "pending_source", outcomeCode: "financiera_zona_gris", slots,
      today: { tarifaPct: tarifaHoy, sobretasaPuntos: puntosHoy }, assumptions: ASSUMPTIONS,
    });
  }

  let outcomeCode: string;
  if (fin && (hoyConSobretasa || puntosProp > 0)) outcomeCode = hoyConSobretasa && puntosProp > 0 ? "financiera_se_mantiene" : "financiera_se_extiende";
  else if (!fin && puntosProp > 0) outcomeCode = "sobretasa_nueva";
  else outcomeCode = "sin_sobretasa";
  // Financiera que paga hoy y ya no pagaria (no ocurre con los textos cargados) cae en sin_sobretasa solo si ninguno tiene puntos.
  if (outcomeCode === "financiera_se_extiende" && hoyConSobretasa && puntosProp === 0) outcomeCode = "sin_sobretasa";

  return makeResult(meta, versionId, {
    status: "calculable",
    outcomeCode,
    slots,
    today: { tarifaPct: tarifaHoy, sobretasaPuntos: puntosHoy, sobretasaUvt: sobretasaHoyUvt },
    proposal: { tarifaPct: tarifaProp, sobretasaPuntos: puntosProp, sobretasaUvt: sobretasaPropUvt },
    difference: { tarifaPuntos: slots.diferenciaTarifa, sobretasaUvt: slots.diferenciaUvt },
    assumptions: ASSUMPTIONS,
  });
}

export const rule: Rule = { meta, evaluate };
