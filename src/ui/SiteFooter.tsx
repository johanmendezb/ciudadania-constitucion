import Link from "next/link";

export const REPO_URL = "https://github.com/johanmendezb/ciudadania-constitucion";

export function SiteFooter() {
  return (
    <footer className="mx-auto max-w-4xl space-y-3 border-t border-slate-300 px-4 py-4 text-sm text-slate-700">
      <nav aria-label="Pie de página">
        <ul className="flex flex-wrap gap-x-4 gap-y-1">
          <li><Link className="underline" href="/fuentes-y-metodologia/">Fuentes y metodología</Link></li>
          <li><Link className="underline" href="/seguimiento/">Seguimiento</Link></li>
          <li><Link className="underline" href="/correcciones/">Correcciones</Link></li>
          <li><Link className="underline" href="/privacidad/">Privacidad</Link></li>
          <li><a className="underline" href={REPO_URL}>Código fuente (GitHub)</a></li>
        </ul>
      </nav>
      <ul className="list-disc space-y-1 pl-5">
        <li>Esto es información general, no asesoría jurídica.</li>
        <li>Los resultados son estimaciones.</li>
        <li>La norma consultada puede cambiar.</li>
        <li>Revisa siempre el texto oficial.</li>
        <li>El borrador requiere revisión y firma del ciudadano.</li>
      </ul>
    </footer>
  );
}
