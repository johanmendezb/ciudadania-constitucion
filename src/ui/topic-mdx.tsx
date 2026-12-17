import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { getRegistry } from "@/content/loader";
import { getProvisionData, getSourcesByIds, getVersion } from "@/content/queries";
import type { Topic } from "@/content/topics";
import { deriveProvisionStatus } from "@/domain/status/derive";
import { formatDate } from "@/lib/format";
import { CORPORATION_SHORT, EVENT_TYPE_LABELS } from "@/lib/labels";
import { CertaintyLabel } from "./CertaintyLabel";
import { SourceList } from "./SourceList";
import { StatusBadge } from "./StatusBadge";

/** Ejemplo etiquetado siempre como ilustrativo y solo de la propuesta (docs/09, docs/04 §3, docs/05 §3). */
function EjemploIlustrativo({ children }: { children?: ReactNode }) {
  return (
    <div className="space-y-2 rounded border-2 border-dashed border-slate-500 bg-slate-50 p-4">
      <p className="font-semibold">Ejemplo ilustrativo, solo propuesta</p>
      {children}
    </div>
  );
}

/** Lo que la investigacion no pudo verificar: visible, nunca mezclado con el texto principal. */
function PendienteVerificacion({ children }: { children?: ReactNode }) {
  return (
    <div className="space-y-2 rounded border-2 border-amber-700 bg-amber-50 p-4">
      <p className="font-semibold">Pendiente de verificación</p>
      {children}
    </div>
  );
}

/** Estado siempre derivado de los eventos: quien, cuando, que falta. Nunca escrito a mano. */
function EstadoDerivadoFor({ topic }: { topic: Topic }) {
  const events = getRegistry().events.filter((e) => e.projectId === topic.projectId);
  return (
    <div className="space-y-6">
      {topic.provisionIds.map((id) => {
        const { provision } = getProvisionData(id);
        if (!provision) return null;
        const own = events.filter((e) => e.provisionId === id);
        return (
          <section key={id} aria-labelledby={`estado-${id}`} className="space-y-2">
            <h3 id={`estado-${id}`} className="font-semibold">{provision.label}</h3>
            <StatusBadge status={deriveProvisionStatus(id, events)} />
            {own.length > 0 ? (
              <ul className="list-disc space-y-1 pl-6 text-sm">
                {own.map((e) => (
                  <li key={e.id}>
                    {formatDate(e.date)}
                    {e.endDate ? ` al ${formatDate(e.endDate)}` : ""} · {CORPORATION_SHORT[e.corporation]} ·{" "}
                    {EVENT_TYPE_LABELS[e.eventType]}
                    {e.voteYes !== undefined && e.voteNo !== undefined ? ` (${e.voteYes} a favor, ${e.voteNo} en contra)` : ""}{" "}
                    <CertaintyLabel certainty={e.certainty} />
                    {e.discrepancyNote ? <span className="block">Nota: {e.discrepancyNote}</span> : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm">Sin eventos registrados para esta disposición.</p>
            )}
          </section>
        );
      })}
    </div>
  );
}

/** Texto oficial por version; mientras fullText sea null se dice que aun no esta transcrito. */
function TextoOficialFor({ topic }: { topic: Topic }) {
  return (
    <div className="space-y-4">
      {topic.provisionIds.map((id) => {
        const { provision, provisionVersions } = getProvisionData(id);
        if (!provision) return null;
        return (
          <section key={id} aria-labelledby={`texto-${id}`} className="space-y-2">
            <h3 id={`texto-${id}`} className="font-semibold">{provision.label}</h3>
            {provisionVersions.map((pv) => {
              const version = getVersion(pv.legislativeVersionId);
              return (
                <div key={pv.id} className="space-y-1 rounded border border-slate-300 p-3">
                  <p className="text-sm font-medium">
                    Art. {pv.articleNumber}, versión: {version ? version.name.replace(/ \(.*$/, "") : pv.legislativeVersionId}
                  </p>
                  {pv.fullText === null ? (
                    <p className="italic">Texto oficial aún no transcrito</p>
                  ) : (
                    <figure className="space-y-1">
                      <figcaption className="text-sm font-medium">
                        Texto oficial transcrito de {getSourcesByIds([pv.sourceId])[0]?.title ?? pv.sourceId}
                        {pv.sourceLocator ? `, ${pv.sourceLocator}` : ""}
                        {pv.textOrigin === "ocr" ? (
                          <strong className="ml-1 block text-amber-950">Transcripción por OCR, pendiente de cotejo manual</strong>
                        ) : null}
                      </figcaption>
                      <blockquote className="space-y-2 border-l-4 border-slate-400 pl-3">
                        {pv.fullText.split(/\n{2,}/).map((para, i) => (
                          <p key={i} className="whitespace-pre-line">{para}</p>
                        ))}
                      </blockquote>
                    </figure>
                  )}
                  <SourceList sources={getSourcesByIds([pv.sourceId])} />
                </div>
              );
            })}
          </section>
        );
      })}
    </div>
  );
}

function FuentesTemaFor({ topic }: { topic: Topic }) {
  return (
    <div className="space-y-3">
      <p>
        Método: ficha en borrador redactada solo a partir de los análisis internos del proyecto, sin revisión humana. El
        estado se deriva de eventos fechados con su grado de certeza; las votaciones de prensa están pendientes de acta.
        Última verificación: {formatDate(topic.lastVerifiedAt)}. Información general, no asesoría jurídica.
      </p>
      <SourceList sources={getSourcesByIds(topic.sourceIds)} />
    </div>
  );
}

/** Mapa de componentes para MDX, atado a la ficha que se renderiza. */
export function topicComponents(topic: Topic) {
  return {
    h2: (props: ComponentPropsWithoutRef<"h2">) => <h2 className="mt-6 text-xl font-semibold" {...props} />,
    p: (props: ComponentPropsWithoutRef<"p">) => <p className="my-2" {...props} />,
    ul: (props: ComponentPropsWithoutRef<"ul">) => <ul className="list-disc space-y-1 pl-6" {...props} />,
    EjemploIlustrativo,
    PendienteVerificacion,
    EstadoDerivado: () => <EstadoDerivadoFor topic={topic} />,
    TextoOficial: () => <TextoOficialFor topic={topic} />,
    FuentesTema: () => <FuentesTemaFor topic={topic} />,
  };
}
