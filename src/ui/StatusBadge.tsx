import type { DerivedStatus } from "@/domain/status/derive";
import { formatStatusLabel } from "@/domain/status/derive";

/** Estado derivado: icono + texto completo (quién, cuándo, qué falta). Nunca solo color. */
export function StatusBadge({ status }: { status: DerivedStatus }) {
  const inForce = status.inForce;
  return (
    <p
      className={`rounded border-2 px-3 py-2 text-sm ${
        inForce ? "border-green-800 bg-green-50 text-green-950" : "border-amber-800 bg-amber-50 text-amber-950"
      }`}
    >
      <span aria-hidden="true" className="mr-1">{inForce ? "✔" : "⏳"}</span>
      <strong>{inForce ? "Sanción y publicación registradas. " : "En trámite. "}</strong>
      {formatStatusLabel(status)}
    </p>
  );
}
