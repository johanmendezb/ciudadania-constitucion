import type { Metadata } from "next";
import { Geist, Libre_Baskerville } from "next/font/google";
import { isPreview } from "@/lib/mode";
import { PreviewBanner } from "@/ui/PreviewBanner";
import { ProgressBar } from "@/ui/ProgressTracker";
import { getProgress } from "@/lib/progress";
import { SiteFooter } from "@/ui/SiteFooter";
import { SiteNav, type NavItem } from "@/ui/SiteNav";
import "./globals.css";

// Fuentes autoalojadas por next/font en la compilacion: sin peticiones a terceros al navegar.
const body = Geist({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const display = Libre_Baskerville({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Ciudadanía y Constitución", template: "%s | Ciudadanía y Constitución" },
  description: "Qué cambiaría para ti con la Ley de Rescate Económico, un proyecto de ley que todavía se discute en el Congreso.",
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
    { href: "/#que-hacer", label: "Qué puedo hacer" },
    { href: "/seguimiento/", label: "Seguimiento" },
  ];
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const progress = getProgress();
  return (
    <html lang="es-CO" className={`${body.variable} ${display.variable}`}>
      <body className="min-h-screen bg-bg text-ink antialiased">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-surface focus:p-3"
        >
          Saltar al contenido
        </a>
        <PreviewBanner />
        <header className="border-b border-line bg-surface">
          <SiteNav items={navItems()} />
        </header>
        {progress ? <ProgressBar progress={progress} top={isPreview() ? "top-7" : "top-0"} /> : null}
        <main id="contenido" className="mx-auto max-w-5xl space-y-6 px-4 py-8 md:py-12">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
