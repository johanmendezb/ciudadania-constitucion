import type { Certainty } from "@/content/schema";
import { CERTAINTY_LABELS } from "@/lib/labels";

export function CertaintyLabel({ certainty }: { certainty: Certainty }) {
  return (
    <span className="inline-flex items-center gap-1 rounded border border-slate-400 bg-white px-2 py-0.5 text-xs text-slate-800">
      <span aria-hidden="true">🏷</span>
      <span className="sr-only">Grado de certeza: </span>
      {CERTAINTY_LABELS[certainty]}
    </span>
  );
}
