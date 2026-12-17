import { isPreview } from "@/lib/mode";
import { Icon } from "./icons";

/** Aviso fijo, sin boton de cierre, que solo existe en builds de revision (CONTENT_MODE=preview). */
export function PreviewBanner() {
  if (!isPreview()) return null;
  return (
    <div
      role="region"
      aria-label="Borrador en revisión jurídica"
      className="sticky top-0 z-50 flex items-center justify-center gap-2 border-b-2 border-dangerline bg-dangersoft px-4 py-2 text-center text-sm font-semibold text-dangerink"
    >
      <Icon name="alerta" size={18} />
      <span>Borrador en revisión jurídica. No es una publicación. Contenido sin aprobar.</span>
    </div>
  );
}
