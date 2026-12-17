import { getRegistry } from "@/content/loader";
import { deriveProjectStatus } from "@/domain/status/derive";
import { formatDate } from "@/lib/format";
import { isPreview } from "@/lib/mode";

/** Aviso global: fecha de corte de la investigacion y "no es ley vigente" mientras ningun proyecto este vigente. */
export function ProjectStatusBanner() {
  const reg = getRegistry();
  const cutoff = reg.projects.map((p) => p.researchCutoff).sort().at(-1);
  const anyInForce = reg.projects.some((p) => deriveProjectStatus(p.id, reg.events).inForce);
  return (
    <div role="region" aria-label="Aviso general" className="border-b-2 border-amber-800 bg-amber-100 px-4 py-3 text-sm text-amber-950">
      <p>
        <span aria-hidden="true">⚠ </span>
        <strong>Sitio informativo, no es asesoría jurídica.</strong>{" "}
        {anyInForce
          ? "Verifique la vigencia específica de cada norma en la fuente oficial."
          : "No es ley vigente: un proyecto de ley en trámite no es norma vigente."}{" "}
        El estado de cada proyecto se muestra por cámara, con fecha y con lo que falta.
      </p>
      {cutoff ? <p className="mt-1">Corte de la investigación: {formatDate(cutoff)}.</p> : null}
      {isPreview() ? (
        <p className="mt-1">
          <strong>Modo vista previa:</strong> se muestra contenido en borrador y de ejemplo ficticio.
        </p>
      ) : null}
    </div>
  );
}
