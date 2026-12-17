import { expect, test } from "@playwright/test";

const ALL = [
  "/",
  "/proyectos/ejemplo-ficticio/",
  "/proyectos/ejemplo-ficticio/articulos/ejemplo-ficticio-disposicion-a/",
  "/proyectos/pl-477-2026/",
  "/proyectos/pl-477-2026/articulos/pl-477-2026-art-7-facultades-extraordinarias/",
  "/proyectos/pl-477-2026/articulos/pl-477-2026-cajas-adres/",
  "/temas/articulo-7-facultades-extraordinarias/",
  "/temas/cajas-de-compensacion/",
  "/temas/renta-personas-naturales/",
  "/temas/exoneracion-aportes-3-smlmv/",
  "/temas/cotizacion-salud-por-tramos/",
  "/temas/sobretasa-de-renta/",
  "/rutas-ciudadanas/",
  "/glosario/",
  "/fuentes-y-metodologia/",
];

for (const path of ALL) {
  test(`${path} muestra el corte de investigacion y 'no es ley vigente'`, async ({ page }) => {
    await page.goto(path);
    const banner = page.getByRole("region", { name: "Aviso general" });
    await expect(banner).toContainText("Corte de la investigación: 17 de diciembre de 2026");
    await expect(banner).toContainText("No es ley vigente");
  });

  test(`${path} no contiene un 'Aprobado' suelto sin Cámara o Senado cerca`, async ({ page }) => {
    await page.goto(path);
    const text = (await page.locator("body").innerText()).replace(/\s+/g, " ");
    const bare: string[] = [];
    // Etiqueta "Aprobado" con mayuscula inicial (badge o evento). Debe decir quien: Cámara, Senado o comisiones (docs/03).
    for (const m of text.matchAll(/\bAprobad[oa]s?\b/g)) {
      const i = m.index ?? 0;
      const near = text.slice(Math.max(0, i - 150), i + 150);
      if (!/Cámara|Senado|[Cc]omisiones/.test(near)) bare.push(near);
    }
    expect(bare).toEqual([]);
  });
}

test("ficha del articulo 7: siete partes, ejemplo etiquetado y texto oficial transcrito", async ({ page }) => {
  await page.goto("/temas/articulo-7-facultades-extraordinarias/");
  const h2s = await page.getByRole("heading", { level: 2 }).allInnerTexts();
  expect(h2s).toEqual([
    "En una frase", "A quién podría afectar", "Ejemplo", "Estado", "Qué dice el artículo", "Qué no significa", "Fuentes y método",
  ]);
  await expect(page.getByText("Ejemplo ilustrativo, solo propuesta")).toBeVisible();
  await expect(page.getByText("Texto oficial aún no transcrito")).toHaveCount(0);
  await expect(page.getByText("Facultades extraordinarias para la reorganización y eficiencia del Estado").first()).toBeVisible();
  await expect(page.getByText("Pendiente:").first()).toBeVisible();
  await expect(page.getByText("105 a favor, 52 en contra")).toBeVisible();
});

test("ficha de cajas avisa que el art. 22 del radicado no es el de segundo debate", async ({ page }) => {
  await page.goto("/temas/cajas-de-compensacion/");
  await expect(page.getByText("no es el art. 22 de la ponencia de segundo debate")).toBeVisible();
});

test("rutas ciudadanas: arbol A/B/C, canales con URL exactas y lista de lo que no debe hacer", async ({ page }) => {
  await page.goto("/rutas-ciudadanas/");
  for (const letter of ["A.", "B.", "C."]) await expect(page.getByRole("heading", { level: 3, name: new RegExp(`^${letter}`) })).toBeVisible();
  await expect(page.locator('a[href="https://www.corteconstitucional.gov.co/sedeelectronica/"]').first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "Lo que esta plataforma no debe hacer" })).toBeVisible();
});

test("glosario: siglas expandidas con fuente y sin terminos omitidos", async ({ page }) => {
  await page.goto("/glosario/");
  await expect(page.getByText("Fondo de Solidaridad de Fomento al Empleo y Protección al Cesante (FOSFEC)")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Términos omitidos por falta de fuente" })).toHaveCount(0);
  await expect(page.getByText("Tutela", { exact: true })).toBeVisible();
});

test("inicio: tres accesos y enlaces a las fichas", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Entiende los cambios" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Simula tu caso/ })).toBeDisabled();
  await expect(page.getByRole("link", { name: "Conoce tus herramientas ciudadanas" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Artículo 7: facultades extraordinarias/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Cajas de compensación familiar y FOSFEC/ })).toBeVisible();
});

for (const slug of ["renta-personas-naturales", "exoneracion-aportes-3-smlmv", "cotizacion-salud-por-tramos", "sobretasa-de-renta"]) {
  test(`ficha ${slug}: siete partes, caja de pendientes y marcador de OCR`, async ({ page }) => {
    await page.goto(`/temas/${slug}/`);
    const h2s = await page.getByRole("heading", { level: 2 }).allInnerTexts();
    expect(h2s).toEqual([
      "En una frase", "A quién podría afectar", "Ejemplo", "Estado", "Qué dice el artículo", "Qué no significa", "Fuentes y método",
    ]);
    await expect(page.getByText("Pendiente de verificación", { exact: true })).toBeVisible();
    await expect(page.getByText("Ejemplo ilustrativo, solo propuesta")).toBeVisible();
    await expect(page.getByText("(cifra leída por OCR, pendiente de revisión manual)").first()).toBeVisible();
  });
}

test("inicio: enlaces a las cuatro fichas nuevas", async ({ page }) => {
  await page.goto("/");
  for (const name of [/Impuesto de renta de personas naturales/, /Exoneración de aportes/, /Cotización a salud/, /Sobretasa de renta/]) {
    await expect(page.getByRole("link", { name })).toBeVisible();
  }
});
