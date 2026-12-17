import { z } from "zod";
import { EditorialStatus, Id } from "./common";

// Disposicion estable a traves de versiones (la numeracion cambia)
export const Provision = z.object({
  id: Id,
  projectId: Id,
  topicIds: z.array(Id),
  label: z.string(),
});
export type Provision = z.infer<typeof Provision>;

export const ProvisionVersion = z.object({
  id: Id,
  provisionId: Id,
  legislativeVersionId: Id,
  articleNumber: z.string(),
  heading: z.string().optional(),
  fullText: z.string().nullable(),
  plainSummary: z.string().optional(),
  changesFromPrevious: z.string().optional(),
  sourceId: Id,
  sourceLocator: z.string().optional(),
  /** Como se obtuvo fullText: capa de texto del PDF oficial o reconocimiento optico (OCR, pendiente de cotejo manual). */
  textOrigin: z.enum(["native_pdf", "ocr"]).optional(),
  verificationStatus: z.enum(["verified", "pending", "discrepancy"]),
  editorialStatus: EditorialStatus,
});
export type ProvisionVersion = z.infer<typeof ProvisionVersion>;

// Formato de archivo en content/provisions/<proyecto>/*.json
export const ProvisionFile = z.object({
  provision: Provision,
  versions: z.array(ProvisionVersion),
});
export type ProvisionFile = z.infer<typeof ProvisionFile>;
