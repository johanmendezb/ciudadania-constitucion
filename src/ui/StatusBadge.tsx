import type { DerivedStatus } from "@/domain/status/derive";
import { formatStatusLabel } from "@/domain/status/derive";
import { Icon } from "./icons";

/** Estado derivado: icono + texto completo (quién, cuándo, qué falta). Nunca solo color. */
export function StatusBadge({ status }: { status: DerivedStatus }) {
  const inForce = status.inForce;
  return (
    <p
      className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-sm ${
        inForce ? "border-primary bg-primarysoft text-primaryink" : "border-cautionline bg-cautionsoft text-cautionink"
      }`}
    >
      <span className="mt-0.5 shrink-0"><Icon name={inForce ? "si" : "reloj"} size={18} /></span>
      <span>
        <strong>{inForce ? "Sanción y publicación registradas. " : "En trámite. "}</strong>
        {formatStatusLabel(status)}
      </span>
    </p>
  );
}
