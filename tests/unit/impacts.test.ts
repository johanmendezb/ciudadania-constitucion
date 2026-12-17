import { describe, expect, it } from "vitest";
import { RULES, buildSimulatorSummary, getRule, runRule, FIELDS, toRuleInput, validateFields } from "@/domain/impacts";
import { OUTCOME_FILES, findOutcome, placeholdersOf } from "@/domain/impacts/outcomes";
import { impuestoUvt, TABLA_HOY, TABLA_PROPUESTA } from "@/domain/impacts/rules/renta-tabla";
import { parseAmount } from "@/domain/impacts/numbers";
import { SIMULATOR_VERSION_IDS } from "@/domain/impacts/versions";

const RAD = "pl-477-2026-radicado";
const APR = "pl-477-2026-aprobado-primer-debate";

describe("renta-declarar (umbrales T-07)", () => {
  const base = { ingresosBrutos: 900, rentaLiquida: 600, patrimonio: 1000, responsableIva: false };
  it("Laura: no declara hoy ni con la propuesta", () => {
    const r = runRule("renta-declarar", base);
    expect(r.status).toBe("calculable");
    expect(r.outcomeCode).toBe("no_obligado_hoy_no_obligado_propuesta");
  });
  it("ingresos 1.039, 1.040 y 1.041 UVT: el limite es estricto (inferiores a)", () => {
    expect(runRule("renta-declarar", { ...base, ingresosBrutos: 1039 }).outcomeCode).toBe("no_obligado_hoy_no_obligado_propuesta");
    expect(runRule("renta-declarar", { ...base, ingresosBrutos: 1040 }).outcomeCode).toBe("no_obligado_hoy_posible_obligado_propuesta");
    expect(runRule("renta-declarar", { ...base, ingresosBrutos: 1041 }).outcomeCode).toBe("no_obligado_hoy_posible_obligado_propuesta");
  });
  it("hoy: 1.399, 1.400 y 1.401", () => {
    expect(runRule("renta-declarar", { ...base, ingresosBrutos: 1399, rentaLiquida: 0 }).today?.noObligadoPorEsteNumeral).toBe(true);
    expect(runRule("renta-declarar", { ...base, ingresosBrutos: 1400 }).today?.noObligadoPorEsteNumeral).toBe(false);
    expect(runRule("renta-declarar", { ...base, ingresosBrutos: 1401 }).today?.noObligadoPorEsteNumeral).toBe(false);
  });
  it("renta liquida 720 (cumple, no exceda) y 721 (no cumple)", () => {
    expect(runRule("renta-declarar", { ...base, rentaLiquida: 720 }).outcomeCode).toBe("no_obligado_hoy_no_obligado_propuesta");
    expect(runRule("renta-declarar", { ...base, rentaLiquida: 721 }).outcomeCode).toBe("no_obligado_hoy_posible_obligado_propuesta");
  });
  it("patrimonio 4.500 cumple y 4.501 no; responsable de IVA siempre declara", () => {
    expect(runRule("renta-declarar", { ...base, patrimonio: 4500 }).outcomeCode).toBe("no_obligado_hoy_no_obligado_propuesta");
    expect(runRule("renta-declarar", { ...base, patrimonio: 4501 }).outcomeCode).toBe("posible_obligado_hoy_posible_obligado_propuesta");
    expect(runRule("renta-declarar", { ...base, responsableIva: true }).outcomeCode).toBe("posible_obligado_hoy_posible_obligado_propuesta");
  });
  it("sin renta liquida: needs_more_data y solo calcula el lado de hoy", () => {
    const r = runRule("renta-declarar", { ingresosBrutos: 900, patrimonio: 1000, responsableIva: false });
    expect(r.status).toBe("needs_more_data");
    expect(r.missingFields).toEqual(["rentaLiquida"]);
    expect(r.proposal).toBeUndefined();
    expect(r.outcomeCode).toBe("falta_renta_liquida_hoy_no_obligado");
  });
  it("sin datos basicos: datos_faltantes", () => {
    expect(runRule("renta-declarar", {}).outcomeCode).toBe("datos_faltantes");
  });
});

