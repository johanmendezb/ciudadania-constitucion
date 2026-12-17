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
  today: z.string().min(1),
  proposal: z.string().min(1),
  takeaway: z.string().min(1),
  basis: ExampleBasis,
  sourceId: Id,
  /** Fuente primaria de la regla vigente ("Hoy"). Si falta, `today` dice "pendiente de verificar". */
  todaySourceId: Id.optional(),
  provisionVersionId: Id.optional(),
  calculation: z.string().min(1).optional(),
  amounts: z.array(TopicAmount).optional(),
});
export type TopicExample = z.infer<typeof TopicExample>;

// Frontmatter de content/topics/<slug>.mdx (ficha ciudadana de docs/09, lenguaje claro).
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
