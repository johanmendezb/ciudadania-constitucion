import type { Metadata } from "next";
import Link from "next/link";
import { getRegistry } from "@/content/loader";
import { formatDate } from "@/lib/format";
import { lastReviewDate } from "@/lib/review";

export const metadata: Metadata = { title: "Seguimiento del trámite" };

export default function TrackingPage() {
  const last = lastReviewDate(getRegistry());
  return (
    <>
      <h1 className="text-2xl font-bold">Seguimiento del trámite</h1>
      <p>
        <strong>Última revisión registrada: {last ? formatDate(last) : "aún sin registros"}.</strong>{" "}
        Esta fecha se calcula a partir del evento o la corrección más reciente del contenido.
      </p>
      <section aria-labelledby="como" className="space-y-2">
        <h2 id="como" className="text-xl font-semibold">Cómo hacemos el seguimiento</h2>
        <ul className="list-disc space-y-1 pl-6">
          <li>Revisamos a diario mientras haya sesiones las fuentes oficiales de la Cámara de Representantes y del Senado, y prensa reconocida.</li>
          <li>Cada evento se registra con fecha, fuente y una etiqueta de certeza: oficial o reportado.</li>
          <li>Conservamos el historial y las discrepancias entre fuentes; no las ocultamos.</li>
          <li>Ante una discrepancia, prevalece la fuente oficial.</li>
        </ul>
      </section>
      <section aria-labelledby="limites" className="space-y-2">
        <h2 id="limites" className="text-xl font-semibold">Límites</h2>
        <p>
          Puede haber retrasos entre un hecho y su registro, y fuera de sesiones la revisión no es diaria. Si ve un error,
          repórtelo en <Link className="text-blue-900 underline" href="/correcciones/">Correcciones</Link>. Más sobre fuentes
          en <Link className="text-blue-900 underline" href="/fuentes-y-metodologia/">Fuentes y metodología</Link>.
        </p>
      </section>
    </>
  );
}
