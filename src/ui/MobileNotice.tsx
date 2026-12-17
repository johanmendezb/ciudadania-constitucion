import { getRegistry } from "@/content/loader";
import { deriveProjectStatus } from "@/domain/status/derive";
import { formatDate } from "@/lib/format";
import { isPreview } from "@/lib/mode";
import { Icon } from "./icons";

/**
 * Aviso unico y compacto para pantallas pequenas (sustituye al aviso de borrador y al de sitio informativo,
 * que en escritorio siguen separados). Una linea corta siempre visible y el texto completo en un desplegable.
 */
export function MobileNotice() {
  const reg = getRegistry();
  const cutoff = reg.projects.map((p) => p.researchCutoff).sort().at(-1);
  const anyInForce = reg.projects.some((p) => deriveProjectStatus(p.id, reg.events).inForce);
  const preview = isPreview();
  const tone = preview ? "border-dangerline bg-dangersoft text-dangerink" : "border-cautionline bg-cautionsoft text-cautionink";
  return (
    <div role="region" aria-label="Avisos del sitio" className={`sticky top-0 z-50 border-b-2 px-4 py-1.5 text-sm sm:hidden ${tone}`}>
      <details>
        <summary className="flex cursor-pointer items-center gap-2 font-semibold">
          <Icon name={preview ? "alerta" : "info"} size={18} />
          <span>
            {preview ? "Borrador. " : "Informativo. "}
            {anyInForce ? "Verifica vigencia." : "No es ley vigente."}
            <span className="ml-1 underline">Más info</span>
          </span>
        </summary>
        <div className="space-y-1 pb-2 pt-1 font-normal">
          {preview ? <p><strong>Borrador en revisión jurídica.</strong> No es una publicación. Contenido sin aprobar.</p> : null}
          <p>
            <strong>Sitio informativo, no es asesoría jurídica.</strong>{" "}
            {anyInForce
              ? "Verifica la vigencia específica de cada norma en la fuente oficial."
              : "No es ley vigente: un proyecto de ley en trámite no es norma vigente."}
            {cutoff ? ` Corte de la investigación: ${formatDate(cutoff)}.` : null}
          </p>
        </div>
      </details>
    </div>
  );
}
