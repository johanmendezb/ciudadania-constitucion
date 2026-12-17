import { z } from "zod";
import { r6 } from "../numbers";
import { VERSION_APROBADO_PRIMER_DEBATE as APR, VERSION_PONENCIA_SEGUNDO_DEBATE as SEG, DEFAULT_VERSION_ID } from "../versions";
import { amount, invalidData, makeResult, needsData, readInput, unsupportedVersion, type Rule, type RuleMeta } from "./common";

const DIAN = "src-dian-normograma-estatuto-tributario-vigente";

export const meta: RuleMeta = {
  ruleId: "renta-declarar",
  topicSlug: "renta-personas-naturales",
  title: "Quién tiene que declarar renta",
  question: "¿Tendría que declarar renta?",
  intents: ["renta"],
  profiles: [],
  fieldIds: ["ingresosBrutos", "rentaLiquida", "patrimonio", "responsableIva"],
  provisionIds: ["pl-477-2026-renta-et-592-declarantes"],
  todaySourceIds: [DIAN],
  versions: {
    [APR]: { sourceIds: ["src-camara-texto-aprobado-primer-debate-pdf"], provisionVersionIds: ["pl-477-2026-renta-et-592-declarantes-apr"], basis: "texto-ocr" },
    [SEG]: { sourceIds: ["src-camara-ponencia-segundo-debate-pdf"], provisionVersionIds: ["pl-477-2026-renta-et-592-declarantes-seg"], basis: "texto-ocr" },
  },
  outcomeCodes: [
    "no_obligado_hoy_no_obligado_propuesta",
    "no_obligado_hoy_posible_obligado_propuesta",
    "posible_obligado_hoy_posible_obligado_propuesta",
    "posible_obligado_hoy_no_obligado_propuesta",
    "falta_renta_liquida_hoy_no_obligado",
    "falta_renta_liquida_hoy_posible_obligado",
  ],
};

/** ET art. 592 num. 1 (hoy): ingresos brutos inferiores a 1.400 UVT y patrimonio bruto que no exceda 4.500 UVT. */
const HOY = { ingresos: 1400, patrimonio: 4500 };
/** Propuesta (art. 65 de P2; art. 66 del texto de primer debate): ingresos inferiores a 1.040, renta liquida gravable hasta 720, patrimonio hasta 4.500. */
const PROP = { ingresos: 1040, renta: 720, patrimonio: 4500 };

const schema = z.object({
  ingresosBrutos: amount(),
  rentaLiquida: amount(),
  patrimonio: amount(),
  responsableIva: z.boolean().optional(),
});

const ASSUMPTIONS = [
  "Solo se revisa el numeral 1 del artículo 592 del Estatuto Tributario. Otros numerales y el artículo 593 (por ejemplo, para asalariados) pueden darte otra salida; no los calculamos.",
  "Se supone que eres persona natural residente en Colombia y que tus ingresos, tu renta líquida gravable y tu patrimonio son los del mismo año gravable.",
  "La cifra de la propuesta viene de un texto leído por OCR (reconocimiento óptico), pendiente de cotejo manual.",
];

export function evaluate(input: unknown, versionId: string = DEFAULT_VERSION_ID) {
  if (!meta.versions[versionId]) return unsupportedVersion(meta, versionId);
  const r = readInput(schema, input);
  if (!r.ok) return invalidData(meta, versionId, r.fields);
  const { ingresosBrutos, rentaLiquida, patrimonio, responsableIva } = r.data;
  const missing = (
    [
      ["ingresosBrutos", ingresosBrutos],
      ["patrimonio", patrimonio],
      ["responsableIva", responsableIva],
    ] as const
  )
    .filter(([, v]) => v === undefined)
    .map(([k]) => k);
  if (missing.length > 0) return needsData(meta, versionId, missing);
  const ing = r6(ingresosBrutos as number);
  const pat = r6(patrimonio as number);
  const iva = responsableIva as boolean;

  const hoyIngresosOk = ing < HOY.ingresos;
  const hoyPatrimonioOk = pat <= HOY.patrimonio;
  const noIva = !iva;
  const hoyNoObligado = hoyIngresosOk && hoyPatrimonioOk && noIva;
  const today = { noObligadoPorEsteNumeral: hoyNoObligado, topeIngresosUvt: HOY.ingresos, topePatrimonioUvt: HOY.patrimonio };

  const slots = {
    ingresosBrutos: ing,
    patrimonio: pat,
    hoyTopeIngresos: HOY.ingresos,
    propTopeIngresos: PROP.ingresos,
    topeRenta: PROP.renta,
    topePatrimonio: PROP.patrimonio,
    hoyIngresosOk,
    hoyPatrimonioOk,
    noIva,
  };

  if (rentaLiquida === undefined) {
    return makeResult(meta, versionId, {
      status: "needs_more_data",
      outcomeCode: hoyNoObligado ? "falta_renta_liquida_hoy_no_obligado" : "falta_renta_liquida_hoy_posible_obligado",
      slots,
      today,
      assumptions: ASSUMPTIONS,
      missingFields: ["rentaLiquida"],
    });
  }
  const rl = r6(rentaLiquida);
  const propIngresosOk = ing < PROP.ingresos;
  const propRentaOk = rl <= PROP.renta;
  const propPatrimonioOk = pat <= PROP.patrimonio;
  const propNoObligado = propIngresosOk && propRentaOk && propPatrimonioOk && noIva;

  const outcomeCode = `${hoyNoObligado ? "no_obligado" : "posible_obligado"}_hoy_${propNoObligado ? "no_obligado" : "posible_obligado"}_propuesta`;
  return makeResult(meta, versionId, {
    status: "calculable",
    outcomeCode,
    slots: { ...slots, rentaLiquida: rl, propIngresosOk, propRentaOk, propPatrimonioOk },
    today,
    proposal: {
      noObligadoPorEsteNumeral: propNoObligado,
      topeIngresosUvt: PROP.ingresos,
      topeRentaLiquidaUvt: PROP.renta,
      topePatrimonioUvt: PROP.patrimonio,
    },
    difference: { cambiaLaObligacion: hoyNoObligado !== propNoObligado },
    assumptions: ASSUMPTIONS,
  });
}

export const rule: Rule = { meta, evaluate };
