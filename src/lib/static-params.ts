/**
 * Con `output: "export"`, Next.js trata un generateStaticParams vacio como ausente y falla el build.
 * En produccion (sin contenido publicado) se devuelve un parametro marcador cuya pagina muestra
 * un estado vacio. Nunca se enlaza desde ninguna parte.
 */
export const PLACEHOLDER = "sin-contenido-publicado";

export function withPlaceholder<T extends Record<string, string>>(params: T[]): T[] {
  return params.length > 0 ? params : [{ slug: PLACEHOLDER, provisionId: PLACEHOLDER } as unknown as T];
}