describe("renta-tabla-241", () => {
  it("Andres: 1.000 UVT hoy 0 y propuesta 25,2", () => {
    const r = runRule("renta-tabla-241", { rentaLiquida: 1000 });
    expect(r.today?.impuestoUvt).toBe(0);
    expect(r.proposal?.impuestoUvt).toBe(25.2);
    expect(r.outcomeCode).toBe("impuesto_sube");
  });
  it("limites de tramo: 720, 1.090 y 1.700", () => {
    expect(impuestoUvt(TABLA_PROPUESTA, 720)).toBe(0);
    expect(impuestoUvt(TABLA_PROPUESTA, 721)).toBeCloseTo(0.09, 6);
    expect(impuestoUvt(TABLA_PROPUESTA, 1090)).toBeCloseTo(33.3, 6);
    expect(impuestoUvt(TABLA_HOY, 1090)).toBe(0);
    expect(impuestoUvt(TABLA_HOY, 1700)).toBeCloseTo(115.9, 6);
    expect(impuestoUvt(TABLA_HOY, 1701)).toBeCloseTo(116.28, 6);
  });
  it("renta liquida 0 no cambia", () => {
    expect(runRule("renta-tabla-241", { rentaLiquida: 0 }).outcomeCode).toBe("sin_cambio");
  });
  it("solo salario: needs_more_data con aviso de deducciones (docs/07 seccion 6)", () => {
    const r = runRule("renta-tabla-241", { pagosLaborales: 4000 });
    expect(r.status).toBe("needs_more_data");
    expect(r.outcomeCode).toBe("solo_salario_faltan_deducciones");
    expect(r.today).toBeUndefined();
    expect(r.texts.conclusion).toContain("deducciones");
  });
});

describe("renta-exenta-206-10", () => {
  it("Sofia: 4.000 UVT, 790 hoy y 630 propuesta", () => {
    const r = runRule("renta-exenta-206-10", { pagosLaborales: 4000 });
    expect(r.today?.descuentoUvt).toBe(790);
    expect(r.proposal?.descuentoUvt).toBe(630);
    expect(r.difference?.descuentoUvt).toBe(-160);
  });
  it("pagos de 2.520 UVT: el 25% es exactamente 630 y no cambia con el tope propuesto", () => {
    expect(runRule("renta-exenta-206-10", { pagosLaborales: 2520 }).outcomeCode).toBe("sin_cambio");
    expect(runRule("renta-exenta-206-10", { pagosLaborales: 2521 }).proposal?.descuentoUvt).toBe(630);
    expect(runRule("renta-exenta-206-10", { pagosLaborales: 3160 }).today?.descuentoUvt).toBe(790);
  });
});

describe("salud-cotizacion", () => {
  it("Laura 1,5 SMLMV: 4% y 4%", () => {
    const r = runRule("salud-cotizacion", { vinculacion: "dependiente", ibc: 1.5 });
    expect(r.outcomeCode).toBe("aporte_igual");
    expect(r.proposal?.aporteMensualSmlmv).toBe(0.06);
  });
  it("Camilo 4,5 SMLMV: 0,18 hoy y 0,27 con la propuesta", () => {
    const r = runRule("salud-cotizacion", { vinculacion: "dependiente", ibc: 4.5 });
    expect(r.today?.aporteMensualSmlmv).toBe(0.18);
    expect(r.proposal?.aporteMensualSmlmv).toBe(0.27);
    expect(r.difference?.aporteMensualSmlmv).toBe(0.09);
  });
  it("limites de tramo: 2, 2,01, 4, 4,01", () => {
    const pct = (ibc: number) => runRule("salud-cotizacion", { vinculacion: "dependiente", ibc }).proposal?.porcentaje;
    expect(pct(2)).toBe(4);
    expect(pct(2.01)).toBe(4.5);
    expect(pct(4)).toBe(5);
    expect(pct(4.01)).toBe(6);
    expect(pct(25)).toBe(9);
  });
  it("T-09: el radicado tiene otra tabla (2 a 4 SMLMV: 5,5%)", () => {
    const seg = runRule("salud-cotizacion", { vinculacion: "dependiente", ibc: 3 });
    const rad = runRule("salud-cotizacion", { vinculacion: "dependiente", ibc: 3 }, RAD);
    expect(seg.proposal?.porcentaje).toBe(4.5);
    expect(rad.proposal?.porcentaje).toBe(5.5);
    expect(rad.versionId).toBe(RAD);
    expect(rad.provisionVersionIds).toEqual(["pl-477-2026-salud-ley-100-art-204-rad"]);
  });
  it("independiente usa 12,5% hoy y la tabla de independientes", () => {
    const r = runRule("salud-cotizacion", { vinculacion: "independiente", ibc: 3.2 });
    expect(r.today?.porcentaje).toBe(12.5);
    expect(r.proposal?.porcentaje).toBe(13);
  });
  it("menos de 1 SMLMV, mas de 25 SMLMV y falta de datos", () => {
    expect(runRule("salud-cotizacion", { vinculacion: "dependiente", ibc: 0.5 }).outcomeCode).toBe("ibc_bajo_minimo");
    const alto = runRule("salud-cotizacion", { vinculacion: "dependiente", ibc: 26 });
    expect(alto.status).toBe("pending_source");
    expect(runRule("salud-cotizacion", { vinculacion: "dependiente" }).status).toBe("needs_more_data");
  });
});

