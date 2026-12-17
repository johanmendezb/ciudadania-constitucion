import type { Metadata } from "next";
import Link from "next/link";
import { isPreview } from "@/lib/mode";
import { ProjectStatusBanner } from "@/ui/ProjectStatusBanner";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Ciudadanía y Constitución", template: "%s | Ciudadanía y Constitución" },
  description: "Información ciudadana sobre normas colombianas, con fuentes y estado de trámite.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CO">
      <body className="min-h-screen bg-white text-slate-900">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:bg-white focus:p-2"
        >
          Saltar al contenido
        </a>
        <ProjectStatusBanner />
        <header className="border-b border-slate-300 px-4 py-3">
          <nav aria-label="Principal" className="mx-auto flex max-w-4xl gap-4">
            <Link className="font-semibold underline" href="/">Inicio</Link>
            {isPreview() ? (
              <>
                <Link className="underline" href="/rutas-ciudadanas/">Rutas ciudadanas</Link>
                <Link className="underline" href="/glosario/">Glosario</Link>
              </>
            ) : null}
            <Link className="underline" href="/fuentes-y-metodologia/">Fuentes y metodología</Link>
          </nav>
        </header>
        <main id="contenido" className="mx-auto max-w-4xl space-y-6 px-4 py-6">
          {children}
        </main>
        <footer className="mx-auto max-w-4xl border-t border-slate-300 px-4 py-4 text-sm text-slate-700">
          <p>Etapa 2: fichas informativas en borrador, sin revisión jurídica. Información general, no asesoría jurídica.</p>
        </footer>
      </body>
    </html>
  );
}
