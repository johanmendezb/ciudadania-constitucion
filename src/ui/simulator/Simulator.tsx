"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  FIELD_BY_ID,
  FIELDS,
  INTENTS,
  PROFILES,
  buildSimulatorSummary,
  buildSummaryMarkdown,
  getRule,
  isVisible,
  rulesFor,
  runRule,
  toRuleInput,
  unitNote,
  validateFields,
  type FieldId,
  type FieldUnits,
  type FieldValues,
  type ImpactResult,
  type Intent,
  type ProfileId,
  type UnitChoice,
} from "@/domain/impacts";
import { parseAmount } from "@/domain/impacts/numbers";
import { summaryToSearch } from "@/drafts/summary";
import { amountToCop, formatCop, formatQuantity } from "@/lib/units";
import { Icon } from "@/ui/icons";

export type SimulatorData = {
  sources: Record<string, { title: string; url: string; officiality: "official" | "secondary" | "press" }>;
  rules: Record<string, { statusText: string; topicTitle: string; certainty: string }>;
  versions: { id: string; name: string }[];
};

const STEPS = ["¿Qué quieres revisar?", "Tu situación", "Tus datos", "Resumen de tus datos", "Resultados", "Qué puedes hacer"];
const STATUS_TEXT: Record<ImpactResult["status"], string> = {
  calculable: "Calculado con tus datos",
  needs_more_data: "Faltan datos: no se calcula",
  not_applicable: "No aplica a tu caso",
  pending_source: "Pendiente de fuente: no se calcula",
};
const OFFICIALITY = { official: "Fuente oficial", secondary: "Fuente secundaria", press: "Prensa" } as const;

function toggle<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