describe("cuota-monetaria (T-06, T-07)", () => {
  it("T-06: 1,8 + 1,5 = 3,3 SMLMV conjunto: cumple hoy y no con la propuesta", () => {
    const r = runRule("cuota-monetaria", { ingresoIndividual: 1.8, ingresoPareja: 1.5, horasMes: 160 });
    expect(r.outcomeCode).toBe("cumple_hoy_no_cumple_propuesta");
    expect(r.proposal?.ingresoConjuntoSmlmv).toBe(3.3);
    expect(r.texts.proposal).toContain("Eliminado en ambas cámaras (reportado)");
  });
  it("Monica: sin pareja cumple en ambos", () => {
    expect(runRule("cuota-monetaria", { ingresoIndividual: 1.8, horasMes: 160 }).outcomeCode).toBe("cumple_hoy_cumple_propuesta");
  });
  it("T-07: 2 SMLMV exactos cumple (<=); 2,01 no cumple con la propuesta", () => {
    expect(runRule("cuota-monetaria", { ingresoIndividual: 2, horasMes: 96 }).outcomeCode).toBe("cumple_hoy_cumple_propuesta");
    expect(runRule("cuota-monetaria", { ingresoIndividual: 2.01, horasMes: 96 }).outcomeCode).toBe("cumple_hoy_no_cumple_propuesta");
  });
  it("T-07: 4 SMLMV exactos cumple hoy; 4,01 no", () => {
    expect(runRule("cuota-monetaria", { ingresoIndividual: 4, horasMes: 96 }).today?.cumpleLosLimites).toBe(true);
    expect(runRule("cuota-monetaria", { ingresoIndividual: 4.01, horasMes: 96 }).outcomeCode).toBe("no_cumple_hoy_no_cumple_propuesta");
  });
  it("T-07: conjunto de 3 y 6 exactos; horas 95 y 96", () => {
    expect(runRule("cuota-monetaria", { ingresoIndividual: 1.5, ingresoPareja: 1.5, horasMes: 96 }).outcomeCode).toBe("cumple_hoy_cumple_propuesta");
    expect(runRule("cuota-monetaria", { ingresoIndividual: 3, ingresoPareja: 3, horasMes: 96 }).today?.cumpleLosLimites).toBe(true);
    expect(runRule("cuota-monetaria", { ingresoIndividual: 1, horasMes: 95 }).outcomeCode).toBe("no_cumple_hoy_no_cumple_propuesta");
  });
  it("T-09: el radicado no tiene la regla cargada", () => {
    const r = runRule("cuota-monetaria", { ingresoIndividual: 1, horasMes: 100 }, RAD);
    expect(r.status).toBe("pending_source");
    expect(r.outcomeCode).toBe("version_no_cargada");
  });
  it("faltan horas: needs_more_data", () => {
    expect(runRule("cuota-monetaria", { ingresoIndividual: 1 }).missingFields).toEqual(["horasMes"]);
  });
});

