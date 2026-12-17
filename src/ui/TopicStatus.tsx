import type { Certainty } from "@/content/schema";
import type { Topic } from "@/content/topics";
import { INHERITED_NOTE, PENDING_LABELS, type CorporationKey, type LatestEvent } from "@/domain/status/derive";
import { formatDate } from "@/lib/format";
import { CERTAINTY_LABELS, CORPORATION_LABELS, EVENT_TYPE_LABELS } from "@/lib/labels";
import { CERTAINTY_EXPLAIN, topicChip, topicProvisionStatuses } from "@/lib/topic-status";
import { Icon } from "./icons";
import { StatusChip } from "./StatusChip";

function describe(key: CorporationKey, ev: LatestEvent | null): string {
  const who = CORPORATION_LABELS[key];
  if (!ev) return `Sin votación registrada en ${who}.`;
  const when = formatDate(ev.date);
  return ev.eventType === "approved"
    ? `Aprobado por ${who} el ${when}.`
    : `${EVENT_TYPE_LABELS[ev.eventType]} (${who}) el ${when}.`;
}

/** Estado en palabras sencillas: quien voto que, cuando, que falta, y que significa cada grado de certeza. */
export function TopicStatus({ topic }: { topic: Topic }) {
  const rows = topicProvisionStatuses(topic);
  const used = new Set<Certainty>();
  for (const r of rows) {
    for (const k of ["joint_committees", "chamber", "senate"] as CorporationKey[]) {
      const c = r.status[k]?.certainty;
      if (c) used.add(c);
    }
  }
  return (
    <section aria-labelledby="estado" className="space-y-4">
      <h2 id="estado" className="text-2xl font-semibold">¿En qué va?</h2>
      <p className="flex flex-wrap items-center gap-3">
        <StatusChip chip={topicChip(topic)} />
        <span className="font-semibold">Todavía no es ley.</span>
      </p>
      <div className="space-y-4">
        {rows.map((r) => (
          <div key={r.id} className="card space-y-2 p-4 md:p-5">
            {rows.length > 1 ? <h3 className="font-serif text-lg font-semibold">{r.label}</h3> : null}
            <ul className="space-y-1.5">
              {(["joint_committees", "chamber", "senate"] as CorporationKey[]).map((k) => {
                const ev = r.status[k];
                return (
                  <li key={k} className="flex items-start gap-2">
                    <span className={`mt-1 shrink-0 ${ev ? "text-primaryink" : "text-muted"}`}>
                      <Icon name={ev ? "si" : "no"} size={18} />
                    </span>
                    <span>
                      {describe(k, ev)}
                      {ev ? <span className="text-sm text-muted"> ({CERTAINTY_LABELS[ev.certainty]})</span> : null}
                      {ev?.inheritedFromProject ? <span className="block text-sm text-muted">{INHERITED_NOTE}</span> : null}
                      {ev?.discrepancyNote ? <span className="block text-sm text-cautionink">Ojo: {ev.discrepancyNote}</span> : null}
                    </span>
                  </li>
                );
              })}
            </ul>
            {r.status.pending.length > 0 ? (
              <p className="rounded-lg bg-cautionsoft px-3 py-2 text-cautionink">
                <strong>Lo que falta:</strong> {r.status.pending.map((s) => PENDING_LABELS[s]).join(", ")}.
              </p>
            ) : null}
          </div>
        ))}
      </div>
      {used.size > 0 ? (
        <details className="card px-4 md:px-5">
          <summary className="flex items-center gap-2 py-2 font-medium"><Icon name="info" size={18} />¿Qué tan seguro es cada dato?</summary>
          <ul className="space-y-2 pb-4 text-sm">
            {[...used].map((c) => (
              <li key={c}><strong>{CERTAINTY_LABELS[c]}.</strong> {CERTAINTY_EXPLAIN[c]}</li>
            ))}
          </ul>
        </details>
      ) : null}
    </section>
  );
}
