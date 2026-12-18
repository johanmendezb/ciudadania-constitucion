import { isPreview } from "@/lib/mode";

/** Linea fija, sin boton de cierre, que solo existe en builds de revision (CONTENT_MODE=preview). D-029. */
export function PreviewBanner() {
  if (!isPreview()) return null;
  return (
    <div
      role="region"
      aria-label="Borrador en revisión jurídica"
      className="sticky top-0 z-50 flex h-7 items-center justify-center border-b border-dangerline bg-dangersoft px-3 text-center text-xs font-semibold text-dangerink"
    >
      <span className="truncate">Borrador en revisión jurídica. No es una publicación. Contenido sin aprobar.</span>
    </div>
  );
}
