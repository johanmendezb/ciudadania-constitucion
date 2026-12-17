import type { TopicChip } from "@/lib/topic-status";
import { Icon } from "./icons";

const TONE: Record<TopicChip["tone"], string> = {
  pending: "border-cautionline bg-cautionsoft text-cautionink",
  warn: "border-dangerline bg-dangersoft text-dangerink",
  ok: "border-primary bg-primarysoft text-primaryink",
};

/** Estado corto con icono y texto (nunca solo color). */
export function StatusChip({ chip }: { chip: TopicChip }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium ${TONE[chip.tone]}`}>
      <Icon name={chip.tone === "warn" ? "alerta" : chip.tone === "ok" ? "si" : "reloj"} size={16} />
      {chip.text}
    </span>
  );
}
