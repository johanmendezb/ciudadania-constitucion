import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PATH = "/proyectos/pl-477-2026/articulos/pl-477-2026-cajas-adres/";

test("articulo de cajas: texto oficial con fuente y pagina, y etiqueta de OCR donde aplica", async ({ page }) => {
  await page.goto(PATH);
  await expect(page.getByText(/Texto oficial transcrito de .*, p\. 454/).first()).toBeVisible();
  await expect(page.getByText("Transcripción por OCR, pendiente de cotejo manual").first()).toBeVisible();
  await expect(page.getByText("Texto oficial aún no transcrito")).toHaveCount(0);
});

test("comparador F-03: dos versiones, diff por palabras con ins/del y etiquetas de texto, sin color solo", async ({ page }) => {
  await page.goto(PATH);
  const cmp = page.getByRole("region", { name: "Comparar versiones" });
  await expect(cmp).toBeVisible();
  const base = cmp.getByLabel("Versión base");
  const other = cmp.getByLabel("Versión comparada");
  expect(await base.locator("option").count()).toBe(4);
  // radicado (art. 22) contra ponencia de primer debate (art. 28): cambia 1 punto por 0,5 puntos
  await base.selectOption({ index: 0 });
  await other.selectOption({ index: 1 });
  const summary = cmp.getByTestId("diff-summary");
  await expect(summary).toContainText(/palabras agregadas y .* palabras eliminadas/);
  const out = cmp.getByTestId("diff-output");
  expect(await out.locator("ins").count()).toBeGreaterThan(0);
  expect(await out.locator("del").count()).toBeGreaterThan(0);
  await expect(out.locator("ins .sr-only").first()).toHaveText("[Agregado: ");
  await expect(out.locator("del .sr-only").first()).toHaveText("[Eliminado: ");
  // misma version en ambos lados: no hay diff
  await other.selectOption({ index: 0 });
  await expect(summary).toContainText("Elija dos versiones distintas");
  await expect(cmp.getByTestId("diff-output")).toHaveCount(0);
  // con una version OCR se advierte
  await other.selectOption({ index: 2 });
  await expect(cmp).toContainText("transcripción por OCR, pendiente de cotejo manual");
});

test("articulo con comparador: sin violaciones axe serias o criticas (WCAG 2.2 AA)", async ({ page }) => {
  await page.goto(PATH);
  await page.getByLabel("Versión comparada").selectOption({ index: 1 });
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(serious, JSON.stringify(serious.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.html) })), null, 2)).toEqual([]);
});

test("renta ET 241: el comparador no mezcla camaras y cada version conserva su numeracion", async ({ page }) => {
  await page.goto("/proyectos/pl-477-2026/articulos/pl-477-2026-renta-et-241-tabla/");
  await expect(page.getByRole("region", { name: "Comparar versiones" })).toContainText("no mezcla textos");
  await expect(page.getByRole("heading", { level: 2, name: /Artículo 48/ })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: /Artículo 60/ })).toBeVisible();
});

test("ficha de tema con texto OCR: etiqueta de fuente, pagina y advertencia de OCR", async ({ page }) => {
  await page.goto("/proyectos/pl-477-2026/articulos/pl-477-2026-art-7-facultades-extraordinarias/");
  await expect(page.getByText(/Texto oficial transcrito de .*, p\. 30-32/).first()).toBeVisible();
  await expect(page.getByText("Transcripción por OCR, pendiente de cotejo manual").first()).toBeVisible();
});

test("ficha de cajas: estado derivado muestra eliminacion reportada en Camara y Senado", async ({ page }) => {
  await page.goto("/temas/cajas-de-compensacion/");
  await page.evaluate(() => document.querySelectorAll("details").forEach((d) => d.setAttribute("open", "")));
  const body = page.locator("main");
  await expect(body.getByText(/Eliminado por proposición \(la Cámara de Representantes\)/).first()).toBeVisible();
  await expect(body.getByText(/Eliminado por proposición \(el Senado\)/).first()).toBeVisible();
  await expect(body.getByText("Votación reportada por prensa, pendiente de acta").first()).toBeVisible();
});
