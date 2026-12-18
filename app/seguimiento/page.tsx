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
      <h1 className="text-3xl font-semibold md:text-4xl">Seguimiento del trámite</h1>
      <p>
        <strong>Última revisión registrada: {last ? formatDate(last) : "aún sin registros"}.</strong>{" "}
        La fecha sale del evento o la corrección más reciente.
      </p>
      <section aria-labelledby="como" className="space-y-2">
        <h2 id="como" className="text-2xl font-semibold">Cómo hacemos el seguimiento</h2>
        <ul className="list-disc space-y-1 pl-6">
          <li>Revisamos a diario mientras haya sesiones las fuentes oficiales de la Cámara de Representantes y del Senado, y prensa reconocida.</li>
          <li>Cada evento se registra con su fecha, su fuente y una etiqueta que dice si es oficial o reportado.</li>
          <li>Conservamos el historial y las discrepancias entre fuentes.</li>
          <li>Ante una discrepancia, prevalece la fuente oficial.</li>
        </ul>
      </section>
      <section aria-labelledby="limites" className="space-y-2">
        <h2 id="limites" className="text-2xl font-semibold">Límites</h2>
        <p>
          Puede haber retraso entre un hecho y su registro. Fuera de sesiones la revisión no es diaria. Si ves un error,
          repórtalo en <Link className="" href="/correcciones/">Correcciones</Link>. Más sobre fuentes
          en <Link className="" href="/fuentes-y-metodologia/">Fuentes y metodología</Link>.
        </p>
      </section>
    </>
  );
}