export function Simulator({ data }: { data: SimulatorData }) {
  // Todo vive solo en el estado de React: nada va a localStorage, a la URL ni a analitica (D-013, docs/07 seccion 9).
  const [step, setStep] = useState(0);
  const [intents, setIntents] = useState<Intent[]>([]);
  const [profiles, setProfiles] = useState<ProfileId[]>([]);
  const [values, setValues] = useState<FieldValues>({});
  const [units, setUnits] = useState<FieldUnits>({});
  const [versionId, setVersionId] = useState(data.versions[0]?.id ?? "");
  const [errors, setErrors] = useState<{ field: FieldId | "intents"; message: string }[]>([]);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step]);

  const rules = useMemo(() => rulesFor(intents, profiles), [intents, profiles]);
  const fieldIds = useMemo(() => {
    const wanted = new Set(rules.flatMap((r) => r.meta.fieldIds));
    return FIELDS.filter((f) => wanted.has(f.id) && isVisible(f, values)).map((f) => f.id);
  }, [rules, values]);
  const versionName = data.versions.find((v) => v.id === versionId)?.name ?? versionId;

  const results = useMemo<ImpactResult[]>(() => {
    if (step < 4) return [];
    const input = toRuleInput(values, units);
    return rules.map((r) => runRule(r.meta.ruleId, input, versionId));
  }, [step, rules, values, units, versionId]);

  function go(next: number) {
    setErrors([]);
    setStep(next);
  }

  function next() {
    if (step === 0 && intents.length === 0) {
      setErrors([{ field: "intents", message: "Elige al menos una opción para continuar." }]);
      return;
    }
    if (step === 1 && rules.length === 0) {
      setErrors([{ field: "intents", message: "Con esa combinación no hay cálculos disponibles. Cambia tu situación o lo que quieres revisar." }]);
      return;
    }
    if (step === 2) {
      const problems = validateFields(fieldIds, values);
      if (problems.length > 0) {
        setErrors(problems.map((p) => ({ field: p.field, message: p.message })));
        return;
      }
    }
    go(step + 1);
  }

  function reset() {
    setValues({});
    setUnits({});
    setIntents([]);
    setProfiles([]);
    go(0);
  }

  const errorFor = (id: string) => errors.find((e) => e.field === id)?.message;

  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <h1 className="text-3xl font-semibold md:text-4xl">Simula tu caso</h1>
        <p className="prose-civic text-lg text-muted">
          Compara lo que pasa hoy con lo que diría la propuesta, con tus propias cifras. Todo se calcula en tu navegador: no
          guardamos ni enviamos lo que escribes.
        </p>
        <p className="rounded-xl border border-cautionline bg-cautionsoft p-3 text-cautionink">
          Esto no es asesoría. La medida está en trámite y todavía no es ley vigente.
        </p>
      </header>

      <ol className="flex flex-wrap gap-2 text-sm" aria-label="Pasos">
        {STEPS.map((s, i) => (
          <li
            key={s}
            aria-current={i === step ? "step" : undefined}
            className={`rounded-full border px-3 py-1 ${i === step ? "border-primary bg-primarysoft font-semibold text-primaryink" : "border-line text-muted"}`}
          >
            <span className="sr-only">{i < step ? "Paso hecho: " : i === step ? "Paso actual: " : "Paso pendiente: "}</span>
            {i + 1}. {s}
          </li>
        ))}
      </ol>

      {errors.length > 0 ? (
        <div role="alert" className="rounded-xl border border-dangerline bg-dangersoft p-4 text-dangerink">
          <p className="font-semibold">Revisa esto antes de seguir:</p>
          <ul className="list-disc pl-5">
            {errors.map((e) => (
              <li key={e.field + e.message}>
                {e.field === "intents" ? e.message : <a href={`#campo-${e.field}`}>{e.message}</a>}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <section aria-labelledby="paso-titulo" className="card space-y-5 p-5 md:p-7">
        <h2 id="paso-titulo" ref={headingRef} tabIndex={-1} className="text-2xl font-semibold outline-none">
          {STEPS[step]}
        </h2>

        {step === 0 ? (
          <fieldset className="space-y-3">
            <legend className="text-muted">Puedes elegir más de una.</legend>
            {INTENTS.map((i) => (
              <label key={i.id} className="flex min-h-11 items-start gap-3 rounded-xl border border-line p-3">
                <input
                  type="checkbox"
                  className="mt-1 h-5 w-5"
                  checked={intents.includes(i.id)}
                  onChange={() => setIntents(toggle(intents, i.id))}
                />
                <span>
                  <span className="block font-semibold">{i.label}</span>
                  <span className="block text-muted">{i.hint}</span>
                </span>
              </label>
            ))}
          </fieldset>
        ) : null}

        {step === 1 ? (
          <fieldset className="space-y-3">
            <legend className="text-muted">
              Elige todas las que te describan; pueden coexistir. Si no eliges ninguna, mostramos todos los cálculos de lo que quieres revisar.
            </legend>
            {PROFILES.map((p) => (
              <label key={p.id} className="flex min-h-11 items-center gap-3 rounded-xl border border-line p-3">
                <input
                  type="checkbox"
                  className="h-5 w-5"
                  checked={profiles.includes(p.id)}
                  onChange={() => setProfiles(toggle(profiles, p.id))}
                />
                <span className="font-semibold">{p.label}</span>
              </label>
            ))}
            <p className="text-muted">Cálculos disponibles para ti: {rules.map((r) => r.meta.title).join("; ") || "ninguno"}.</p>
          </fieldset>
        ) : null}

        {step === 2 ? (
          <div className="space-y-5">
            <p className="text-muted">
              Solo pedimos lo que necesitan los cálculos que elegiste. No pedimos nombre, cédula ni dirección.
            </p>
            {fieldIds.map((id) => (
              <FieldInput
                key={id}
                id={id}
                values={values}
                units={units}
                error={errorFor(id)}
                onValue={(v) => setValues({ ...values, [id]: v })}
                onUnit={(u) => setUnits({ ...units, [id]: u })}
              />
            ))}
          </div>
        ) : null}

        {step === 3 ? (
          <div className="space-y-4">
            <p className="text-muted">Revisa lo que escribiste antes de calcular. Puedes volver y cambiarlo.</p>
            <dl className="grid gap-2 md:grid-cols-2">
              {fieldIds.map((id) => (
                <div key={id} className="rounded-xl border border-line p-3">
                  <dt className="text-sm text-muted">{FIELD_BY_ID[id].label}</dt>
                  <dd className="font-semibold">{describeValue(id, values, units)}</dd>
                </div>
              ))}
            </dl>
            <div className="space-y-1">
              <label htmlFor="version" className="font-semibold">Versión del proyecto con la que calcular</label>
              <select
                id="version"
                className="block min-h-11 w-full rounded-xl border border-line bg-surface px-3"
                value={versionId}
                onChange={(e) => setVersionId(e.target.value)}
              >
                {data.versions.map((v) => (
                  <option key={v.id} value={v.id}>{v.name}</option>
                ))}
              </select>
              <p className="text-sm text-muted">Cada versión usa su propio texto: si cambias de versión, el resultado se recalcula con esa regla.</p>
            </div>
          </div>
        ) : null}

        {step === 4 ? (
          <div className="space-y-6">
            <p className="text-muted">
              Versión usada: {versionName}. Valores de 2026: salario mínimo {formatCop(amountToCop(1, "SMLMV"))} y UVT {formatCop(amountToCop(1, "UVT"))}.
            </p>
            {results.map((r) => (
              <ResultCard key={r.ruleId} result={r} data={data} versionName={versionName} />
            ))}
            <p className="rounded-xl border border-line bg-surface2 p-3">
              Esto no es asesoría; la medida está en trámite. Verifica siempre el texto oficial.
            </p>
          </div>
        ) : null}

        {step === 5 ? <Actions results={results} data={data} versionName={versionName} onReset={reset} /> : null}

        <div className="flex flex-wrap gap-3 border-t border-line pt-4">
          {step > 0 && step < 5 ? (
            <button type="button" className="btn btn-ghost" onClick={() => go(step - 1)}>Atrás</button>
          ) : null}
          {step < 5 ? (
            <button type="button" className="btn" onClick={next}>
              {step === 3 ? "Calcular" : step === 4 ? "Qué puedo hacer ahora" : "Siguiente"} <Icon name="flecha" size={18} />
            </button>
          ) : (
            <button type="button" className="btn btn-ghost" onClick={() => go(4)}>Volver a los resultados</button>
          )}
        </div>
      </section>
    </div>
  );
}

function describeValue(id: FieldId, values: FieldValues, units: FieldUnits): string {
  const def = FIELD_BY_ID[id];
  const raw = (values[id] ?? "").trim();
  if (raw === "") return "Sin dato";
  if (def.kind === "boolean") return raw === "si" ? "Sí" : "No";
  if (def.kind === "select") return def.options?.find((o) => o.value === raw)?.label ?? raw;
  if (def.kind === "amount") {
    const n = parseAmount(raw);
    if (n === null) return raw;
    const unit = units[id] ?? def.units?.[0] ?? def.canonical ?? "COP";
    const canonical = def.canonical ?? "SMLMV";
    if (unit === "COP") return `${formatCop(n)} (${formatQuantity(n / amountToCop(1, canonical))} ${canonical}, con el valor de 2026)`;
    return `${formatQuantity(n)} ${unit} (${formatCop(amountToCop(n, unit))}, con el valor de 2026)`;
  }
  return formatQuantity(parseAmount(raw) ?? 0);
}

function FieldInput(props: {
  id: FieldId;
  values: FieldValues;
  units: FieldUnits;
  error?: string;
  onValue: (v: string) => void;
  onUnit: (u: UnitChoice) => void;
}) {
  const { id, values, units, error } = props;
  const def = FIELD_BY_ID[id];
  const value = values[id] ?? "";
  const unit = units[id] ?? def.units?.[0];
  const describedBy = [`why-${id}`, error ? `error-${id}` : "", def.hint ? `hint-${id}` : ""].filter(Boolean).join(" ");
  const note = unit ? unitNote(unit, def.canonical) : undefined;
  return (
    <div id={`campo-${id}`} className="space-y-2 rounded-xl border border-line p-4">
      {def.kind === "boolean" || def.kind === "select" ? (
        <fieldset aria-describedby={describedBy} aria-invalid={error ? true : undefined}>
          <legend className="font-semibold">{def.label}{def.optional ? " (opcional)" : ""}</legend>
          <div className="mt-2 flex flex-wrap gap-3">
            {(def.kind === "boolean" ? [{ value: "si", label: "Sí" }, { value: "no", label: "No" }] : def.options ?? []).map((o) => (
              <label key={o.value} className="flex min-h-11 items-center gap-2 rounded-full border border-line px-4">
                <input type="radio" name={id} value={o.value} checked={value === o.value} onChange={() => props.onValue(o.value)} />
                {o.label}
              </label>
            ))}
          </div>
        </fieldset>
      ) : (
        <>
          <label htmlFor={`in-${id}`} className="block font-semibold">{def.label}{def.optional ? " (opcional)" : ""}</label>
          <div className="flex flex-wrap items-center gap-3">
            <input
              id={`in-${id}`}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              className="min-h-11 w-full max-w-xs rounded-xl border border-line bg-surface px-3"
              value={value}
              aria-invalid={error ? true : undefined}
              aria-describedby={describedBy}
              onChange={(e) => props.onValue(e.target.value)}
            />
            {def.units && def.units.length > 1 ? (
              <label className="flex items-center gap-2">
                <span className="text-muted">Unidad</span>
                <select
                  className="min-h-11 rounded-xl border border-line bg-surface px-3"
                  value={unit}
                  aria-label={`Unidad de: ${def.label}`}
                  onChange={(e) => props.onUnit(e.target.value as UnitChoice)}
                >
                  {def.units.map((u) => (
                    <option key={u} value={u}>{u === "COP" ? "Pesos (COP)" : u}</option>
                  ))}
                </select>
              </label>
            ) : def.canonical ? (
              <span className="text-muted">{def.canonical}</span>
            ) : null}
          </div>
          {note ? <p className="text-sm text-muted">{note}</p> : null}
          {def.hint ? <p id={`hint-${id}`} className="text-sm text-muted">{def.hint}</p> : null}
        </>
      )}
      <details>
        <summary className="font-medium text-primaryink">¿Por qué te lo preguntamos?</summary>
        <p id={`why-${id}`} className="pt-1 text-muted">{def.why}</p>
      </details>
      {error ? <p id={`error-${id}`} className="font-semibold text-dangerink">{error}</p> : null}
    </div>
  );
}

function ScenarioBox({ title, text, empty }: { title: string; text?: string; empty: string }) {
  return (
    <div className="rounded-xl border border-line bg-surface2 p-3">
      <h4 className="font-semibold">{title}</h4>
      <p>{text ?? empty}</p>
    </div>
  );
}

function ResultCard({ result: r, data, versionName }: { result: ImpactResult; data: SimulatorData; versionName: string }) {
  const meta = data.rules[r.ruleId];
  const sourceIds = [...new Set([...r.todaySourceIds, ...r.sourceIds])];
  const calculable = r.status === "calculable";
  return (
    <article className="card space-y-4 p-4 md:p-5" aria-labelledby={`res-${r.ruleId}`}>
      <header className="space-y-1">
        <h3 id={`res-${r.ruleId}`} className="text-xl font-semibold">{ruleTitle(r.ruleId)}</h3>
        <p className="text-sm text-muted">
          <Icon name="info" size={16} /> {STATUS_TEXT[r.status]} · Versión: {versionName}
        </p>
      </header>
      <div className="grid gap-3 md:grid-cols-2">
        <ScenarioBox title="Hoy (ley vigente)" text={r.texts.today} empty="No se calcula." />
        <ScenarioBox title="Con la propuesta" text={r.texts.proposal} empty="No se calcula." />
      </div>
      {r.texts.difference ? <p><span className="font-semibold">Diferencia:</span> {r.texts.difference}</p> : null}
      <p className="rounded-xl border border-accentline bg-accentsoft p-3 font-semibold text-accentink">{r.texts.conclusion}</p>
      <details>
        <summary className="font-medium text-primaryink">Ver el cálculo y los supuestos</summary>
        <div className="space-y-2 pt-2">
          {r.explanation.length > 0 ? (
            <ol className="list-decimal space-y-1 pl-5">{r.explanation.map((l) => <li key={l}>{l}</li>)}</ol>
          ) : null}
          {r.assumptions.length > 0 ? (
            <>
              <p className="font-semibold">Supuestos</p>
              <ul className="list-disc space-y-1 pl-5">{r.assumptions.map((a) => <li key={a}>{a}</li>)}</ul>
            </>
          ) : null}
        </div>
      </details>
      <div className="space-y-1 text-sm">
        <p><span className="font-semibold">Estado del trámite:</span> {meta?.statusText ?? "En trámite"}</p>
        <p><span className="font-semibold">Certeza:</span> {meta?.certainty}</p>
        {r.basis === "texto-ocr" ? (
          <p>La cifra de la propuesta viene de un texto leído por OCR (reconocimiento óptico), pendiente de cotejo manual con el PDF original.</p>
        ) : null}
      </div>
      <details>
        <summary className="font-medium text-primaryink">Fuentes</summary>
        <ul className="space-y-1 pt-2">
          {sourceIds.map((id) => {
            const s = data.sources[id];
            return (
              <li key={id}>
                {s ? <a href={s.url} rel="noopener noreferrer">{s.title}</a> : id}
                {s ? <span className="text-muted"> · {OFFICIALITY[s.officiality]}</span> : null}
              </li>
            );
          })}
        </ul>
      </details>
      {calculable && meta ? (
        <p>
          <Link href={`/temas/${r.topicSlug}/`}>Ver el tema: {meta.topicTitle}</Link>
        </p>
      ) : null}
    </article>
  );
}

function ruleTitle(ruleId: string): string {
  return getRule(ruleId)?.meta.title ?? ruleId;
}

function Actions({ results, data, versionName, onReset }: { results: ImpactResult[]; data: SimulatorData; versionName: string; onReset: () => void }) {
  const summary = buildSimulatorSummary(results);
  const topics = [...new Set(results.map((r) => r.topicSlug))];
  // Solo ids de reglas, codigos, temas y versiones de disposicion: nunca montos ni datos de la persona.
  const href = `/rutas-ciudadanas/${summaryToSearch(summary).replace("?", "?desde=simulador&")}`;
  const docSearch = summaryToSearch({ ...summary, ruleIds: [], outcomeCodes: [] });
  function download() {
    const titles = Object.fromEntries(Object.entries(data.sources).map(([k, v]) => [k, v.title]));
    const md = buildSummaryMarkdown(results, versionName, titles);
    const url = URL.createObjectURL(new Blob([md], { type: "text/markdown;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "resumen-simulador.md";
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <div className="space-y-4">
      <ul className="space-y-3">
        <li>
          <h3 className="font-semibold">Entender el tema</h3>
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            {topics.map((t) => (
              <li key={t}><Link href={`/temas/${t}/`}>Ver el tema: {data.rules[results.find((r) => r.topicSlug === t)?.ruleId ?? ""]?.topicTitle ?? t}</Link></li>
            ))}
          </ul>
        </li>
        <li>
          <h3 className="font-semibold">Guardar un resumen</h3>
          <p className="text-muted">Es un archivo de texto sin tus cifras ni datos personales, generado en tu navegador.</p>
          <button type="button" className="btn btn-ghost" onClick={download}>Descargar mi resumen (sin datos personales)</button>
        </li>
        <li>
          <h3 className="font-semibold">Hacer algo con esto</h3>
          <p className="text-muted">Te llevamos a las herramientas ciudadanas con la lista de temas de tus resultados, sin ninguna cifra tuya.</p>
          <Link className="btn" href={href}>Quiero hacer algo con esto <Icon name="flecha" size={18} /></Link>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
            <li><Link href={`/documentos/observacion-ponentes/${docSearch}`}>Preparar una observación a los ponentes</Link></li>
            <li><Link href={`/documentos/derecho-peticion/${docSearch}`}>Preparar un derecho de petición</Link></li>
          </ul>
        </li>
      </ul>
      <p><button type="button" className="btn btn-ghost" onClick={onReset}>Borrar mis datos y empezar de nuevo</button></p>
    </div>
  );
}
