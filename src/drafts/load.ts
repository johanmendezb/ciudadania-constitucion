import fs from "node:fs";
import path from "node:path";
import { ContentValidationError, getRegistry } from "@/content/loader";
import { Template, DocTypeSchema, type DocType } from "./schema";

const TEMPLATE_FILES: Record<DocType, string> = {
  "observacion-ponentes": "observacion-ponentes.json",
  "derecho-peticion": "derecho-peticion.json",
  tutela: "tutela.json",
  "accion-publica": "accion-publica.json",
};

export const DOC_TYPE_IDS = DocTypeSchema.options;

export function readTemplateRaw(docType: DocType, root: string = path.join(process.cwd(), "content")): unknown {
  return JSON.parse(fs.readFileSync(path.join(root, "templates", TEMPLATE_FILES[docType]), "utf8"));
}

/** Plantilla validada con Zod (sin comprobar fuentes; eso lo hace validateTemplateCitations). */
export function loadTemplate(docType: DocType, root?: string): Template {
  const r = Template.safeParse(readTemplateRaw(docType, root));
  if (!r.success) {
    throw new ContentValidationError(r.error.issues.map((i) => `template ${docType}: ${i.path.join(".")}: ${i.message}`));
  }
  if (r.data.docType !== docType) throw new ContentValidationError([`template ${docType}: docType no coincide`]);
  return r.data;
}

export function loadAllTemplates(root?: string): Template[] {
  return DOC_TYPE_IDS.map((d) => loadTemplate(d, root));
}

/** Ids de todas las fuentes del registro completo (no filtrado por modo). */
export function knownSourceIds(): Set<string> {
  return new Set(getRegistry().sources.map((s) => s.id));
}
