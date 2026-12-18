"use client";

import { useState, type ReactNode } from "react";
import { Icon } from "./icons";

const DOT: Record<string, string> = { done: "bg-primary", current: "bg-accentline", pending: "bg-line" };

/** Carcasa interactiva de la barra de avance: en movil el contenido se abre con un boton. */
export function ProgressBarShell({
  top, label, title, dots, steps, side,
}: {
  top: string;
  label: string;
  title: string;
  dots: string[];
  steps: ReactNode;
  side: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <section aria-label={label} className={`sticky ${top} z-40 border-b border-line bg-surface`}>
      <div className="mx-auto max-w-5xl px-4 py-1">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold md:text-base">{title}</p>
          <button
            type="button"
            className="flex min-h-11 items-center gap-2 rounded-full px-2 md:hidden"
            aria-expanded={open}
            aria-controls="avance-detalle"
            aria-label="Ver los pasos"
            onClick={() => setOpen((v) => !v)}
          >
            <span aria-hidden="true" className="flex gap-1">
              {dots.map((d, i) => <span key={i} className={`h-2 w-3 rounded-full ${DOT[d]}`} />)}
            </span>
            <span aria-hidden="true" className={open ? "-rotate-90" : "rotate-90"}><Icon name="flecha" size={16} /></span>
          </button>
        </div>
        <div id="avance-detalle" className={`${open ? "block" : "hidden"} pb-2 md:flex md:items-center md:justify-between md:gap-6 md:pb-0`}>
          {steps}
          {side}
        </div>
      </div>
    </section>
  );
}
