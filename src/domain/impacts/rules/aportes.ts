import { z } from "zod";
import { r6 } from "../numbers";
import {
  VERSION_APROBADO_PRIMER_DEBATE as APR,
  VERSION_PONENCIA_SEGUNDO_DEBATE as SEG,
  VERSION_RADICADO as RAD,
  DEFAULT_VERSION_ID,
} from "../versions";
import { invalidData, makeResult, needsData, readInput, unsupportedVersion, type Rule, type RuleMeta } from "./common";
import type { FieldId } from "../fields";

const DIAN = "src-dian-normograma-estatuto-tributario-vigente";

export const meta: RuleMeta = {
  ruleId: "aportes-exoneracion",
  topicSlug: "exoneracion-aportes-3-smlmv",
  title: "Aportes de nómina y exoneración (ET 114-1)",
  question: "¿Mi empresa pagaría más aportes por un trabajador?",
  intents: ["empresa"],
  profiles: ["empleador-sociedad", "empleador-natural"],
  fieldIds: ["tipoEmpleador", "declaranteRenta", "numeroTrabajadores", "salarioTrabajador"],
  provisionIds: ["pl-477-2026-aportes-et-114-1"],
  todaySourceIds: [DIAN],
  versions: {
    [RAD]: { sourceIds: ["src-camara-radicado-pdf"], provisionVersionIds: ["pl-477-2026-aportes-et-114-1-rad"], basis: "texto-oficial" },
    [APR]: { sourceIds: ["src-camara-texto-aprobado-primer-debate-pdf"], provisionVersionIds: ["pl-477-2026-aportes-et-114-1-apr"], basis: "texto-ocr" },
    [SEG]: { sourceIds: ["src-camara-ponencia-segundo-debate-pdf"], provisionVersionIds: ["pl-477-2026-aportes-et-114-1-seg"], basis: "texto-ocr" },
  },
  outcomeCodes: [
    "juridica_exonerada_ambos",
    "juridica_paga_sobre_exceso",
    "juridica_hoy_paga_sin_monto",
    "juridica_rad_tramo_intermedio",
    "juridica_rad_sin_exoneracion",
    "ambos_pagan_completo",
    "natural_exonerada_ambos",
    "natural_pierde_exoneracion",
    "natural_exoneracion_exceso_sin_regla",
    "natural_sin_exoneracion_ambos",
    "no_declarante",
  ],
};

/** ET art. 114-1 (hoy): exoneracion por trabajadores que devenguen MENOS de 10 SMLMV; personas naturales con menos de 2 trabajadores no. */
const TOPE_HOY = 10;
const MIN_TRABAJADORES_NATURAL = 2;
/** Propuesta P2 y texto de primer debate: exoneracion HASTA 3 SMLMV; por el exceso, tarifas marginales de 15% (salud), 6% (ICBF) y 4% (SENA). Personas naturales: de 2 a 5 trabajadores. */
const TOPE_PROP = 3;
const TARIFAS_EXCESO = { salud: 15, icbf: 6, sena: 4 };
const MAX_TRABAJADORES_NATURAL = 5;
/** Radicado: exoneracion hasta 2 SMLMV; de 2 a 3 SMLMV pagan SENA 1%, ICBF 1% y salud 4%; sobre 3 SMLMV no hay exoneracion. */
const TOPE_RAD = 2;
const TOPE_RAD_SUPERIOR = 3;
const TARIFAS_RAD = { salud: 4, icbf: 1, sena: 1 };

const schema = z.object({
  tipoEmpleador: z.enum(["juridica", "natural"]).optional(),
  declaranteRenta: z.boolean().optional(),
  numeroTrabajadores: z.number().int().min(1).max(10_000_000).optional(),
  salarioTrabajador: z.number().finite().positive().optional(),
});

const BASE_ASSUMPTIONS = [
  "El cálculo es por un trabajador a la vez: la exoneración se aplica a cada trabajador según lo que gane.",
  "El monto que se muestra es el aporte adicional del empleador por ese trabajador, por mes. No incluye prestaciones, pensión ni riesgos laborales.",
  "No calculamos el monto de los aportes de hoy cuando el empleador no está exonerado: la tarifa vigente del ICBF no está en nuestras fuentes.",
  "La cifra de la propuesta viene de un texto leído por OCR (reconocimiento óptico), pendiente de cotejo manual.",
];

