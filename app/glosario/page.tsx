import type { Metadata } from "next";
import { getRegistry } from "@/content/loader";
import { getSourcesByIds } from "@/content/queries";
import { isPreview } from "@/lib/mode";
import { EmptyContent } from "@/ui/EmptyContent";

export const metadata: Metadata = { title: "Glosario" };

export default function GlossaryPage() {
  // Educacion general (no hechos del proyecto), pero se mantiene tras la misma puerta de vista previa por ahora.
  if (!isPreview()) return <EmptyContent />;
  const entries = [...getRegistry().glossary].sort((a, b) => a.term.localeCompare(b.term, "es"));
  const defined = entries.filter((e) => e.defined);
  const omitted = entries.filter((e) => !e.defined);
  return (
    <>
      <h1 className="text-2xl font-bold">Glosario</h1>
      <p>
        Términos usados en las fichas, explicados con lo que dicen los documentos del proyecto y, cuando hay fuente oficial,
        con enlace a ella. Un término sin fuente aparece al final como omitido.
      </p>
      <dl className="space-y-4">
        {defined.map((e) => (
          <div key={e.id} id={e.id} className="space-y-1">
            <dt className="font-semibold">{e.term}</dt>
            <dd>
              {e.definition}
              {e.sourceIds.length > 0 ? (
                <span className="block text-sm text-slate-700">
                  Fuente:{" "}
                  {getSourcesByIds(e.sourceIds).map((s) => (
                    <a key={s.id} className="text-blue-900 underline" href={s.url} rel="noopener noreferrer">{s.title}</a>
                  ))}
                </span>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>
      {omitted.length > 0 ? (
        <section aria-labelledby="omitidos" className="space-y-2">
          <h2 id="omitidos" className="text-xl font-semibold">Términos omitidos por falta de fuente</h2>
          <ul className="list-disc space-y-1 pl-6">
            {omitted.map((e) => (
              <li key={e.id}><strong>{e.term}:</strong> {e.definition}</li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
