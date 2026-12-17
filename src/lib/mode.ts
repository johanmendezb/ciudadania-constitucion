/** Vista previa: muestra contenido en borrador. En produccion solo se muestra contenido publicado. */
export const isPreview = () => process.env.CONTENT_MODE === "preview";
