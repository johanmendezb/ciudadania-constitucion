import { SMLMV_2026, UVT_2026, formatCop } from "@/lib/units";
import { copToSmlmv, copToUvt, parseAmount } from "./numbers";

export type UnitChoice = "COP" | "SMLMV" | "UVT";

export type FieldId =
  | "vinculacion"
  | "ibc"
  | "ingresoIndividual"
  | "ingresoPareja"
  | "horasMes"
  | "tipoEmpleador"
  | "declaranteRenta"
  | "numeroTrabajadores"
  | "salarioTrabajador"
  | "rentaLiquidaEmpresa"
  | "sectorFinanciero"
  | "actividadEspecial"
  | "anioGravable"
  | "ingresosBrutos"
  | "rentaLiquida"
  | "patrimonio"
  | "responsableIva"
  | "pagosLaborales";

export type FieldValues = Partial<Record<FieldId, string>>;
export type FieldUnits = Partial<Record<FieldId, UnitChoice>>;

export type FieldDef = {
  id: FieldId;
  label: string;
  /** Respuesta a "¿Por que te lo preguntamos?" (docs/09, pantalla 2). */
  why: string;
  kind: "amount" | "integer" | "number" | "boolean" | "select";
  /** Unidad en la que el dominio recibe el dato. */
  canonical?: "SMLMV" | "UVT";
  /** Unidades que la persona puede escoger (la primera es la predeterminada). */
  units?: UnitChoice[];
  options?: { value: string; label: string }[];
  hint?: string;
  /** No bloquea el avance; si falta, la regla responde "faltan datos". */
  optional?: boolean;
  visibleWhen?: (v: FieldValues) => boolean;
};

export const FIELDS: FieldDef[] = [
  {
    id: "vinculacion",
    label: "¿Cómo cotizas a salud?",
    why: "La propuesta trae una tabla de cotización para quien trabaja con contrato y otra distinta para independientes.",
    kind: "select",
    options: [
      { value: "dependiente", label: "Trabajo con contrato (empleado)" },
      { value: "independiente", label: "Soy independiente" },
    ],
  },
  {
    id: "ibc",
    label: "Ingreso base de cotización mensual",
    why: "La cotización a salud es un porcentaje de este ingreso. Si trabajas con contrato suele ser tu sueldo; si eres independiente, calcúlalo tú: no tenemos fuente para estimarlo por ti.",
    kind: "amount",
    canonical: "SMLMV",
    units: ["SMLMV", "COP"],
  },
  {
    id: "ingresoIndividual",
    label: "Tu ingreso mensual",
    why: "El subsidio familiar en dinero tiene un tope de ingreso para cada trabajador.",
    kind: "amount",
    canonical: "SMLMV",
    units: ["SMLMV", "COP"],
  },
  {
    id: "ingresoPareja",
    label: "Ingreso mensual de tu cónyuge o compañero(a)",
    why: "El texto suma tus ingresos con los de tu pareja y los compara con un tope conjunto. Si no tienes pareja o no tiene ingresos, déjalo en 0.",
    kind: "amount",
    canonical: "SMLMV",
    units: ["SMLMV", "COP"],
    optional: true,
  },
  {
    id: "horasMes",
    label: "Horas que trabajas al mes",
    why: "La regla exige trabajar al menos 96 horas al mes para tener derecho al subsidio.",
    kind: "number",
  },
  {
    id: "tipoEmpleador",
    label: "¿Qué tipo de empleador eres?",
    why: "La exoneración de aportes funciona distinto para sociedades y para personas naturales que contratan.",
    kind: "select",
    options: [
      { value: "juridica", label: "Sociedad o persona jurídica" },
      { value: "natural", label: "Persona natural" },
    ],
  },
  {
    id: "declaranteRenta",
    label: "¿Tu sociedad declara el impuesto de renta?",
    why: "La exoneración que comparamos aplica a sociedades que son contribuyentes declarantes de renta. Las entidades del régimen tributario especial tienen reglas aparte que no calculamos.",
    kind: "boolean",
    visibleWhen: (v) => v.tipoEmpleador === "juridica",
  },
  {
    id: "numeroTrabajadores",
    label: "¿Cuántos trabajadores tienes?",
    why: "La propuesta cambia la exoneración de las personas naturales según cuántos trabajadores emplean (de 2 a 5).",
    kind: "integer",
    visibleWhen: (v) => v.tipoEmpleador === "natural",
  },
  {
    id: "salarioTrabajador",
    label: "Salario mensual de uno de tus trabajadores",
    why: "Los aportes y las exoneraciones se calculan por cada trabajador, según cuánto gane. Calcula con un trabajador a la vez.",
    kind: "amount",
    canonical: "SMLMV",
    units: ["SMLMV", "COP"],
  },
  {
    id: "rentaLiquidaEmpresa",
    label: "Renta líquida gravable de la empresa en el año",
    why: "Las sobretasas se activan al pasar umbrales de renta líquida gravable (el ingreso sobre el que se calcula el impuesto, después de restar costos y deducciones).",
    kind: "amount",
    canonical: "UVT",
    units: ["UVT", "COP"],
  },
  {
    id: "sectorFinanciero",
    label: "¿Es una entidad financiera, aseguradora o similar?",
    why: "El texto trata distinto a instituciones financieras, aseguradoras, comisionistas de bolsa y proveedores de infraestructura del mercado de valores.",
    kind: "boolean",
  },
  {
    id: "actividadEspecial",
    label: "¿Se dedica a carbón, petróleo crudo, otras actividades extractivas o hidroeléctricas?",
    why: "Esas actividades tienen sobretasas propias en otros parágrafos del artículo 240 que todavía no tenemos transcritos. Si es tu caso, no calculamos.",
    kind: "boolean",
  },
  {
    id: "anioGravable",
    label: "Año gravable que quieres revisar",
    why: "La propuesta fija sobretasas para los años 2027 a 2030, y la ley de hoy prevé la sobretasa financiera solo hasta 2027.",
    kind: "select",
    options: [2027, 2028, 2029, 2030].map((y) => ({ value: String(y), label: String(y) })),
  },
  {
    id: "ingresosBrutos",
    label: "Ingresos brutos del año",
    why: "Es uno de los límites para no tener que declarar renta: hoy 1.400 UVT y en la propuesta 1.040 UVT.",
    kind: "amount",
    canonical: "UVT",
    units: ["UVT", "COP"],
  },
  {
    id: "rentaLiquida",
    label: "Renta líquida gravable del año",
    why: "La propuesta exige que no pase de 720 UVT, y el impuesto de la tabla se calcula sobre este valor. Sale de tu declaración o de un contador, después de restar costos, deducciones y rentas exentas. Con solo el salario no se puede calcular.",
    kind: "amount",
    canonical: "UVT",
    units: ["UVT", "COP"],
    optional: true,
    hint: "Si no la conoces, déjala vacía: te diremos qué falta, sin inventar un cálculo.",
  },
  {
    id: "patrimonio",
    label: "Patrimonio bruto al 31 de diciembre",
    why: "Es el tercer límite para no declarar: no pasar de 4.500 UVT de patrimonio bruto.",
    kind: "amount",
    canonical: "UVT",
    units: ["UVT", "COP"],
  },
  {
    id: "responsableIva",
    label: "¿Eres responsable del impuesto a las ventas (IVA)?",
    why: "Quien es responsable de IVA no puede usar esta salida para no declarar.",
    kind: "boolean",
  },
  {
    id: "pagosLaborales",
    label: "Pagos laborales del año",
    why: "El descuento del 25% se calcula sobre tus pagos laborales del año.",
    kind: "amount",
    canonical: "UVT",
    units: ["UVT", "COP"],
    optional: true,
  },
];

