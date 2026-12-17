import Link from "next/link";

export const REPO_URL = "https://github.com/johanmendezb/ciudadania-constitucion";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line bg-surface2 px-4 py-8 text-sm text-muted">
      <div className="mx-auto max-w-5xl space-y-4">
        <nav aria-label="Pie de página">
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            <li><Link href="/fuentes-y-metodologia/">Fuentes y metodología</Link></li>
            <li><Link href="/seguimiento/">Seguimiento</Link></li>
            <li><Link href="/correcciones/">Correcciones</Link></li>
            <li><Link href="/privacidad/">Privacidad</Link></li>
            <li><a href={REPO_URL}>Código fuente (GitHub)</a></li>
          </ul>
        </nav>
        <ul className="list-disc space-y-1 pl-5">
          <li>Esto es información general, no asesoría jurídica.</li>
          <li>Los resultados son estimaciones.</li>
          <li>La norma consultada puede cambiar.</li>
          <li>Revisa siempre el texto oficial.</li>
          <li>El borrador requiere revisión y firma del ciudadano.</li>
        </ul>
      </div>
    </footer>
  );
}
