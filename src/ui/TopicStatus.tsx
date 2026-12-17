import type { Certainty } from "@/content/schema";
import type { Topic } from "@/content/topics";
import { INHERITED_NOTE, PENDING_LABELS, type CorporationKey, type LatestEvent } from "@/domain/status/derive";
import { formatDate } from "@/lib/format";
import { CERTAINTY_LABELS, CORPORATION_LABELS, EVENT_TYPE_LABELS } from "@/lib/labels";
import { CERTAINTY_EXPLAIN, describeProgress, mainProvisionRow, topicChip, topicProvisionStatuses } from "@/lib/topic-status";
import { Icon } from "./icons";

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
  const main = mainProvisionRow(rows);
  const chip = topicChip(topic);
  const KEYS: CorporationKey[] = ["joint_committees", "chamber", "senate"];
  const events = (r: (typeof rows)[number]) => (
    <ul className="space-y-1.5">
      {KEYS.map((k) => {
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
  );
  const certs = main ? KEYS.flatMap((k) => (main.status[k] ? [main.status[k]!.certainty] : [])) : [];
  const uniqueCerts = [...new Set(certs)];
  return (
    <section aria-labelledby="estado" className="space-y-3">
      <h2 id="estado" className="text-2xl font-semibold">¿En qué va en el Congreso?</h2>
      <p className="font-semibold">Todavía no es ley.</p>
      <p>{chip.text}.</p>
      {main && main.status.pending.length > 0 ? (
        <p>
          <strong>Lo que falta:</strong> {main.status.pending.map((s) => PENDING_LABELS[s]).join(", ")}.
        </p>
      ) : null}
      {uniqueCerts.length > 0 ? (
        <p className="text-sm text-muted">
          Qué tan seguro es el dato: {uniqueCerts.map((c) => CERTAINTY_LABELS[c].toLowerCase()).join("; ")}.
        </p>
      ) : null}
      <details className="card px-4 md:px-5">
        <summary className="py-2 font-medium">Ver el estado de cada artículo ({rows.length})</summary>
        <ul className="divide-y divide-line pb-2">
          {rows.map((r) => {
            const sum = describeProgress(r.status).text;
            return (
              <li key={r.id} className="space-y-1 py-3">
                <h3 className="font-serif text-base font-semibold">{r.label}</h3>
                <p className="text-sm">{sum}.</p>
                <details>
                  <summary className="py-1 text-sm font-medium">Ver detalle</summary>
                  <div className="space-y-2 pt-1 text-sm">
                    {events(r)}
                    {r.status.pending.length > 0 ? (
                      <p className="rounded-lg bg-cautionsoft px-3 py-2 text-cautionink">
                        <strong>Lo que falta:</strong> {r.status.pending.map((s) => PENDING_LABELS[s]).join(", ")}.
                      </p>
                    ) : null}
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      </details>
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