describe("aportes-exoneracion", () => {
  it("T-08: empleador sin salario ni numero de trabajadores no calcula", () => {
    const r = runRule("aportes-exoneracion", { tipoEmpleador: "natural" });
    expect(r.status).toBe("needs_more_data");
    expect(r.missingFields).toEqual(["numeroTrabajadores", "salarioTrabajador"]);
    expect(r.today).toBeUndefined();
    expect(runRule("aportes-exoneracion", {}).status).toBe("needs_more_data");
  });
  it("panaderia: 2 SMLMV exonerada en ambos", () => {
    expect(runRule("aportes-exoneracion", { tipoEmpleador: "juridica", declaranteRenta: true, salarioTrabajador: 2 }).outcomeCode).toBe("juridica_exonerada_ambos");
  });
  it("estudio: 5 SMLMV paga 0,5 SMLMV sobre el exceso", () => {
    const r = runRule("aportes-exoneracion", { tipoEmpleador: "juridica", declaranteRenta: true, salarioTrabajador: 5 });
    expect(r.outcomeCode).toBe("juridica_paga_sobre_exceso");
    expect(r.proposal?.aporteMensualSmlmv).toBe(0.5);
  });
  it("limites: 3 SMLMV exacto exonerado, 3,01 paga; 9,99 paga, 10 sin monto", () => {
    const run = (s: number) => runRule("aportes-exoneracion", { tipoEmpleador: "juridica", declaranteRenta: true, salarioTrabajador: s });
    expect(run(3).outcomeCode).toBe("juridica_exonerada_ambos");
    expect(run(3.01).outcomeCode).toBe("juridica_paga_sobre_exceso");
    expect(run(9.99).outcomeCode).toBe("juridica_paga_sobre_exceso");
    expect(run(10).status).toBe("pending_source");
  });
  it("sociedad que no declara renta: no aplica", () => {
    expect(runRule("aportes-exoneracion", { tipoEmpleador: "juridica", declaranteRenta: false, salarioTrabajador: 2 }).status).toBe("not_applicable");
  });
  it("Jairo (3) sin cambio; Rosa (7) pierde; 1 trabajador sin exoneracion; 5 y 6 limites", () => {
    const run = (n: number, s = 1.5) => runRule("aportes-exoneracion", { tipoEmpleador: "natural", numeroTrabajadores: n, salarioTrabajador: s });
    expect(run(3).outcomeCode).toBe("natural_exonerada_ambos");
    expect(run(7).outcomeCode).toBe("natural_pierde_exoneracion");
    expect(run(1).outcomeCode).toBe("natural_sin_exoneracion_ambos");
    expect(run(2).outcomeCode).toBe("natural_exonerada_ambos");
    expect(run(5).outcomeCode).toBe("natural_exonerada_ambos");
    expect(run(6).outcomeCode).toBe("natural_pierde_exoneracion");
    expect(run(3, 5).status).toBe("pending_source");
  });
  it("T-09: el radicado tiene otra regla (tramo de 2 a 3 SMLMV)", () => {
    const rad = runRule("aportes-exoneracion", { tipoEmpleador: "juridica", declaranteRenta: true, salarioTrabajador: 2.5 }, RAD);
    expect(rad.outcomeCode).toBe("juridica_rad_tramo_intermedio");
    const seg = runRule("aportes-exoneracion", { tipoEmpleador: "juridica", declaranteRenta: true, salarioTrabajador: 2.5 });
    expect(seg.outcomeCode).toBe("juridica_exonerada_ambos");
    expect(rad.versionId).not.toBe(seg.versionId);
    expect(runRule("aportes-exoneracion", { tipoEmpleador: "natural", numeroTrabajadores: 3, salarioTrabajador: 1 }, RAD).outcomeCode).toBe("version_no_cargada");
  });
});

