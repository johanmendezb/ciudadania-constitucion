export function ProjectStatusBanner() {
  const preview = process.env.CONTENT_MODE === "preview";
  return (
    <div role="region" aria-label="Aviso general" className="border-b-2 border-amber-800 bg-amber-100 px-4 py-3 text-sm text-amber-950">
      <p>
        <span aria-hidden="true">⚠ </span>
        <strong>Sitio informativo, no es asesoría jurídica.</strong> Un proyecto de ley en trámite no es norma
        vigente. El estado de cada proyecto se muestra por cámara, con fecha y con lo que falta.
      </p>
      {preview ? (
        <p className="mt-1">
          <strong>Modo vista previa:</strong> se muestra contenido en borrador y de ejemplo ficticio.
        </p>
      ) : null}
    </div>
  );
}
