import type { Certainty } from "@/content/schema";
import { CERTAINTY_LABELS } from "@/lib/labels";
import { CERTAINTY_EXPLAIN } from "@/lib/topic-status";

export function CertaintyLabel({ certainty }: { certainty: Certainty }) {
  return (
    <span
      title={CERTAINTY_EXPLAIN[certainty]}
      className="inline-flex items-center gap-1 rounded-full border border-line bg-surface2 px-2.5 py-0.5 text-xs text-muted"
    >
      <span className="sr-only">Grado de certeza: </span>
      {CERTAINTY_LABELS[certainty]}
    </span>
  );
}
