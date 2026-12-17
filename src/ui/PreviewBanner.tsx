import { isPreview } from "@/lib/mode";

/** Aviso fijo, sin boton de cierre, que solo existe en builds de revision (CONTENT_MODE=preview). */
export function PreviewBanner() {
  if (!isPreview()) return null;
  return (
    <div
      role="region"
      aria-label="Borrador en revisión jurídica"
      className="sticky top-0 z-50 border-b-4 border-red-900 bg-red-100 px-4 py-3 text-center text-base font-bold text-red-950"
    >
      Borrador en revisión jurídica. No es una publicación. Contenido sin aprobar.
    </div>
  );
}
