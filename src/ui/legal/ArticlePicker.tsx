"use client";

import { useEffect, useRef, useState } from "react";
import type { ArticleOption, DocumentContext } from "@/drafts/context";

type Props = {
  options: ArticleOption[];
  topicGroups: DocumentContext["topicGroups"];
  selected: Record<string, string>;
  setSelected: (updater: (s: Record<string, string>) => Record<string, string>) => void;
  /** Temas abiertos por defecto (los que traen artículos preseleccionados desde el simulador). */
  initiallyOpen: string[];
  labelId: string;
};

type Group = { slug: string; title: string; items: ArticleOption[] };

const inputCls = "min-h-11 w-full rounded-lg border border-line bg-surface p-2";
const OTHERS = "otros";

function norm(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

function buildGroups(options: ArticleOption[], topicGroups: Props["topicGroups"]): Group[] {
  const groups: Group[] = topicGroups.map((t) => ({ slug: t.slug, title: t.question, items: [] }));
  const bySlug = new Map(groups.map((g) => [g.slug, g]));
  const others: Group = { slug: OTHERS, title: "Otros artículos", items: [] };
  for (const o of options) {
    // Cada artículo aparece una sola vez: en el primer tema (ya ordenado) que lo contiene.
    const g = topicGroups.map((t) => t.slug).filter((s) => o.topicSlugs.includes(s)).map((s) => bySlug.get(s)!)[0];
    (g ?? others).items.push(o);
  }
  return [...groups, others].filter((g) => g.items.length > 0);
}

function TopicCheckbox({ checked, indeterminate, label, onChange }: { checked: boolean; indeterminate: boolean; label: string; onChange: (on: boolean) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return (
    <label className="flex min-h-11 items-center gap-3 font-medium">
      <input ref={ref} type="checkbox" className="h-5 w-5" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}</span>
    </label>
  );
}

export function ArticlePicker({ options, topicGroups, selected, setSelected, initiallyOpen, labelId }: Props) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const groups = buildGroups(options, topicGroups);
  const q = norm(query.trim());
  const searching = q.length > 0;

  useEffect(() => {
    if (initiallyOpen.length > 0) setOpen((o) => ({ ...o, ...Object.fromEntries(initiallyOpen.map((s) => [s, true])) }));
  }, [initiallyOpen]);

  const visible = groups
    .map((g) => {
      const titleHit = searching && norm(g.title).includes(q);
      const items = searching && !titleHit ? g.items.filter((o) => norm(`${o.shortLabel} ${o.label}`).includes(q)) : g.items;
      return { ...g, shown: items };
    })
    .filter((g) => g.shown.length > 0);

  const chosen = options.filter((o) => o.provisionId in selected);
  const chosenTopics = new Set(groups.filter((g) => g.items.some((o) => o.provisionId in selected)).map((g) => g.slug));

  function toggleMany(items: ArticleOption[], on: boolean) {
    setSelected((s) => {
      const n = { ...s };
      for (const o of items) {
        if (on) n[o.provisionId] ??= o.defaultProvisionVersionId;
        else delete n[o.provisionId];
      }
      return n;
    });
  }

  return (
    <div className="space-y-3" role="group" aria-labelledby={labelId}>
      <div>
        <label htmlFor="buscar-articulo" className="font-medium">Buscar un tema o artículo</label>
        <input
          id="buscar-articulo"
          type="search"
          className={inputCls}
          value={query}
          placeholder="Por ejemplo: IVA, pensiones, facultades"
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <p aria-live="polite" role="status" className="text-sm font-medium" data-testid="articulos-conteo">
        Elegiste {chosen.length} {chosen.length === 1 ? "artículo" : "artículos"} de {chosenTopics.size} {chosenTopics.size === 1 ? "tema" : "temas"}
      </p>
      {visible.length === 0 ? <p className="rounded-lg bg-surface2 p-3 text-sm">No hay temas ni artículos que coincidan con tu búsqueda.</p> : null}
      {visible.map((g) => {
        const nSel = g.items.filter((o) => o.provisionId in selected).length;
        const isOpen = searching || (open[g.slug] ?? false);
        return (
          <details
            key={g.slug}
            open={isOpen}
            data-testid="tema-grupo"
            data-topic={g.slug}
            className="rounded-lg border border-line p-2"
            onToggle={(e) => {
              if (!searching) {
                const el = e.currentTarget;
                setOpen((o) => (o[g.slug] === el.open ? o : { ...o, [g.slug]: el.open }));
              }
            }}
          >
            <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-2 font-medium">
              <span>{g.title}</span>
              <span className="shrink-0 text-sm text-muted">{nSel} de {g.items.length}</span>
            </summary>
            <fieldset className="mt-2 space-y-2 border-0 p-0">
              <legend className="sr-only">{g.title}</legend>
              <TopicCheckbox
                checked={nSel === g.items.length}
                indeterminate={nSel > 0 && nSel < g.items.length}
                label="Seleccionar todo el tema"
                onChange={(on) => toggleMany(g.items, on)}
              />
              {g.shown.map((o) => {
                const on = o.provisionId in selected;
                return (
                  <div key={o.provisionId} className="rounded-lg border border-line p-2">
                    <label className="flex min-h-11 items-center gap-3">
                      <input type="checkbox" className="h-5 w-5 shrink-0" checked={on} onChange={(e) => toggleMany([o], e.target.checked)} />
                      <span>{o.shortLabel}</span>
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
            </fieldset>
          </details>
        );
      })}
    </div>
  );
}
