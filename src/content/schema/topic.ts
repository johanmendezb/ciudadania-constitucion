import { z } from "zod";
import { Certainty, EditorialStatus, Id, IsoDate } from "./common";

export const TOPIC_PROFILES = [
  "trabajador",
  "independiente",
  "empresa",
  "afiliado-caja",
  "servidor-publico",
  "hogar",
  "pensionado",
  "ciudadano",
] as const;
export const TopicProfile = z.enum(TOPIC_PROFILES);
export type TopicProfile = z.infer<typeof TopicProfile>;

/** Eje del sitio (D-034): "Tu bolsillo" o "El Estado y tus derechos". */
export const TOPIC_AXES = ["bolsillo", "estado"] as const;
export const TopicAxis = z.enum(TOPIC_AXES);
export type TopicAxis = z.infer<typeof TopicAxis>;

export const ExampleBasis = z.enum(["texto-oficial", "texto-ocr", "prensa"]);
export type ExampleBasis = z.infer<typeof ExampleBasis>;

const wordCount = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

export const AmountUnit = z.enum(["SMLMV", "UVT"]);

/** Monto estructurado de un ejemplo: la UI lo convierte a pesos de 2026 con src/lib/units.ts (D-032). */
export const TopicAmount = z.object({
  label: z.string().min(1),
  value: z.number().positive(),
  unit: AmountUnit,
});
export type TopicAmount = z.infer<typeof TopicAmount>;

/** Ejemplo con una persona reconocible. La UI lo muestra con una etiqueta pequena "Ejemplo". */
export const TopicExample = z.object({
  persona: z.string().min(1),
  situation: z.string().min(1),
  /** Lenguaje llano, maximo 30 palabras, sin nombres de leyes ni numeros de articulo. */
  today: z.string().min(1).refine((v) => wordCount(v) <= 30, "today: maximo 30 palabras"),
  /** Lenguaje llano, maximo 30 palabras, sin nombres de leyes ni numeros de articulo. */
  proposal: z.string().min(1).refine((v) => wordCount(v) <= 30, "proposal: maximo 30 palabras"),
  takeaway: z.string().min(1),
  basis: ExampleBasis,
  sourceId: Id,
  /** Fuente primaria de la regla vigente ("Hoy"). Si falta, `today` dice "pendiente de verificar". */
  todaySourceId: Id.optional(),
  provisionVersionId: Id.optional(),
  calculation: z.string().min(1).optional(),
  amounts: z.array(TopicAmount).optional(),
  /**
   * Letra pequena al final de la tarjeta: nombres de leyes, articulos, version, marcador de OCR y fuentes.
   * `today` y `proposal` van en lenguaje llano y sin nombres de normas (docs/32, D-037).
   */
  legalNote: z.string().min(1).optional(),
});
export type TopicExample = z.infer<typeof TopicExample>;

// Frontmatter de content/topics/<slug>.mdx (ficha ciudadana de docs/09, lenguaje claro).
/** Nivel de impacto del tema (D-038): "alto" cuando cambia quien decide en el Estado, afecta a todas las personas, toca derechos fundamentales o el bolsillo de la mayoria de hogares. */
export const TOPIC_IMPACTS = ["alto", "medio"] as const;
export const TopicImpact = z.enum(TOPIC_IMPACTS);
export type TopicImpact = z.infer<typeof TopicImpact>;

export const TopicFrontmatter = z.object({
  id: Id,
  slug: Id,
  title: z.string().min(1),
  projectId: Id,
  provisionIds: z.array(Id).min(1),
  claimIds: z.array(Id).optional(),
  certainty: Certainty,
  editorialStatus: EditorialStatus,
  lastVerifiedAt: IsoDate,
  sourceIds: z.array(Id).min(1),
  /** Eje al que pertenece la ficha (D-034). */
  axis: TopicAxis,
  /** Orden dentro del eje: 1 = primero. */
  priority: z.number().int().positive(),
  question: z.string().min(1),
  /** Nivel de impacto con criterios explicitos (D-038). */
  impact: TopicImpact,
  /** Una frase con el criterio factual que justifica el nivel. */
  impactReason: z.string().min(1),
  /** 2 a 4 vinetas cortas con posibles escenarios concretos, atados al texto y redactados como posibilidad. */
  whyItMatters: z.array(z.string().min(1)).min(2).max(4),
  summary: z
    .string()
    .min(1)
    .refine((v) => v.trim().split(/\s+/).length <= 45, "summary: maximo 45 palabras"),
  profiles: z.array(TopicProfile).min(1),
  whoIsAffected: z.array(z.string().min(1)).min(1),
  whoIsNot: z.array(z.string().min(1)).min(1),
  examples: z.array(TopicExample),
  notMeaning: z.array(z.string().min(1)).min(1),
  pending: z.array(z.string().min(1)),
});
export type TopicFrontmatter = z.infer<typeof TopicFrontmatter>;
