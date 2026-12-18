import type { Source } from "@/content/schema";
import { formatDate } from "@/lib/format";

const OFFICIALITY: Record<Source["officiality"], string> = {
  official: "Fuente oficial",
  secondary: "Fuente secundaria",
  press: "Prensa",
};

export function SourceList({ sources }: { sources: Source[] }) {
  if (sources.length === 0) return <p>No hay fuentes registradas.</p>;
  return (
    <ul data-copy-skip className="space-y-3">
      {sources.map((s) => (
        <li key={s.id} id={s.id} className="rounded-xl border border-line bg-surface p-3">
          <a className="font-medium" href={s.url} rel="noopener noreferrer">
            {s.title}
          </a>
          <p className="text-sm text-muted">
            {s.publisher} · {OFFICIALITY[s.officiality]} · consultada el {formatDate(s.accessedAt)}
          </p>
          {s.notes ? <p className="text-sm text-muted">{s.notes}</p> : null}
        </li>
      ))}
    </ul>
  );
}
