"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  evaluateDocumentGate, evaluateTutelaGate, validateCargo, type DocType, type TutelaAnswers, type TutelaReason,
} from "@/domain/legal-paths";
import { buildDraft, type ArticleInfo, type Draft } from "@/drafts/build";
import type { DocumentContext } from "@/drafts/context";
import { markdownToDocxBlob } from "@/drafts/docx-export";
import { markdownToPrintHtml, parseMarkdown } from "@/drafts/markdown";
import { DRAFT_NOTICE, EDITORIAL_MARK, type Field, type Template } from "@/drafts/schema";
import { summaryFromSearch, type SimulatorSummary } from "@/drafts/summary";

type Props = {
  template: Template;
  ctx: DocumentContext;
  gateTexts: Record<string, string>;
  tutelaReasons: Record<string, string>;
  routeLabels: Record<string, string>;
};

const inputCls = "min-h-11 w-full rounded-lg border border-line bg-surface p-2";
const btnCls = "inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-5 font-medium text-onprimary disabled:cursor-not-allowed disabled:opacity-50";
const btn2Cls = "inline-flex min-h-11 items-center justify-center rounded-full border border-line bg-surface px-5 font-medium disabled:cursor-not-allowed disabled:opacity-50";

function localToday(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function download(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function tutelaFrom(v: Record<string, string>): TutelaAnswers {
  return {
    scope: (v.alcance || undefined) as TutelaAnswers["scope"],
    facts: v.hechos, right: v.derecho, responsible: v.responsable,
    timing: (v.actualidad || undefined) as TutelaAnswers["timing"],
    otherMeans: (v.otros_medios || undefined) as TutelaAnswers["otherMeans"],
    otherMeansWhy: v.otros_medios_porque,
    irreparable: (v.perjuicio || undefined) as TutelaAnswers["irreparable"],
    immediacy: (v.inmediatez || undefined) as TutelaAnswers["immediacy"],
    immediacyWhy: v.inmediatez_porque, evidence: v.pruebas, request: v.pretension,
  };
}

export function DocumentBuilder({ template, ctx, gateTexts, tutelaReasons, routeLabels }: Props) {
  const doc = template.docType as DocType;
  const [values, setValues] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [text, setText] = useState<string | null>(null);
  const [draftInfo, setDraftInfo] = useState<Draft | null>(null);
  const [error, setError] = useState<string | null>(null);

  // El simulador puede enlazar con ?temas=&pv=: se preselecciona, nada se guarda.
  useEffect(() => {
    const s: SimulatorSummary = summaryFromSearch(window.location.search);
    const next: Record<string, string> = {};
    for (const o of ctx.options) {
      const byPv = o.versions.find((v) => s.provisionVersionIds.includes(v.provisionVersionId));
      if (byPv) next[o.provisionId] = byPv.provisionVersionId;
      else if (o.topicSlugs.some((t) => s.topicSlugs.includes(t))) next[o.provisionId] = o.defaultProvisionVersionId;
    }
    if (Object.keys(next).length > 0) setSelected(next);
  }, [ctx.options]);

  const set = (id: string, v: string) => setValues((x) => ({ ...x, [id]: v }));
  const tutelaGate = useMemo(() => evaluateTutelaGate(tutelaFrom(values)), [values]);
  const gate = evaluateDocumentGate(doc, {
    inForce: ctx.inForce, demandableCount: ctx.demandable.length, tutela: tutelaFrom(values),
  });
  const cargo = useMemo(() => (doc === "accion-publica" ? validateCargo(values) : null), [doc, values]);

  const articles: ArticleInfo[] = ctx.options.flatMap((o) => {
    const pvId = selected[o.provisionId];
    const a = o.versions.find((v) => v.provisionVersionId === pvId);
    return a ? [a] : [];
  });

  const needsArticles = template.fields.some((f) => f.kind === "articles" && f.required);
  const missingFields = template.fields.filter((f) => f.required && f.kind !== "articles" && (values[f.id] ?? "").trim() === "");
  const ready =
    gate.enabled && (!needsArticles || articles.length > 0) && missingFields.length === 0 && (cargo ? cargo.canGenerate : true);

  function generate() {
    setError(null);
    try {
      const d = buildDraft({
        template, values, articles, sources: ctx.sources, date: localToday(), projectTitle: ctx.projectTitle,
      });
      setDraftInfo(d);
      setText(d.markdown);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const blockedBox = (reason: string) => (
    <div role="alert" className="space-y-3 rounded-2xl border-2 border-cautionline bg-cautionsoft p-5" data-testid="gate-blocked" data-reason={reason}>
      <h2 className="text-xl font-semibold">Este documento no está disponible ahora</h2>
      <p>{gateTexts[reason] ?? ""}</p>
      {gate.alternatives.length > 0 ? (
        <div>
          <p className="font-semibold">Lo que sí puedes preparar:</p>
          <ul className="list-disc pl-6">
            {gate.alternatives.map((a) => (
              <li key={a}><Link href={`/documentos/${a}/`}>{routeLabels[a] ?? a}</Link></li>
            ))}
          </ul>
        </div>
      ) : null}
      <p><Link href="/rutas-ciudadanas/">Volver al orientador de rutas</Link></p>
    </div>
  );

  // Acción pública: sin formulario mientras la puerta esté cerrada.
  if (doc === "accion-publica" && !gate.enabled) return <div className="space-y-4">{header()}{blockedBox(gate.reason ?? "en-tramite")}</div>;
  if (doc === "observacion-ponentes" && !gate.enabled) return <div className="space-y-4">{header()}{blockedBox(gate.reason ?? "ya-vigente")}</div>;

  function header() {
    return (
      <>
        <p className="inline-block rounded-full border border-cautionline bg-cautionsoft px-3 py-1 text-sm font-semibold text-cautionink" data-testid="editorial-mark">
          {EDITORIAL_MARK}
        </p>
        <p className="text-sm text-muted">{DRAFT_NOTICE}</p>
        {template.notices.map((n) => <p key={n} className="rounded-lg bg-surface2 p-3 text-sm">{n}</p>)}
      </>
    );
  }

  const groups: Array<{ name: string | undefined; fields: Field[] }> = [];
  for (const f of template.fields) {
    const last = groups[groups.length - 1];
    if (last && last.name === f.group) last.fields.push(f);
    else groups.push({ name: f.group, fields: [f] });
  }

  function renderField(f: Field) {
    const id = `f-${f.id}`;
    const describedBy = `${id}-help`;
    const common = { id, "aria-describedby": describedBy, "aria-required": f.required || undefined };
    let control: React.ReactNode;
    if (f.kind === "articles") {
      control = (
        <div className="space-y-2" role="group" aria-labelledby={`${id}-l`}>
          {ctx.options.map((o) => {
            const on = o.provisionId in selected;
            return (
              <div key={o.provisionId} className="rounded-lg border border-line p-2">
                <label className="flex min-h-11 items-center gap-3">
                  <input type="checkbox" className="h-5 w-5" checked={on} onChange={(e) =>
                    setSelected((s) => {
                      const n = { ...s };
                      if (e.target.checked) n[o.provisionId] = o.defaultProvisionVersionId; else delete n[o.provisionId];
                      return n;
                    })} />
                  <span>{o.label}</span>
                </label>
                {on ? (
                  <label className="ml-8 block text-sm">
                    Versión del texto
                    <select className={inputCls} value={selected[o.provisionId]} onChange={(e) => setSelected((s) => ({ ...s, [o.provisionId]: e.target.value }))}>
                      {o.versions.map((v) => (
                        <option key={v.provisionVersionId} value={v.provisionVersionId}>
                          Art. {v.articleNumber}: {v.versionStageLabel}{v.ocr ? " (OCR)" : ""}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : null}
              </div>
            );
          })}
        </div>
      );
    } else if (f.kind === "textarea") {
      control = <textarea {...common} rows={5} className={inputCls} placeholder={f.placeholder} value={values[f.id] ?? ""} onChange={(e) => set(f.id, e.target.value)} />;
    } else if (f.kind === "select") {
      control = (
        <select {...common} className={inputCls} value={values[f.id] ?? ""} onChange={(e) => set(f.id, e.target.value)}>
          <option value="">Elige una opción</option>
          {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      );
    } else if (f.kind === "multi") {
      const cur = (values[f.id] ?? "").split(",").filter(Boolean);
      control = (
        <div role="group" aria-labelledby={`${id}-l`} className="space-y-1">
          {f.options?.map((o) => (
            <label key={o.value} className="flex min-h-11 items-start gap-3">
              <input type="checkbox" className="mt-1 h-5 w-5" checked={cur.includes(o.value)} onChange={(e) =>
                set(f.id, (e.target.checked ? [...cur, o.value] : cur.filter((x) => x !== o.value)).join(","))} />
              <span>{o.label}</span>
            </label>
          ))}
        </div>
      );
    } else {
      control = <input {...common} type={f.kind === "date" ? "date" : "text"} className={inputCls} placeholder={f.placeholder} value={values[f.id] ?? ""} onChange={(e) => set(f.id, e.target.value)} />;
    }
    const labelEl = f.kind === "articles" || f.kind === "multi"
      ? <span id={`${id}-l`} className="font-semibold">{f.label}{f.required ? " (obligatorio)" : ""}</span>
      : <label htmlFor={id} className="font-semibold">{f.label}{f.required ? " (obligatorio)" : ""}</label>;
    return (
      <div key={f.id} className="space-y-1">
        {labelEl}
        <p id={describedBy} className="text-sm text-muted">{f.help}</p>
        {control}
      </div>
    );
  }

  const starters = template.starters;
  return (
    <div className="space-y-6">
      {header()}
      {doc === "accion-publica" ? (
        <section className="space-y-3 rounded-xl border border-line p-4" aria-labelledby="starters-h">
          <h2 id="starters-h" className="text-xl font-semibold">Puntos de partida para un cargo</h2>
          <p className="text-sm text-muted">Posible línea de argumento, no conclusión. Son preguntas de investigación jurídica; no afirman que ninguna norma sea inconstitucional.</p>
          <ul className="space-y-2">
            {starters.map((s) => (
              <li key={s.id} className="rounded-lg bg-surface2 p-3">
                <p className="font-semibold">{s.label} <span className="text-sm font-normal text-muted">(posible línea de argumento, no conclusión)</span></p>
                <p>{s.question}</p>
                <p className="text-sm text-muted">Norma constitucional de referencia: {s.constitutionalNorms}</p>
              </li>
            ))}
          </ul>
          {ctx.demandable.length > 0 ? (
            <label className="block">
              <span className="font-semibold">Cargar el texto de una disposición con publicación oficial</span>
              <select className={inputCls} defaultValue="" onChange={(e) => {
                const d = ctx.demandable.find((x) => x.provisionVersionId === e.target.value);
                if (!d) return;
                setValues((v) => ({ ...v, norma_identificacion: `${d.label}, artículo ${d.articleNumber}`, norma_texto: d.fullText }));
              }}>
                <option value="">Elige una disposición</option>
                {ctx.demandable.map((d) => <option key={d.provisionVersionId} value={d.provisionVersionId}>{d.label} (art. {d.articleNumber})</option>)}
              </select>
            </label>
          ) : null}
        </section>
      ) : null}

      <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); generate(); }}>
        {groups.map((g, i) => (
          <fieldset key={i} className="space-y-4 rounded-xl border border-line p-4">
            {g.name ? <legend className="px-2 text-lg font-semibold">{g.name}</legend> : null}
            {g.fields.map(renderField)}
          </fieldset>
        ))}

        {doc === "tutela" ? (
          <div role="status" aria-live="polite" className={`space-y-2 rounded-xl border-2 p-4 ${tutelaGate.verdict === "posible_ruta" ? "border-primary bg-primarysoft" : "border-cautionline bg-cautionsoft"}`} data-testid="tutela-gate" data-verdict={tutelaGate.verdict} data-blocked={tutelaGate.blocked ? "si" : "no"}>
            <p className="font-semibold">
              {tutelaGate.verdict === "posible_ruta"
                ? "Con lo que contaste, una tutela podría ser una vía. Un juez es quien decide si procede."
                : tutelaGate.verdict === "no_adecuada"
                  ? "Con lo que contaste, la tutela no parece la vía adecuada."
                  : "Todavía falta información para preparar el borrador."}
            </p>
            <ul className="list-disc pl-6">
              {tutelaGate.reasons.map((r: TutelaReason) => <li key={r}>{tutelaReasons[r]}</li>)}
            </ul>
            {tutelaGate.verdict !== "posible_ruta" ? (
              <p className="text-sm">Otras rutas: <Link href="/documentos/derecho-peticion/">{routeLabels["derecho-peticion"]}</Link> o el <Link href="/rutas-ciudadanas/">orientador de rutas</Link>.</p>
            ) : null}
          </div>
        ) : null}

        {cargo ? (
          <div role="status" aria-live="polite" className="space-y-2 rounded-xl border-2 border-line bg-surface2 p-4" data-testid="cargo-check" data-can-generate={cargo.canGenerate ? "si" : "no"}>
            <p className="font-semibold">Revisión de apoyo del cargo (no es un dictamen)</p>
            {cargo.issues.length === 0 ? <p>No se detectan faltantes. Una persona abogada debe revisar el cargo igualmente.</p> : (
              <ul className="list-disc pl-6">
                {[...new Set(cargo.issues.map((i) => i.code))].map((c) => <li key={c}>{CARGO_MESSAGES[c]}</li>)}
              </ul>
            )}
          </div>
        ) : null}

        {!ready ? (
          <p className="text-sm text-muted" data-testid="missing-note">
            Para generar el borrador completa los campos obligatorios{needsArticles && articles.length === 0 ? " y elige al menos un artículo" : ""}.
          </p>
        ) : null}
        <button type="submit" className={btnCls} disabled={!ready}>Generar borrador</button>
      </form>

      {error ? <p role="alert" className="font-semibold text-dangerink">{error}</p> : null}

      {text !== null && draftInfo ? (
        <section className="space-y-4" aria-labelledby="borrador-h">
          <h2 id="borrador-h" className="text-2xl font-semibold">Tu borrador</h2>
          <p className="text-sm text-muted">Edítalo aquí. Nada sale de tu navegador ni se guarda: si cierras la página se pierde.</p>
          <label className="block">
            <span className="font-semibold">Texto del borrador (editable)</span>
            <textarea className={`${inputCls} font-mono text-sm`} rows={18} value={text} onChange={(e) => setText(e.target.value)} data-testid="draft-text" />
          </label>
          <div className="flex flex-wrap gap-3">
            <button type="button" className={btnCls} onClick={() => download(`${template.id}.md`, new Blob([text], { type: "text/markdown;charset=utf-8" }))}>Descargar .md</button>
            <button type="button" className={btnCls} onClick={async () => download(`${template.id}.docx`, await markdownToDocxBlob(text))}>Descargar .docx</button>
            <button type="button" className={btn2Cls} onClick={() => {
              const w = window.open("", "_blank");
              if (!w) return;
              w.document.write(markdownToPrintHtml(text, draftInfo.title));
              w.document.close();
              w.focus();
              w.print();
            }}>Imprimir o guardar como PDF</button>
          </div>
          <details className="rounded-xl border border-line p-3">
            <summary className="min-h-11 cursor-pointer font-semibold">Vista previa</summary>
            <div className="space-y-2 pt-2">
              {parseMarkdown(text).map((b, i) => {
                if (b.type === "h1") return <h3 key={i} className="text-xl font-semibold">{b.text}</h3>;
                if (b.type === "h2") return <h4 key={i} className="mt-3 font-semibold">{b.text}</h4>;
                if (b.type === "quote") return <blockquote key={i} className="border-l-4 border-line pl-3 text-muted">{b.text}</blockquote>;
                if (b.type === "p") return <p key={i}>{b.text}</p>;
                const L = b.type === "ol" ? "ol" : "ul";
                return <L key={i} className={b.type === "ol" ? "list-decimal pl-6" : "list-disc pl-6"}>{b.items.map((it) => <li key={it}>{it}</li>)}</L>;
              })}
            </div>
          </details>
          <p className="font-semibold">Revisa con un abogado o consultorio jurídico antes de presentarlo. La plataforma no radica nada por ti.</p>
        </section>
      ) : null}
    </div>
  );
}

const CARGO_MESSAGES: Record<string, string> = {
  "falta-objeto": "Falta la norma acusada: identificación, transcripción literal y publicación oficial. Sin ellas no se puede preparar la demanda.",
  "falta-norma-constitucional": "Falta señalar la norma constitucional que consideras infringida.",
  "falta-regla-contraste": "Falta explicar qué exige esa norma constitucional (regla de contraste).",
  "falta-conflicto": "Falta explicar, con más detalle, cómo el texto contradice esa regla.",
  "desacuerdo-politico": "Tu conflicto parece un desacuerdo con la política pública, no un argumento constitucional. Un cargo necesita una regla constitucional concreta.",
  "falta-evidencia": "Falta la evidencia que apoya el argumento.",
  "falta-competencia": "Falta indicar por qué la Corte es competente.",
  "falta-peticion": "Falta indicar qué pides a la Corte.",
  "vicio-sin-fecha": "Si alegas un vicio de procedimiento, indica la fecha de publicación para revisar la caducidad de un año.",
  "falta-cosa-juzgada": "Falta revisar si la Corte ya decidió sobre esta norma.",
  "falta-confirmacion": "Falta confirmar cada uno de los cinco requisitos (claridad, certeza, especificidad, pertinencia, suficiencia).",
};
