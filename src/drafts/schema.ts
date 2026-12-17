import { z } from "zod";
import { Id } from "@/content/schema/common";

export const DocTypeSchema = z.enum(["observacion-ponentes", "derecho-peticion", "tutela", "accion-publica"]);

export const FieldKind = z.enum(["text", "textarea", "select", "multi", "date", "articles"]);

export const Field = z.object({
  id: z.string().regex(/^[a-z0-9_]+$/),
  label: z.string().min(1),
  /** Ayuda visible junto al campo: que poner y por que. */
  help: z.string().min(1),
  kind: FieldKind,
  required: z.boolean(),
  placeholder: z.string().optional(),
  options: z.array(z.object({ value: z.string(), label: z.string() })).optional(),
  /** Agrupa campos en la pantalla (p. ej. "Norma acusada"). */
  group: z.string().optional(),
  /** El texto lo escribe la persona con sus palabras (se marca como hecho aportado por ella). */
  userWords: z.boolean().default(false),
});
export type Field = z.infer<typeof Field>;

export const Section = z.object({
  id: z.string().regex(/^[a-z0-9_-]+$/),
  title: z.string().min(1),
  /** Texto con espacios {{campo}}, {{cite:ID_DE_FUENTE}} y espacios reservados ({{fecha}}, {{articulos}}...). */
  body: z.string().min(1),
  /** Seccion con hechos que aporta la persona; se rotula "Hechos aportados por ti". */
  userFacts: z.boolean().default(false),
  /** Se omite la seccion si alguno de estos campos esta vacio. */
  omitIfEmpty: z.array(z.string()).default([]),
  /** Que debe revisar la persona abogada en esta seccion (docs/31). */
  reviewNote: z.string().min(1),
});
export type Section = z.infer<typeof Section>;

export const Template = z.object({
  id: Id,
  docType: DocTypeSchema,
  title: z.string().min(1),
  summary: z.string().min(1),
  version: z.string().regex(/^\d+\.\d+\.\d+$/),
  editorialStatus: z.literal("legal_review"),
  gate: z.enum(["none", "tutela", "accion-publica"]),
  /** Bases juridicas: cada una enlaza una fuente del registro. */
  legalBasis: z.array(z.object({ label: z.string(), sourceId: Id })).min(1),
  /** Fuentes que el borrador siempre incluye (ademas de las de los articulos elegidos). */
  sourceIds: z.array(Id).min(1),
  /** Anexos y requisitos de fuente que la persona debe aportar o verificar. */
  sourceRequirements: z.array(z.string()).default([]),
  /** Avisos propios de la plantilla, mostrados antes de llenarla. */
  notices: z.array(z.string()).default([]),
  fields: z.array(Field).min(1),
  sections: z.array(Section).min(1),
  /** Para accion publica: posibles lineas de argumento por disposicion (docs/04 §7). */
  starters: z
    .array(
      z.object({
        id: Id,
        provisionId: Id,
        label: z.string(),
        question: z.string(),
        constitutionalNorms: z.string(),
        sourceIds: z.array(Id).min(1),
      }),
    )
    .default([]),
});
export type Template = z.infer<typeof Template>;
export type DocType = z.infer<typeof DocTypeSchema>;

export const EDITORIAL_MARK = "Plantilla pendiente de revisión jurídica";
export const DRAFT_NOTICE =
  "Borrador. No es asesoría jurídica. Revisa, completa y firma antes de presentar. La plataforma no radica nada por ti.";

/** Espacios reservados que llena el sistema (no son campos). */
export const BUILTIN_SLOTS = ["fecha", "version_texto", "articulos", "proyecto"] as const;
