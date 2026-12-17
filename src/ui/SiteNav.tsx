"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "./icons";

export type NavItem = { href: string; label: string };

/** Navegacion principal: lista horizontal en pantallas anchas y menu desplegable en movil. */
export function SiteNav({ items }: { items: NavItem[] }) {
  const [open, setOpen] = useState(false);
  return (
    <nav aria-label="Principal" className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 px-4 py-2">
      <div className="flex w-full items-center justify-between gap-3 md:w-auto">
      <Link href="/" className="flex min-h-11 items-center gap-2 font-serif text-lg font-semibold text-ink no-underline">
        <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-onprimary">
          <Icon name="balanza" size={20} />
        </span>
        Ciudadanía y Constitución
      </Link>
      <button
        type="button"
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface px-4 font-medium md:hidden"
        aria-expanded={open}
        aria-controls="menu-principal"
        onClick={() => setOpen((v) => !v)}
      >
        <Icon name={open ? "cerrar" : "menu"} size={20} />
        Menú
      </button>
      </div>
      <ul id="menu-principal" className={`${open ? "flex" : "hidden"} w-full flex-col gap-1 py-2 md:flex md:w-auto md:flex-row md:py-0`}>
        {items.map((i) => (
          <li key={i.href}>
            <Link
              href={i.href}
              className="flex min-h-11 items-center rounded-lg px-3 font-medium text-ink no-underline hover:bg-primarysoft"
              onClick={() => setOpen(false)}
            >
              {i.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
