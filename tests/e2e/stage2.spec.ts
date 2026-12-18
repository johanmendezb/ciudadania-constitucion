import { expect, test } from "@playwright/test";

const ALL = [
  "/",
  "/como-me-afecta/",
  "/como-me-afecta/trabajador/",
  "/como-me-afecta/empresa/",
  "/temas/",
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
  test(`${path} muestra el contador de avance y el pie con el corte`, async ({ page }) => {
    await page.goto(path);
    const bar = page.getByRole("region", { name: /^Faltan \d+ pasos? para que sea ley/ }).first();
    await expect(bar).toBeVisible();
    const footer = page.getByRole("contentinfo");
    await expect(footer).toContainText("Corte de la investigación: 17 de diciembre de 2026");
    await expect(footer).toContainText("no es ley vigente");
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

test("inicio: selector de perfiles, temas y herramientas", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 2, name: "¿Quién eres?" })).toBeVisible();
  await expect(page.locator('main a[href^="/como-me-afecta/"]')).toHaveCount(8);
  await expect(page.locator('main a[href^="/como-me-afecta/"]').first()).toContainText("Ciudadano o ciudadana");
  await expect(page.getByRole("heading", { level: 2, name: "El Estado y tus derechos" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Tu bolsillo" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 3, name: "¿Qué poderes le daría al Presidente?" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Ver los 8 temas/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Ver los 9 temas/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Simula tu caso/ }).first()).toBeVisible();
  await expect(page.locator('section[aria-labelledby="como-usar"] ol > li')).toHaveCount(4);
  await expect(page.getByRole("heading", { level: 2, name: "Cómo usar esta página" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Qué puedes hacer ahora" })).toBeVisible();
  await expect(page.getByText("No necesitas presentar una tutela para ejercer tu ciudadanía")).toBeVisible();
  expect(await page.locator('a[href^="/temas/"]').count()).toBeGreaterThanOrEqual(6);
});

test("pagina de perfil: temas con enlace al tema completo", async ({ page }) => {
  await page.goto("/como-me-afecta/trabajador/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("trabajador");
  await expect(page.getByRole("link", { name: /Ver tema completo/ }).first()).toBeVisible();
});

test("tema: pregunta como H1, estado en palabras y ficha completa", async ({ page }) => {
  await page.goto("/temas/sobretasa-de-renta/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("?");
  await expect(page.getByRole("heading", { level: 2, name: "¿En qué va en el Congreso?" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Para profundizar" })).toBeVisible();
});

test("tema: un ejemplo con OCR muestra la advertencia en la fuente", async ({ page }) => {
  await page.goto("/temas/sobretasa-de-renta/");
  const ocr = page.locator("article", { hasText: "Texto oficial leído por OCR" }).first();
  if ((await ocr.count()) === 0) test.skip(true, "ningun ejemplo con base texto-ocr");
  await ocr.getByText("Fuente", { exact: true }).click();
  await expect(ocr.getByText(/cotejan a mano/)).toBeVisible();
});

test("qué puedo hacer: enlazado desde la navegacion y con sus seis acciones", async ({ page }) => {
  await page.goto("/");
  const link = page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Qué puedo hacer" });
  await expect(link).toHaveAttribute("href", "/#que-hacer");
  const section = page.locator("#que-hacer");
  await expect(section.locator("ul > li")).toHaveCount(6);
  await expect(section.getByRole("link", { name: "Escribir a los ponentes" })).toHaveAttribute("href", "/documentos/observacion-ponentes/");
  await expect(section.getByRole("link", { name: "Preparar mi derecho de petición" })).toHaveAttribute("href", "/documentos/derecho-peticion/");
  await expect(section.getByRole("link", { name: /Busca a tu senador en la página del Senado/ })).toHaveAttribute("href", /senado\.gov\.co/);
  await expect(section.getByRole("link", { name: /Busca a tu representante/ })).toHaveAttribute("href", /camara\.gov\.co/);
  await expect(section.getByText("Si se convoca una audiencia, la publicamos aquí.")).toBeVisible();
  await expect(section.getByRole("link", { name: "Ver convocatorias" })).toHaveAttribute("href", "/seguimiento/");
  // El Senado no ha votado el articulo 7 segun el estado derivado.
  await expect(section.getByText(/El Senado todavía no vota el artículo 7/)).toBeVisible();
});

test("ninguna pagina dice 'ficticio'", async ({ page }) => {
  for (const path of ALL) {
    await page.goto(path);
    const text = await page.locator("body").innerText();
    expect(text.toLowerCase(), path).not.toContain("ficticio");
  }
});

test("menu movil: se abre y navega", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Menú" });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Temas" }).click();
  await expect(page).toHaveURL(/\/temas\/$/);
});

const TOPIC_SLUGS = [
  "arancel-judicial-habeas-data",
  "articulo-7-facultades-extraordinarias",
  "austeridad-empleo-contratos-estado",
  "cajas-de-compensacion",
  "combustibles-energia",
  "cotizacion-salud-por-tramos",
  "dian-nuevos-poderes",
  "exoneracion-aportes-3-smlmv",
  "fondos-publicos-regiones",
  "impuestos-cigarrillos-cerveza-bebidas-vehiculos",
  "iva-lo-que-compro",
  "plataformas-compras-exterior",
  "renta-personas-naturales",
  "seguridad-social-salud-pensiones-cesante",
  "sobretasa-de-renta",
  "tenderos-pequenos-negocios",
  "venta-activos-estado",
];

test("tema en movil: el primer ejemplo empieza en las primeras dos pantallas y la pagina es escaneable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  for (const slug of TOPIC_SLUGS) {
    await page.goto(`/temas/${slug}/`);
    const y = await page.locator("main article").first().evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    expect(y, `${slug}: primer ejemplo`).toBeLessThan(1700);
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    expect(h, `${slug}: altura total`).toBeLessThan(9000);
  }
});
