import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const axe = async (page: import("@playwright/test").Page) => {
  await page.evaluate(() => document.querySelectorAll("details").forEach((d) => d.setAttribute("open", "")));
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  return r.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
};

test("orientador: accion publica bloqueada mientras el proyecto esta en tramite (T-01)", async ({ page }) => {
  await page.goto("/rutas-ciudadanas/");
  await page.getByLabel("Quiero cuestionar una norma frente a la Constitución").check();
  await page.getByLabel(/Creo que un texto concreto contradice/).check();
  const r = page.getByTestId("orientador-result");
  await expect(r).toHaveAttribute("data-leaf", "accion-publica-bloqueada");
  await expect(r).toHaveAttribute("data-blocked", "si");
  await expect(r).toContainText("todavía no hay una norma vigente");
  await expect(r).toContainText("Observaciones a ponentes");
  await expect(r.getByRole("link", { name: "Abrir" }).first()).toBeVisible();
});

test("orientador: no me gusta la reforma no es un cargo (T-03), tutela abstracta (docs/10), JEP (T-05)", async ({ page }) => {
  await page.goto("/rutas-ciudadanas/");
  await page.getByLabel("Quiero cuestionar una norma frente a la Constitución").check();
  await page.getByLabel(/No me gusta la reforma/).check();
  await expect(page.getByTestId("orientador-result")).toContainText("no es un cargo de inconstitucionalidad");
  await page.getByLabel(/artículo 7 puede acabar con la JEP/).check();
  await expect(page.getByTestId("orientador-result")).toContainText("no permite acabar con la JEP");
  await page.getByLabel(/Me están afectando un derecho fundamental/).check();
  await page.getByLabel("Una ley o un proyecto de ley en general").check();
  await expect(page.getByTestId("orientador-result")).toHaveAttribute("data-leaf", "tutela-abstracta");
});

test("accion publica: pagina deshabilitada con explicacion (T-01)", async ({ page }) => {
  await page.goto("/documentos/accion-publica/");
  await expect(page.getByTestId("gate-blocked")).toHaveAttribute("data-reason", "en-tramite");
  await expect(page.getByRole("button", { name: "Generar borrador" })).toHaveCount(0);
  await expect(page.getByTestId("editorial-mark")).toHaveText("Plantilla pendiente de revisión jurídica");
  await expect(page.getByRole("link", { name: "Observaciones a ponentes" })).toBeVisible();
});

test("tutela: bloquea una ley en abstracto y muestra la puerta (T-04)", async ({ page }) => {
  await page.goto("/documentos/tutela/");
  await page.getByLabel(/¿Qué quieres cuestionar\?/).selectOption("ley-en-general");
  await expect(page.getByTestId("tutela-gate")).toHaveAttribute("data-blocked", "si");
  await expect(page.getByRole("button", { name: "Generar borrador" })).toBeDisabled();
});

