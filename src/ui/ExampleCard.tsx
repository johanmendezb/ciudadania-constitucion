import type { ReactNode } from "react";
import { getRegistry } from "@/content/loader";
import { getSourcesByIds } from "@/content/queries";
import type { CitizenExample } from "@/lib/citizen";
import { formatDate } from "@/lib/format";
import { amountToCop, formatCop, formatQuantity } from "@/lib/units";
import { Icon, iconForPersona } from "./icons";

const BASIS: Record<CitizenExample["basis"], { label: string; note: string; warn: boolean }> = {
  "texto-oficial": { label: "Texto oficial", note: "El ejemplo se apoya en el texto que publicó el Congreso.", warn: false },
  "texto-ocr": {
    label: "Texto oficial leído por OCR",
    note: "El texto oficial se leyó con reconocimiento óptico (OCR). Las cifras se cotejan a mano con el PDF original. Verifica el número antes de usarlo.",
    warn: true,
  },
  prensa: {
    label: "Prensa",
    note: "El ejemplo se apoya en lo que reportó la prensa. Aún no tenemos el texto oficial. Puede cambiar.",
    warn: true,
  },
};

function Calculation({ value }: { value: unknown }): ReactNode {
  if (typeof value === "string") return <p className="whitespace-pre-line">{value}</p>;
  if (Array.isArray(value)) {
    return (
      <ol className="list-decimal space-y-1 pl-5">
        {value.map((v, i) => <li key={i}>{typeof v === "string" ? v : JSON.stringify(v)}</li>)}
      </ol>
    );
  }
  if (value && typeof value === "object") {
    return (
      <dl className="space-y-1">
        {Object.entries(value as Record<string, unknown>).map(([k, v]) => (
          <div key={k}>
            <dt className="text-sm font-semibold">{k}</dt>
            <dd><Calculation value={v} /></dd>
          </div>
        ))}
      </dl>
    );
  }
  return <p>{String(value)}</p>;
}

/** Tarjeta de ejemplo: lo central de la ficha. "Hoy" frente a "Con la reforma", conclusion resaltada y nota legal al pie. */
export function ExampleCard({
  example,
  gloss,
  headingLevel = 3,
}: {
  example: CitizenExample;
  gloss: (t: string) => ReactNode;
  headingLevel?: 3 | 4;
}) {
  const H = headingLevel === 3 ? "h3" : "h4";
  const basis = BASIS[example.basis];
  const source = getSourcesByIds([example.sourceId])[0];
  const todaySource = example.todaySourceId ? getSourcesByIds([example.todaySourceId])[0] : undefined;
  const legalNote = (example as { legalNote?: string }).legalNote;
  const reg = getRegistry();
  const pv = example.provisionVersionId ? reg.provisionVersions.find((x) => x.id === example.provisionVersionId) : undefined;
  const provision = pv ? reg.provisions.find((p) => p.id === pv.provisionId) : undefined;
  const project = provision ? reg.projects.find((p) => p.id === provision.projectId) : undefined;
  return (
    <article className="card overflow-hidden text-[15px] leading-[1.45] md:text-base md:leading-[1.6]">
      <header className="flex items-start gap-3 border-b border-line bg-surface2 p-3 md:p-5">
        <span className="grid h-10 w-10 shrink-0 md:h-12 md:w-12 place-items-center rounded-full bg-primarysoft text-primaryink">
          <Icon name={iconForPersona(example.persona)} size={26} />
        </span>
        <div className="space-y-1">
          <p>
            <span className="inline-block rounded-full bg-accentsoft px-2.5 py-0.5 text-sm font-semibold text-accentink">
              Ejemplo
            </span>
          </p>
          <H className="text-lg font-semibold md:text-xl">{gloss(example.persona)}</H>
          <p className="text-muted">{gloss(example.situation)}</p>
        </div>
      </header>
      <div className="grid gap-px bg-line md:grid-cols-2">
        <section aria-label="Hoy" className="space-y-1 bg-surface p-3 md:p-5">
          <p className="font-serif text-base font-bold md:text-lg text-muted">Hoy</p>
          <p className="md:text-lg md:leading-relaxed">{gloss(example.today)}</p>
        </section>
        <section aria-label="Con la reforma" className="space-y-1 bg-primarysoft p-3 md:p-5">
          <p className="font-serif text-base font-bold md:text-lg text-primaryink">Con la reforma</p>
          <p className="text-ink md:text-lg md:leading-relaxed">{gloss(example.proposal)}</p>
        </section>
      </div>
      {example.amounts && example.amounts.length > 0 ? (
        <div className="border-t border-line bg-surface px-3 py-2 text-sm md:px-5">
          <p className="font-semibold">En pesos de 2026</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5">
            {example.amounts.map((a) => (
              <li key={a.label}>
                {a.label}, {formatQuantity(a.value)} {a.unit} (≈ {formatCop(amountToCop(a.value, a.unit))})
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <div className="flex items-start gap-3 border-t border-accentline bg-accentsoft p-4 text-accentink md:p-5">
        <span className="mt-0.5 shrink-0"><Icon name="info" size={22} /></span>
        <p className="font-semibold">{gloss(example.takeaway)}</p>
      </div>
      <div className="divide-y divide-line border-t border-line">
        {example.calculation !== undefined && example.calculation !== null ? (
          <details className="group px-3 md:px-5">
            <summary className="flex items-center gap-2 py-2 font-medium"><Icon name="calculo" size={18} />Ver el cálculo</summary>
            <div className="space-y-2 pb-4 text-sm"><Calculation value={example.calculation} /></div>
          </details>
        ) : null}
        <details data-copy-skip className="group px-3 md:px-5">
          <summary className="flex items-center gap-2 py-2 font-medium"><Icon name="libro" size={18} />Fuente</summary>
          <div className="space-y-2 pb-4 text-sm">
            <p><strong>Base del ejemplo.</strong> {basis.label}.</p>
            <p
              className={`rounded-lg border p-2 ${basis.warn ? "border-cautionline bg-cautionsoft text-cautionink" : "border-line bg-surface2 text-muted"}`}
            >
              {basis.warn ? <Icon name="alerta" size={16} /> : null} {basis.note}
            </p>
            {source ? (
              <p>
                <a href={source.url} rel="noopener noreferrer">{source.title}</a>
                <span className="block text-muted">{source.publisher} · consultada el {formatDate(source.accessedAt)}</span>
              </p>
            ) : (
              <p>Fuente: {example.sourceId}</p>
            )}
            {todaySource ? (
              <p>
                <strong>Regla de hoy.</strong>{" "}
                <a href={todaySource.url} rel="noopener noreferrer">{todaySource.title}</a>
                <span className="block text-muted">{todaySource.publisher} · consultada el {formatDate(todaySource.accessedAt)}</span>
              </p>
            ) : null}
            {pv && project && provision ? (
              <p>
                <a href={`/proyectos/${project.slug}/articulos/${provision.id}/`}>Ver el artículo {pv.articleNumber} y su texto exacto</a>
              </p>
            ) : null}
          </div>
        </details>
      </div>
      {legalNote ? <p className="border-t border-line bg-surface2 px-3 py-2 text-xs text-muted md:px-5">{legalNote}</p> : null}
    </article>
  );
}
