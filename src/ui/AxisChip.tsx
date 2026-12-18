import { axisMeta, type AxisId } from "@/lib/axes";
import { Icon } from "./icons";

/** Etiqueta del eje con icono y texto (nunca solo color). */
export function AxisChip({ axis }: { axis: AxisId }) {
  const a = axisMeta(axis);
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-sm font-medium ${a.style.chip}`}>
      <Icon name={a.icon} size={16} />
      {a.short}
    </span>
  );
}

/** Insignia de impacto alto: icono y texto, tono neutro y firme. */
export function ImpactBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-surface px-2.5 py-0.5 text-sm font-semibold text-ink">
      <Icon name="impacto" size={16} />
      Impacto alto
    </span>
  );
}
