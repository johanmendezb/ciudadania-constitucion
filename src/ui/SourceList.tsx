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
    <ul className="space-y-3">
      {sources.map((s) => (
        <li key={s.id} id={s.id} className="rounded border border-slate-300 p-3">
          <a className="font-medium text-blue-900 underline" href={s.url} rel="noopener noreferrer">
            {s.title}
          </a>
          <p className="text-sm text-slate-700">
            {s.publisher} · {OFFICIALITY[s.officiality]} · consultada el {formatDate(s.accessedAt)}
          </p>
          {s.notes ? <p className="text-sm text-slate-700">{s.notes}</p> : null}
        </li>
      ))}
    </ul>
  );
}