test("tutela: una situacion concreta completa habilita el borrador", async ({ page }) => {
  await page.goto("/documentos/tutela/");
  await page.getByLabel(/¿Qué quieres cuestionar\?/).selectOption("situacion-concreta");
  await page.getByLabel(/Hechos \(qué pasó/).fill("El 3 de marzo la entidad me negó el servicio sin dar ninguna explicación y sigue negándolo.");
  await page.getByLabel(/Derecho fundamental que consideras/).fill("Salud");
  await page.getByLabel(/Autoridad o particular responsable/).fill("La entidad X");
  await page.getByLabel(/¿La afectación existe todavía\?/).selectOption("actual");
  await page.getByLabel(/¿Hay otro medio judicial/).selectOption("no-hay");
  await page.getByLabel(/¿Cuándo ocurrieron los hechos/).selectOption("reciente");
  await page.getByLabel(/¿Qué le pides al juez\?/).fill("Que se ordene prestar el servicio.");
  await expect(page.getByTestId("tutela-gate")).toHaveAttribute("data-verdict", "posible_ruta");
  await page.getByRole("button", { name: "Generar borrador" }).click();
  const txt = await page.getByTestId("draft-text").inputValue();
  expect(txt).toContain("Hechos aportados por ti");
  expect(txt).toContain("Borrador. No es asesoría jurídica.");
});

test("observacion a ponentes: genera, edita y descarga .md y .docx", async ({ page }) => {
  await page.goto("/documentos/observacion-ponentes/?temas=articulo-7-facultades-extraordinarias");
  await expect(page.getByRole("checkbox", { name: /Artículo 7/ })).toBeChecked();
  await page.getByLabel(/¿A quién va dirigido\?/).selectOption("ponentes");
  await page.getByLabel(/Tu preocupación o pregunta/).fill("No entiendo qué entidades quedarían cubiertas.");
  await page.getByRole("button", { name: "Generar borrador" }).click();
  const area = page.getByTestId("draft-text");
  await expect(area).toHaveValue(/No entiendo qué entidades/);
  await expect(area).toHaveValue(/\[Tu nombre completo\]/);
  const [md] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Descargar .md" }).click()]);
  expect(md.suggestedFilename()).toBe("observacion-ponentes.md");
  const [docx] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Descargar .docx" }).click()]);
  expect(docx.suggestedFilename()).toBe("observacion-ponentes.docx");
});

test("selector de articulos: agrupado por tema, seleccionar todo el tema y busqueda", async ({ page }) => {
  await page.goto("/documentos/observacion-ponentes/");
  const groups = page.getByTestId("tema-grupo");
  expect(await groups.count()).toBeGreaterThan(3);
  // Cerrados por defecto: los artículos no se ven hasta abrir un tema.
  await expect(page.getByRole("checkbox", { name: "Seleccionar todo el tema" }).first()).toBeHidden();
  await expect(page.getByTestId("articulos-conteo")).toHaveText("Elegiste 0 artículos de 0 temas");
  const first = groups.first();
  await first.locator("summary").click();
  const items = first.locator('input[type="checkbox"]');
  const n = await items.count();
  expect(n).toBeGreaterThan(1);
  await first.getByRole("checkbox", { name: "Seleccionar todo el tema" }).check();
  await expect(page.getByTestId("articulos-conteo")).toHaveText(`Elegiste ${n - 1} ${n - 1 === 1 ? "artículo" : "artículos"} de 1 tema`);
  await first.getByRole("checkbox", { name: "Seleccionar todo el tema" }).uncheck();
  await expect(page.getByTestId("articulos-conteo")).toHaveText("Elegiste 0 artículos de 0 temas");
  // Búsqueda: filtra grupos y artículos.
  const total = await groups.count();
  await page.getByLabel("Buscar un tema o artículo").fill("gasolina");
  const filtered = await groups.count();
  expect(filtered).toBeGreaterThan(0);
  expect(filtered).toBeLessThan(total);
  await expect(page.getByRole("checkbox", { name: /IVA sobre gasolina/ })).toBeVisible();
  await page.getByLabel("Buscar un tema o artículo").fill("zzzxxyy");
  await expect(page.getByText("No hay temas ni artículos que coincidan")).toBeVisible();
});

test("selector de articulos: los temas preseleccionados se abren", async ({ page }) => {
  await page.goto("/documentos/observacion-ponentes/?temas=articulo-7-facultades-extraordinarias");
  const open = page.locator('[data-testid="tema-grupo"][open]');
  await expect(open).toHaveCount(1);
  await expect(page.getByTestId("articulos-conteo")).toContainText("Elegiste 1 artículo de 1 tema");
});

test("derecho de peticion cita el art. 23 y la Ley 1755", async ({ page }) => {
  await page.goto("/documentos/derecho-peticion/");
  await page.getByLabel(/¿A qué autoridad/).fill("Ministerio de Hacienda y Crédito Público");
  await page.getByLabel("Buscar un tema o artículo").fill("Artículo 7");
  await page.getByRole("checkbox", { name: /Artículo 7/ }).first().check();
  await page.getByRole("checkbox", { name: /Cuáles entidades/ }).check();
  await page.getByRole("button", { name: "Generar borrador" }).click();
  const v = await page.getByTestId("draft-text").inputValue();
  expect(v).toContain("art. 23");
  expect(v).toContain("Ley 1755 de 2015");
});

for (const path of ["/rutas-ciudadanas/", "/documentos/", "/documentos/observacion-ponentes/", "/documentos/derecho-peticion/", "/documentos/tutela/", "/documentos/accion-publica/"]) {
  test(`axe: ${path}`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const v = await axe(page);
    expect(v, JSON.stringify(v.map((x) => ({ id: x.id, nodes: x.nodes.map((n) => n.html.slice(0, 200)) })), null, 2)).toEqual([]);
  });
}
