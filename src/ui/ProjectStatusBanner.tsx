import { getRegistry } from "@/content/loader";
import { deriveProjectStatus } from "@/domain/status/derive";
import { formatDate } from "@/lib/format";
import { isPreview } from "@/lib/mode";
import { Icon } from "./icons";

/** Aviso global: fecha de corte de la investigacion y "no es ley vigente" mientras ningun proyecto este vigente. */
export function ProjectStatusBanner() {
  const reg = getRegistry();
  const cutoff = reg.projects.map((p) => p.researchCutoff).sort().at(-1);
  const anyInForce = reg.projects.some((p) => deriveProjectStatus(p.id, reg.events).inForce);
  return (
    <div role="region" aria-label="Aviso general" className="border-b border-cautionline bg-cautionsoft px-4 py-2 text-sm text-cautionink">
      <div className="mx-auto flex max-w-5xl items-start gap-2">
        <span className="mt-0.5 shrink-0"><Icon name="info" size={18} /></span>
        <p>
          <strong>Sitio informativo, no es asesoría jurídica.</strong>{" "}
          {anyInForce
            ? "Verifica la vigencia específica de cada norma en la fuente oficial."
            : "No es ley vigente: un proyecto de ley en trámite no es norma vigente."}{" "}
          <span className="hidden sm:inline">El estado se muestra por cámara, con fecha y con lo que falta.</span>
          {cutoff ? ` Corte de la investigación: ${formatDate(cutoff)}.` : null}
          {isPreview() ? <span className="hidden sm:inline"> Modo vista previa: se muestra contenido en borrador.</span> : null}
        </p>
      </div>
    </div>
  );
}
