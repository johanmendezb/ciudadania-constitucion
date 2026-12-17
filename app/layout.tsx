import type { Metadata } from "next";
import localFont from "next/font/local";
import { isPreview } from "@/lib/mode";
import { MobileNotice } from "@/ui/MobileNotice";
import { PreviewBanner } from "@/ui/PreviewBanner";
import { ProjectStatusBanner } from "@/ui/ProjectStatusBanner";
import { SiteFooter } from "@/ui/SiteFooter";
import { SiteNav, type NavItem } from "@/ui/SiteNav";
import "./globals.css";

// Fuentes autoalojadas (latin, variables): sin peticiones a terceros.
const body = localFont({
  src: "./fonts/SourceSans3-latin.woff2",
  weight: "400 700",
  variable: "--font-body",
  display: "swap",
});
const display = localFont({
  src: "./fonts/Fraunces-latin.woff2",
  weight: "100 900",
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Ciudadanía y Constitución", template: "%s | Ciudadanía y Constitución" },
  description: "Entiende con ejemplos claros cómo te podría afectar la Ley de Rescate Económico, un proyecto de ley en trámite.",
  // En builds de revisión (preview) el sitio no debe indexarse.
  ...(isPreview() ? { robots: { index: false, follow: false } } : {}),
};

function navItems(): NavItem[] {
  if (!isPreview()) {
    return [
      { href: "/", label: "Inicio" },
      { href: "/seguimiento/", label: "Seguimiento" },
    ];
  }
  return [
    { href: "/", label: "Inicio" },
    { href: "/como-me-afecta/", label: "Cómo me afecta" },
    { href: "/simulador/", label: "Simula tu caso" },
    { href: "/temas/", label: "Temas" },
    { href: "/rutas-ciudadanas/", label: "Herramientas ciudadanas" },
    { href: "/seguimiento/", label: "Seguimiento" },
  ];
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CO" className={`${body.variable} ${display.variable}`}>
      <body className="min-h-screen bg-bg text-ink antialiased">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-surface focus:p-3"
        >
          Saltar al contenido
        </a>
        <div className="hidden sm:contents">
          <PreviewBanner />
          <ProjectStatusBanner />
        </div>
        <MobileNotice />
        <header className="border-b border-line bg-surface">
          <SiteNav items={navItems()} />
        </header>
        <main id="contenido" className="mx-auto max-w-5xl space-y-6 px-4 py-8 md:py-12">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
