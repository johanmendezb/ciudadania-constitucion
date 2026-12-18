import Link from "next/link";
import { dayMonth, shortDate, type Progress, type ProgressStep, type StepState } from "@/lib/progress";
import { Icon } from "./icons";
import { ProgressBarShell } from "./ProgressBarShell";

const SEG: Record<StepState, string> = {
  done: "bg-primary",
  current: "bg-accentline",
  pending: "bg-line",
};

function StepMark({ state, size = 16 }: { state: StepState; size?: number }) {
  if (state === "done") return <span className="text-primaryink"><Icon name="si" size={size} /></span>;
  if (state === "current") return <span className="text-accentink"><Icon name="reloj" size={size} /></span>;
  return (
    <span aria-hidden="true" className="inline-block rounded-full border-2 border-muted" style={{ width: size - 2, height: size - 2, margin: 1 }} />
  );
}

function UpdateLine({ p }: { p: Progress }) {
  return (
    <p className="text-xs text-muted">
      <Link href="/seguimiento/" className="text-muted">
        Se actualiza a diario{p.lastReview ? ` · última revisión ${shortDate(p.lastReview)}` : ""}
      </Link>
    </p>
  );
}

/** Contenido del contador: pasos con segmento de color, icono y texto (nunca solo color). */
function Steps({ steps, layout }: { steps: ProgressStep[]; layout: "bar" | "hero" }) {
  return (
    <ol className={layout === "hero" ? "grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6" : "flex-1 grid-cols-6 gap-1.5 md:grid"}>
      {steps.map((s) => (
        <li
          key={s.key}
          aria-current={s.state === "current" ? "step" : undefined}
          className={layout === "hero" ? "space-y-2" : "flex items-center gap-2 py-1 md:block md:space-y-1 md:py-0"}
        >
          <span aria-hidden="true" className={`rounded-full ${SEG[s.state]} ${layout === "hero" ? "block h-2" : "hidden md:block md:h-1.5"}`} />
          <span className={`flex items-center gap-1.5 ${layout === "hero" ? "text-base font-semibold" : "text-sm font-medium md:text-xs"}`}>
            <StepMark state={s.state} size={layout === "hero" ? 20 : 16} />
            {s.label}
            <span className="sr-only">: {s.word}</span>
          </span>
          {layout === "hero" ? (
            <span aria-hidden="true" className="block text-sm text-muted">{s.word}</span>
          ) : (
            <span aria-hidden="true" className="ml-auto text-xs text-muted md:hidden">{s.word}</span>
          )}
        </li>
      ))}
    </ol>
  );
}

/** Barra fija bajo el encabezado: en movil una linea con desplegable, en escritorio los seis pasos. */
export function ProgressBar({ progress, top }: { progress: Progress; top: "top-0" | "top-7" }) {
  const p = progress;
  return (
    <ProgressBarShell
      top={top}
      label={p.summary}
      title={p.title}
      dots={p.steps.map((s) => s.state)}
      steps={<Steps steps={p.steps} layout="bar" />}
      side={
        <div className="space-y-0.5 md:text-right">
          {p.sessionsUntil ? <p className="text-sm font-medium">Sesiones hasta el {dayMonth(p.sessionsUntil)}</p> : null}
          <UpdateLine p={p} />
        </div>
      }
    />
  );
}

/** Version completa para la portada. */
export function ProgressHero({ progress }: { progress: Progress }) {
  const p = progress;
  return (
    <section aria-labelledby="avance-titulo" className="card space-y-4 p-5 md:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id="avance-titulo" className="text-2xl font-semibold md:text-3xl">{p.title}</h2>
        {p.sessionsUntil ? <p className="font-medium">Sesiones hasta el {dayMonth(p.sessionsUntil)}</p> : null}
      </div>
      <Steps steps={p.steps} layout="hero" />
      <p className="prose-civic text-muted">
        Cámara y Senado votan por bloques de artículos. Cada uno queda listo cuando aprueba todo el texto. Un proyecto
        solo es ley cuando se sanciona y se publica.
      </p>
      <UpdateLine p={p} />
    </section>
  );
}