describe("sobretasa-renta", () => {
  const run = (rentaLiquidaEmpresa: number, sectorFinanciero: boolean, anioGravable = 2028, versionId?: string) =>
    runRule("sobretasa-renta", { rentaLiquidaEmpresa, sectorFinanciero, anioGravable }, versionId);
  it("empresa grande 40.000 UVT: sobretasa nueva de 2.000 UVT", () => {
    const r = run(40000, false);
    expect(r.outcomeCode).toBe("sobretasa_nueva");
    expect(r.proposal?.sobretasaUvt).toBe(2000);
  });
  it("umbral 38.000: 37.999 no, 38.000 si (igual o superior)", () => {
    expect(run(37999, false).outcomeCode).toBe("sin_sobretasa");
    expect(run(38000, false).outcomeCode).toBe("sobretasa_nueva");
    expect(run(38001, false).outcomeCode).toBe("sobretasa_nueva");
  });
  it("panaderia 500 UVT sin sobretasa", () => {
    expect(run(500, false).outcomeCode).toBe("sin_sobretasa");
  });
  it("banco 130.000 UVT en 2027 se mantiene y en 2029 se extiende", () => {
    expect(run(130000, true, 2027).outcomeCode).toBe("financiera_se_mantiene");
    const r = run(130000, true, 2029);
    expect(r.outcomeCode).toBe("financiera_se_extiende");
    expect(r.proposal?.sobretasaUvt).toBe(6500);
  });
  it("financiera: 119.999 UVT en zona gris (pasa de 38.000), 120.000 con sobretasa", () => {
    expect(run(119999, true).status).toBe("pending_source");
    expect(run(120000, true).outcomeCode).toBe("financiera_se_extiende");
    expect(run(30000, true).outcomeCode).toBe("sin_sobretasa");
  });
  it("actividad especial y datos faltantes", () => {
    expect(runRule("sobretasa-renta", { rentaLiquidaEmpresa: 100, sectorFinanciero: false, anioGravable: 2028, actividadEspecial: true }).outcomeCode).toBe("actividad_especial");
    expect(runRule("sobretasa-renta", {}).status).toBe("needs_more_data");
  });
  it("T-09: el radicado no tiene sobretasa general y baja la tarifa", () => {
    const r = run(40000, false, 2028, RAD);
    expect(r.outcomeCode).toBe("sin_sobretasa");
    expect(r.proposal?.tarifaPct).toBe(31);
    expect(run(40000, false, 2028).proposal?.tarifaPct).toBe(40);
  });
});

describe("validacion de entradas (Zod)", () => {
  it("rechaza negativos, NaN e infinitos con datos_invalidos", () => {
    expect(runRule("renta-tabla-241", { rentaLiquida: -5 }).outcomeCode).toBe("datos_invalidos");
    expect(runRule("renta-tabla-241", { rentaLiquida: Number.NaN }).outcomeCode).toBe("datos_invalidos");
    expect(runRule("renta-tabla-241", { rentaLiquida: Infinity }).outcomeCode).toBe("datos_invalidos");
    expect(runRule("aportes-exoneracion", { tipoEmpleador: "otro" }).outcomeCode).toBe("datos_invalidos");
    expect(runRule("cuota-monetaria", { ingresoIndividual: 1, horasMes: 800 }).outcomeCode).toBe("datos_invalidos");
  });
  it("parseAmount lee es-CO", () => {
    expect(parseAmount("1.750.905")).toBe(1750905);
    expect(parseAmount("1,5")).toBe(1.5);
    expect(parseAmount("1.234,5")).toBe(1234.5);
    expect(parseAmount("abc")).toBeNull();
    expect(parseAmount("-3")).toBeNull();
    expect(parseAmount("")).toBeNull();
  });
  it("toRuleInput convierte COP a SMLMV/UVT y validateFields pide lo obligatorio", () => {
    const smlmv = toRuleInput({ ingresoIndividual: "3.501.810" }, { ingresoIndividual: "COP" });
    expect(smlmv.ingresoIndividual).toBeCloseTo(2, 6);
    expect(toRuleInput({ rentaLiquida: "1000" }, {}).rentaLiquida).toBe(1000);
    expect(validateFields(["ingresoIndividual", "horasMes"], {}).length).toBe(2);
    expect(validateFields(["ingresoIndividual"], { ingresoIndividual: "-1" })[0]?.kind).toBe("invalid");
    expect(validateFields(["ingresoPareja"], {}).length).toBe(0);
  });
  it("todo campo declarado por una regla existe", () => {
    const ids = new Set(FIELDS.map((f) => f.id));
    for (const r of RULES) for (const f of r.meta.fieldIds) expect(ids.has(f)).toBe(true);
  });
});

