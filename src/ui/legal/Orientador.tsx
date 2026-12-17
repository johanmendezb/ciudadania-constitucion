"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { evaluateDocumentGate, evaluateLegalPath, VERDICT_LABELS, type Answers, type DocType } from "@/domain/legal-paths";
import type { OrientadorContent } from "@/domain/legal-paths/content";

export type OrientadorSource = { id: string; title: string; url: string };

type Props = {
  content: OrientadorContent;
  inForce: boolean;
  demandableCount: number;
  sources: Record<string, OrientadorSource>;
};

function Radios<T extends string>({
  legend, name, options, value, onChange,
}: { legend: string; name: string; options: Array<{ id: T; label: string; hint?: string }>; value: T | undefined; onChange: (v: T) => void }) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-lg font-semibold">{legend}</legend>
      {options.map((o) => (
        <label key={o.id} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-line bg-surface p-3 has-[:checked]:border-primary has-[:checked]:bg-primarysoft">
          <input type="radio" name={name} value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} className="mt-1 h-5 w-5" />
          <span>
            <span className="font-medium">{o.label}</span>
            {o.hint ? <span className="block text-sm text-muted">{o.hint}</span> : null}
          </span>
        </label>
      ))}
    </fieldset>
  );
}

export function Orientador({ content, inForce, demandableCount, sources }: Props) {
  const uid = useId();
  const [answers, setAnswers] = useState<Answers>({});
  const set = (patch: Answers) => setAnswers((a) => ({ ...a, ...patch }));
  const setGoal = (goal: NonNullable<Answers["goal"]>) => setAnswers({ goal });
  const result = evaluateLegalPath(answers, { inForce });
  const leaf = content.leaves[result.leafId];
  const showConcrete = answers.goal === "tutela";
  const showMotive = answers.goal === "norma";
  const showExact = answers.goal === "norma" && answers.motive === "contradiccion" && inForce;
  const tone =
    result.verdict === "posible_ruta" ? "border-primary bg-primarysoft"
    : result.verdict === "no_adecuada" ? "border-cautionline bg-cautionsoft"
    : "border-line bg-surface2";
  const icon = result.verdict === "posible_ruta" ? "✓" : result.verdict === "no_adecuada" ? "!" : "?";

  return (
    <section aria-labelledby={`${uid}-h`} className="space-y-5">
      <h2 id={`${uid}-h`} className="text-2xl font-semibold">{content.heading}</h2>
      <p>{content.intro}</p>
      <Radios legend="Elige lo que más se parece a tu situación" name={`${uid}-goal`} options={content.goals} value={answers.goal} onChange={setGoal} />
      {showConcrete ? (
        <Radios legend={content.questions.concrete.legend} name={`${uid}-c`} options={content.questions.concrete.options as Array<{ id: "concreta" | "general" | "no-se"; label: string }>} value={answers.concrete} onChange={(v) => set({ concrete: v })} />
      ) : null}
      {showMotive ? (
        <Radios legend={content.questions.motive.legend} name={`${uid}-m`} options={content.questions.motive.options as Array<{ id: "desacuerdo" | "contradiccion" | "jep" | "no-se"; label: string }>} value={answers.motive} onChange={(v) => set({ motive: v, exactText: undefined })} />
      ) : null}
      {showExact ? (
        <Radios legend={content.questions.exact.legend} name={`${uid}-e`} options={content.questions.exact.options as Array<{ id: "si" | "no"; label: string }>} value={answers.exactText} onChange={(v) => set({ exactText: v })} />
      ) : null}

      <div role="status" aria-live="polite" className={`space-y-3 rounded-2xl border-2 p-5 ${tone}`} data-testid="orientador-result" data-leaf={result.leafId} data-verdict={result.verdict} data-blocked={result.blocked ? "si" : "no"}>
        <p className="text-sm font-semibold uppercase tracking-wide">
          <span aria-hidden="true">{icon} </span>
          {VERDICT_LABELS[result.verdict]}
        </p>
        <h3 className="text-xl font-semibold">{leaf.title}</h3>
        {leaf.explanation.map((p) => <p key={p}>{p}</p>)}
        {leaf.warning ? <p className="font-semibold">{leaf.warning}</p> : null}
        {leaf.sourceIds.length > 0 ? (
          <p className="text-sm">
            Fuentes:{" "}
            {leaf.sourceIds.map((id, i) => (
              <span key={id}>
                {i > 0 ? "; " : ""}
                <a href={sources[id]?.url ?? "#"} rel="noopener noreferrer">{sources[id]?.title ?? id}</a>
              </span>
            ))}
          </p>
        ) : null}
        {result.routes.length > 0 ? (
          <div className="space-y-2">
            <p className="font-semibold">{result.blocked ? "Lo que sí puedes hacer" : "Borradores que puedes preparar"}</p>
            <ul className="grid gap-3 md:grid-cols-2">
              {result.routes.map((r) => (
                <RouteCard key={r} doc={r} content={content} inForce={inForce} demandableCount={demandableCount} />
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function RouteCard({ doc, content, inForce, demandableCount }: { doc: DocType; content: OrientadorContent; inForce: boolean; demandableCount: number }) {
  const gate = evaluateDocumentGate(doc, { inForce, demandableCount });
  const info = content.routes[doc]!;
  return (
    <li className="rounded-xl border border-line bg-surface p-4">
      <p className="font-semibold">{info.label}</p>
      <p className="text-sm text-muted">{info.description}</p>
      {gate.enabled || doc === "tutela" ? (
        <Link href={`/documentos/${doc}/`} className="mt-2 inline-flex min-h-11 items-center font-medium">Abrir</Link>
      ) : (
        <p className="mt-2 text-sm font-medium">No disponible ahora: {content.documentGates[gate.reason ?? ""] ?? ""}</p>
      )}
    </li>
  );
}