type Parts = { base: number; tasas: { salud: number; icbf: number; sena: number } };
function costo({ base, tasas }: Parts) {
  const salud = r6((base * tasas.salud) / 100);
  const icbf = r6((base * tasas.icbf) / 100);
  const sena = r6((base * tasas.sena) / 100);
  return { salud, icbf, sena, total: r6(salud + icbf + sena), pct: tasas.salud + tasas.icbf + tasas.sena };
}

export function evaluate(input: unknown, versionId: string = DEFAULT_VERSION_ID) {
  if (!meta.versions[versionId]) return unsupportedVersion(meta, versionId);
  const r = readInput(schema, input);
  if (!r.ok) return invalidData(meta, versionId, r.fields);
  const { tipoEmpleador, declaranteRenta, numeroTrabajadores, salarioTrabajador } = r.data;
  // T-08: un empleador sin numero de trabajadores ni salario no tiene calculo.
  if (tipoEmpleador === undefined) {
    return needsData(meta, versionId, ["tipoEmpleador", ...(salarioTrabajador === undefined ? (["salarioTrabajador"] as FieldId[]) : [])]);
  }
  const juridica = tipoEmpleador === "juridica";
  if (juridica && declaranteRenta === false) {
    return makeResult(meta, versionId, { status: "not_applicable", outcomeCode: "no_declarante", slots: {}, assumptions: BASE_ASSUMPTIONS });
  }
  const missing: FieldId[] = [];
  if (juridica && declaranteRenta === undefined) missing.push("declaranteRenta");
  if (!juridica && numeroTrabajadores === undefined) missing.push("numeroTrabajadores");
  if (salarioTrabajador === undefined) missing.push("salarioTrabajador");
  if (missing.length > 0) return needsData(meta, versionId, missing);
  if (!juridica && versionId === RAD) return unsupportedVersion(meta, versionId);

  const s = r6(salarioTrabajador as number);
  const n = numeroTrabajadores ?? 0;
  const exonHoy = s < TOPE_HOY && (juridica || n >= MIN_TRABAJADORES_NATURAL);
  const today = { exonerado: exonHoy, topeExoneracionSmlmv: TOPE_HOY };
  const baseSlots = { salario: s, trabajadores: n, topeHoy: TOPE_HOY };

  // --- Radicado (solo sociedades) ---
  if (versionId === RAD) {
    const slotsRad = { ...baseSlots, topeProp: TOPE_RAD, topeSuperior: TOPE_RAD_SUPERIOR, tasaSalud: TARIFAS_RAD.salud, tasaIcbf: TARIFAS_RAD.icbf, tasaSena: TARIFAS_RAD.sena };
    if (s <= TOPE_RAD) {
      return makeResult(meta, versionId, {
        status: "calculable", outcomeCode: "juridica_exonerada_ambos", slots: slotsRad,
        today, proposal: { exonerado: true, topeExoneracionSmlmv: TOPE_RAD }, difference: { aporteMensualSmlmv: 0 }, assumptions: BASE_ASSUMPTIONS,
      });
    }
    if (s <= TOPE_RAD_SUPERIOR) {
      const c = costo({ base: s, tasas: TARIFAS_RAD });
      return makeResult(meta, versionId, {
        status: "calculable", outcomeCode: "juridica_rad_tramo_intermedio",
        slots: { ...slotsRad, base: s, saludSmlmv: c.salud, icbfSmlmv: c.icbf, senaSmlmv: c.sena, aporteProp: c.total, tasaTotal: c.pct },
        today, proposal: { exonerado: false, aporteMensualSmlmv: c.total }, difference: { aporteMensualSmlmv: c.total },
        assumptions: [...BASE_ASSUMPTIONS, "Se supone que las tarifas del radicado (1%, 1% y 4%) se aplican al salario completo del trabajador; el texto no dice sobre qué base."],
      });
    }
    if (s < TOPE_HOY) {
      return makeResult(meta, versionId, {
        status: "calculable", outcomeCode: "juridica_rad_sin_exoneracion", slots: slotsRad,
        today, proposal: { exonerado: false }, difference: { cambiaLaExoneracion: true }, assumptions: BASE_ASSUMPTIONS,
      });
    }
    return makeResult(meta, versionId, {
      status: "calculable", outcomeCode: "ambos_pagan_completo", slots: slotsRad,
      today, proposal: { exonerado: false }, difference: { cambiaLaExoneracion: false }, assumptions: BASE_ASSUMPTIONS,
    });
  }

  // --- Texto de primer debate y ponencia de segundo debate ---
  const exc = r6(Math.max(0, s - TOPE_PROP));
  const c = costo({ base: exc, tasas: TARIFAS_EXCESO });
  const slots = {
    ...baseSlots, topeProp: TOPE_PROP, excedente: exc, base: exc,
    tasaSalud: TARIFAS_EXCESO.salud, tasaIcbf: TARIFAS_EXCESO.icbf, tasaSena: TARIFAS_EXCESO.sena, tasaTotal: c.pct,
    saludSmlmv: c.salud, icbfSmlmv: c.icbf, senaSmlmv: c.sena, aporteProp: c.total,
    minTrabajadores: MIN_TRABAJADORES_NATURAL, maxTrabajadores: MAX_TRABAJADORES_NATURAL,
  };

  if (juridica) {
    if (s <= TOPE_PROP) {
      return makeResult(meta, versionId, {
        status: "calculable", outcomeCode: "juridica_exonerada_ambos", slots,
        today, proposal: { exonerado: true, topeExoneracionSmlmv: TOPE_PROP }, difference: { aporteMensualSmlmv: 0 }, assumptions: BASE_ASSUMPTIONS,
      });
    }
    if (s < TOPE_HOY) {
      return makeResult(meta, versionId, {
        status: "calculable", outcomeCode: "juridica_paga_sobre_exceso", slots,
        today, proposal: { exonerado: false, aporteMensualSmlmv: c.total, excedenteSmlmv: exc },
        difference: { aporteMensualSmlmv: c.total },
        assumptions: [...BASE_ASSUMPTIONS, "Se supone que la base de cada aporte es el sueldo completo; el texto dice que la base y sus límites se determinan por las normas de cada aporte."],
      });
    }
    return makeResult(meta, versionId, {
      status: "pending_source", outcomeCode: "juridica_hoy_paga_sin_monto", slots,
      today, proposal: { exonerado: false, aporteMensualSmlmv: c.total, excedenteSmlmv: exc }, assumptions: BASE_ASSUMPTIONS,
    });
  }

  // Persona natural
  if (n < MIN_TRABAJADORES_NATURAL) {
    return makeResult(meta, versionId, {
      status: "calculable", outcomeCode: "natural_sin_exoneracion_ambos", slots,
      today, proposal: { exonerado: false }, difference: { cambiaLaExoneracion: false }, assumptions: BASE_ASSUMPTIONS,
    });
  }
  if (n > MAX_TRABAJADORES_NATURAL) {
    if (s < TOPE_HOY) {
      return makeResult(meta, versionId, {
        status: "calculable", outcomeCode: "natural_pierde_exoneracion", slots,
        today, proposal: { exonerado: false }, difference: { cambiaLaExoneracion: true }, assumptions: BASE_ASSUMPTIONS,
      });
    }
    return makeResult(meta, versionId, {
      status: "calculable", outcomeCode: "natural_sin_exoneracion_ambos", slots,
      today, proposal: { exonerado: false }, difference: { cambiaLaExoneracion: false }, assumptions: BASE_ASSUMPTIONS,
    });
  }
  // 2 a 5 trabajadores
  if (s <= TOPE_PROP) {
    return makeResult(meta, versionId, {
      status: "calculable", outcomeCode: "natural_exonerada_ambos", slots,
      today, proposal: { exonerado: true, topeExoneracionSmlmv: TOPE_PROP }, difference: { cambiaLaExoneracion: false }, assumptions: BASE_ASSUMPTIONS,
    });
  }
  return makeResult(meta, versionId, {
    status: "pending_source", outcomeCode: "natural_exoneracion_exceso_sin_regla", slots,
    today, assumptions: BASE_ASSUMPTIONS,
  });
}

export const rule: Rule = { meta, evaluate };