export const FIELD_BY_ID: Record<FieldId, FieldDef> = Object.fromEntries(FIELDS.map((f) => [f.id, f])) as Record<FieldId, FieldDef>;

export const FIELD_LABELS: Record<string, string> = Object.fromEntries(FIELDS.map((f) => [f.id, f.label]));

export function isVisible(def: FieldDef, values: FieldValues): boolean {
  return def.visibleWhen ? def.visibleWhen(values) : true;
}

/** Valor de la unidad de 2026 usado en una conversion (para mostrarlo a la persona). */
export function unitNote(unit: UnitChoice, canonical: "SMLMV" | "UVT" | undefined): string | undefined {
  if (unit === "COP" && canonical === "SMLMV") return `1 SMLMV = ${formatCop(SMLMV_2026)} (valor de 2026)`;
  if (unit === "COP" && canonical === "UVT") return `1 UVT = ${formatCop(UVT_2026)} (valor de 2026)`;
  return undefined;
}

export type FieldProblem = { field: FieldId; kind: "missing" | "invalid"; message: string };

/**
 * Convierte lo escrito en el formulario a la entrada canonica de las reglas (SMLMV mensuales, UVT anuales).
 * Un texto no numerico se entrega como NaN para que Zod lo rechace.
 */
export function toRuleInput(values: FieldValues, units: FieldUnits): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const def of FIELDS) {
    if (!isVisible(def, values)) continue;
    const raw = values[def.id];
    if (raw === undefined || raw.trim() === "") continue;
    switch (def.kind) {
      case "amount": {
        const n = parseAmount(raw);
        if (n === null) {
          out[def.id] = Number.NaN;
          break;
        }
        const unit = units[def.id] ?? def.units?.[0] ?? def.canonical;
        if (unit === "COP") out[def.id] = def.canonical === "SMLMV" ? copToSmlmv(n) : copToUvt(n);
        else out[def.id] = n;
        break;
      }
      case "integer":
      case "number": {
        const n = parseAmount(raw);
        out[def.id] = n === null ? Number.NaN : n;
        break;
      }
      case "boolean":
        out[def.id] = raw === "si";
        break;
      case "select":
        out[def.id] = def.id === "anioGravable" ? Number(raw) : raw;
        break;
    }
  }
  return out;
}

/** Problemas de llenado de los campos pedidos (los no opcionales y visibles deben estar y ser validos). */
export function validateFields(ids: FieldId[], values: FieldValues): FieldProblem[] {
  const problems: FieldProblem[] = [];
  for (const id of ids) {
    const def = FIELD_BY_ID[id];
    if (!isVisible(def, values)) continue;
    const raw = (values[id] ?? "").trim();
    if (raw === "") {
      if (!def.optional) problems.push({ field: id, kind: "missing", message: `Falta: ${def.label}.` });
      continue;
    }
    if (def.kind === "amount" || def.kind === "number" || def.kind === "integer") {
      const n = parseAmount(raw);
      if (n === null) problems.push({ field: id, kind: "invalid", message: `${def.label}: escribe un número válido, sin signos negativos.` });
      else if (def.kind === "integer" && !Number.isInteger(n)) problems.push({ field: id, kind: "invalid", message: `${def.label}: escribe un número entero.` });
      else if (id === "horasMes" && n > 744) problems.push({ field: id, kind: "invalid", message: `${def.label}: un mes no tiene más de 744 horas.` });
      else if (id === "numeroTrabajadores" && n < 1) problems.push({ field: id, kind: "invalid", message: `${def.label}: escribe 1 o más.` });
      else if (id === "salarioTrabajador" && n <= 0) problems.push({ field: id, kind: "invalid", message: `${def.label}: debe ser mayor que 0.` });
    }
  }
  return problems;
}
