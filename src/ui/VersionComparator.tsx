"use client";

import { useId, useMemo, useState } from "react";
import { diffVersionTexts } from "./diff-words";

export type ComparableVersion = {
  id: string;
  /** Etiqueta completa: nombre de la version, etapa y corporacion. */
  label: string;
  articleNumber: string;
  fullText: string;
  textOrigin?: "native_pdf" | "ocr";
};

/**
 * F-03: comparador de dos versiones de la misma disposicion, por palabras.
 * Cada texto es el de su propia version y camara; el comparador no los fusiona.
 * Marcado accesible: <ins> y <del> con etiqueta de texto (no solo color).
 */
export function VersionComparator({ versions }: { versions: ComparableVersion[] }) {
  const baseId = useId();
  const afterId = useId();
  const [baseKey, setBaseKey] = useState(versions[0]?.id ?? "");
  const [afterKey, setAfterKey] = useState(versions[1]?.id ?? "");
  const base = versions.find((v) => v.id === baseKey);
  const after = versions.find((v) => v.id === afterKey);
  const result = useMemo(
    () => (base && after ? diffVersionTexts(base.fullText, after.fullText) : null),
    [base, after],
  );

  if (versions.length < 2) return null;
  const anyOcr = base?.textOrigin === "ocr" || after?.textOrigin === "ocr";

  return (
    <section aria-labelledby={`${baseId}-h`} className="space-y-3 rounded-xl border border-line p-4">
      <h2 id={`${baseId}-h`} className="text-lg font-semibold">Comparar versiones</h2>
      <p className="text-sm text-muted">
        Elija dos versiones de esta disposición. Se muestra qué palabras se quitaron y cuáles se agregaron al pasar del
        texto base al texto comparado. Cada versión conserva su propia cámara y etapa: este comparador no mezcla textos.
      </p>
      <div className="flex flex-wrap gap-4">
        <div>
          <label htmlFor={baseId} className="block text-sm font-medium">Versión base</label>
          <select
            id={baseId}
            className="mt-1 rounded-xl border border-line bg-surface p-2"
            value={baseKey}
            onChange={(e) => setBaseKey(e.target.value)}
          >
            {versions.map((v) => (
              <option key={v.id} value={v.id}>{`${v.label} (art. ${v.articleNumber})`}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={afterId} className="block text-sm font-medium">Versión comparada</label>
          <select
            id={afterId}
            className="mt-1 rounded-xl border border-line bg-surface p-2"
            value={afterKey}
            onChange={(e) => setAfterKey(e.target.value)}
          >
            {versions.map((v) => (
              <option key={v.id} value={v.id}>{`${v.label} (art. ${v.articleNumber})`}</option>
            ))}
          </select>
        </div>
      </div>
      {anyOcr ? (
        <p className="rounded-xl border-2 border-cautionline bg-cautionsoft text-cautionink p-2 text-sm text-cautionink">
          Al menos una de las versiones es una transcripción por OCR, pendiente de cotejo manual. Algunas diferencias
          pueden ser errores de lectura y no cambios reales del texto.
        </p>
      ) : null}
      <div aria-live="polite" role="status" data-testid="diff-summary" className="text-sm font-medium">
        {baseKey === afterKey
          ? "Elija dos versiones distintas para ver las diferencias."
          : result?.identical
            ? "Los dos textos transcritos son iguales palabra por palabra."
            : result
              ? `${result.addedWords} palabras agregadas y ${result.removedWords} palabras eliminadas.`
              : ""}
      </div>
      <p className="text-sm">
        Leyenda: <ins className="bg-transparent font-semibold underline decoration-2">texto agregado (subrayado)</ins>{" "}
        · <del className="line-through decoration-2">texto eliminado (tachado)</del>
      </p>
      {result && baseKey !== afterKey ? (
        <div
          data-testid="diff-output"
          tabIndex={0}
          aria-label="Diferencias entre las dos versiones"
          className="whitespace-pre-wrap rounded-xl border border-line p-3 leading-relaxed"
        >
          {result.parts.map((p, i) =>
            p.kind === "added" ? (
              <ins key={i} className="bg-transparent font-semibold underline decoration-2">
                <span className="sr-only">[Agregado: </span>
                {p.text}
                <span className="sr-only">]</span>
              </ins>
            ) : p.kind === "removed" ? (
              <del key={i} className="line-through decoration-2">
                <span className="sr-only">[Eliminado: </span>
                {p.text}
                <span className="sr-only">]</span>
              </del>
            ) : (
              <span key={i}>{p.text}</span>
            ),
          )}
        </div>
      ) : null}
    </section>
  );
}