describe("cobertura de textos (D-013)", () => {
  const COMUNES = ["datos_faltantes", "datos_invalidos", "version_no_cargada"];
  it("cada outcomeCode de cada regla tiene texto en alguna version que la regla soporta", () => {
    for (const r of RULES) {
      for (const code of [...r.meta.outcomeCodes, ...COMUNES]) {
        const found = Object.keys(r.meta.versions).some((v) => findOutcome(r.meta.ruleId, code, v));
        expect(found, `${r.meta.ruleId}/${code}`).toBe(true);
      }
    }
  });
  it("no hay textos huerfanos: cada entrada pertenece a un outcomeCode declarado", () => {
    for (const f of OUTCOME_FILES) {
      const declared = f.ruleId === "*" ? COMUNES : getRule(f.ruleId)?.meta.outcomeCodes;
      expect(declared, f.ruleId).toBeDefined();
      for (const e of f.entries) expect(declared).toContain(e.outcomeCode);
    }
  });
  it("todos los huecos de los textos tienen tipo", () => {
    for (const f of OUTCOME_FILES) {
      for (const e of f.entries) {
        const all = [e.today, e.proposal, e.difference, e.conclusion, ...(e.calculation ?? [])].filter((x): x is string => !!x);
        for (const t of [...all, ...f.calculation]) for (const p of placeholdersOf(t)) expect(f.slots[p], `${f.ruleId}/${e.outcomeCode}/${p}`).toBeDefined();
        expect(e.summary).not.toMatch(/[{}]|\d/);
      }
    }
  });
  it("una barrida de entradas renderiza todos los resultados sin lanzar y con las fuentes de cada lado", () => {
    const sample = {
      ingresosBrutos: 900, rentaLiquida: 600, patrimonio: 1000, responsableIva: false, pagosLaborales: 4000,
      vinculacion: "dependiente", ibc: 3, ingresoIndividual: 1.8, ingresoPareja: 1.5, horasMes: 160,
      tipoEmpleador: "juridica", declaranteRenta: true, salarioTrabajador: 5, rentaLiquidaEmpresa: 40000,
      sectorFinanciero: false, anioGravable: 2028, numeroTrabajadores: 3,
    };
    for (const r of RULES) {
      for (const v of SIMULATOR_VERSION_IDS) {
        const res = r.evaluate(sample, v);
        expect(res.versionId).toBe(v);
        expect(res.todaySourceIds.length).toBeGreaterThan(0);
        if (res.status === "calculable") expect(res.sourceIds.length).toBeGreaterThan(0);
        expect(res.texts.conclusion.length).toBeGreaterThan(0);
      }
    }
    expect(RULES.map((r) => r.meta.ruleId)).toHaveLength(7);
    expect(APR).toBeTruthy();
  });
});

describe("SimulatorSummary", () => {
  it("solo trae ids y codigos, sin montos", () => {
    const rs = [
      runRule("cuota-monetaria", { ingresoIndividual: 1.8, ingresoPareja: 1.5, horasMes: 160 }),
      runRule("renta-tabla-241", { rentaLiquida: 1234 }),
    ];
    const s = buildSimulatorSummary(rs);
    expect(s.ruleIds).toEqual(["cuota-monetaria", "renta-tabla-241"]);
    expect(s.topicSlugs).toEqual(["cajas-de-compensacion", "renta-personas-naturales"]);
    expect(JSON.stringify(s)).not.toMatch(/1234|1,8|1\.8|160/);
    expect(Object.keys(s).sort()).toEqual(["outcomeCodes", "provisionVersionIds", "ruleIds", "topicSlugs"]);
  });
});
