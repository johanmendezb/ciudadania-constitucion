import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function axeOk(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(serious, JSON.stringify(serious.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.html) })), null, 2)).toEqual([]);
}

async function next(page: Page, name: RegExp | string = /^Siguiente/) {
  await page.getByRole("button", { name }).click();
}

test("el simulador tiene el aviso, el enlace de navegacion y el boton del inicio", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Simula tu caso" }).first().click();
  await expect(page).toHaveURL(/\/simulador\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Simula tu caso" })).toBeVisible();
  await expect(page.getByText(/Compara lo que pasa hoy con lo que diría la reforma/)).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Simula tu caso" })).toBeVisible();
});

test("trabajador: salud por tramos, con axe, foco y sin datos en la URL ni en localStorage (T-11)", async ({ page }) => {
  const posted: string[] = [];
  page.on("request", (r) => {
    if (r.method() !== "GET") posted.push(r.url());
  });
  await page.goto("/simulador/");
  await axeOk(page);
  // Error anunciado si no se elige nada
  await next(page);
  await expect(page.locator('[role="alert"]:not(#__next-route-announcer__)')).toContainText("Elige al menos una opción");
  await page.getByRole("checkbox", { name: /Mi trabajo/ }).check();
  await next(page);
  await expect(page.getByRole("heading", { name: "Tu situación" })).toBeFocused();
  await page.getByRole("checkbox", { name: /Trabajo con contrato/ }).check();
  await next(page);
  await expect(page.getByRole("heading", { name: "Tus datos" })).toBeFocused();
  // Faltan datos: se anuncia el error
  await next(page);
  await expect(page.locator('[role="alert"]:not(#__next-route-announcer__)')).toContainText("Falta");
  await page.getByRole("radio", { name: /Trabajo con contrato \(empleado\)/ }).check();
  await page.getByRole("textbox", { name: "Ingreso base de cotización mensual", exact: true }).fill("4,57391");
  await page.getByText("¿Por qué te lo preguntamos?").first().click();
  await axeOk(page);
  await next(page);
  await expect(page.getByRole("heading", { name: "Resumen de tus datos" })).toBeFocused();
  await expect(page.getByText(/4,574 SMLMV/)).toBeVisible();
  await next(page, "Calcular");
  await expect(page.getByRole("heading", { name: "Resultados" })).toBeFocused();
  const card = page.getByRole("article", { name: /Cotización a salud/ });
  await expect(card).toContainText("Hoy (ley vigente)");
  await expect(card).toContainText("Con la reforma");
  await expect(card).toContainText("Ver el cálculo");
  await expect(page.getByText("Esto no es asesoría; la medida está en trámite.")).toBeVisible();
  await axeOk(page);
  // T-11: ni la URL ni el almacenamiento ni peticiones con datos
  expect(page.url()).not.toMatch(/4[.,]?57|\?|#/);
  const stored = await page.evaluate(() => JSON.stringify({ l: { ...localStorage }, s: { ...sessionStorage }, c: document.cookie }));
  expect(stored).not.toMatch(/4[.,]?57/);
  expect(stored).toBe('{"l":{},"s":{},"c":""}');
  expect(posted).toEqual([]);
  await next(page, /^Qué puedo hacer/);
  await expect(page.getByRole("heading", { name: "Qué puedes hacer" })).toBeFocused();
  const link = page.getByRole("link", { name: /Quiero hacer algo con esto/ });
  const href = (await link.getAttribute("href")) ?? "";
  expect(href).toContain("/rutas-ciudadanas/?desde=simulador");
  expect(href).toContain("salud-cotizacion");
  expect(href).not.toMatch(/4[.,]?57/);
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: /Descargar mi resumen/ }).click()]);
  const path = await download.path();
  const md = (await import("node:fs")).readFileSync(path, "utf8");
  expect(md).toContain("sin datos personales");
  expect(md).not.toMatch(/4[.,]?57/);
});

test("empleador: sociedad con un trabajador de 5 SMLMV", async ({ page }) => {
  await page.goto("/simulador/");
  await page.getByRole("checkbox", { name: /Mi empresa/ }).check();
  await next(page);
  await page.getByRole("checkbox", { name: /Tengo una empresa o sociedad/ }).check();
  await next(page);
  await page.getByRole("radio", { name: /Sociedad o persona jurídica/ }).check();
  await page.getByRole("group", { name: /declara el impuesto de renta/ }).getByLabel("Sí").check();
  await page.getByRole("textbox", { name: "Salario mensual de uno de tus trabajadores", exact: true }).fill("5");
  await page.getByRole("textbox", { name: "Renta líquida gravable de la empresa en el año", exact: true }).fill("40000");
  await page.getByRole("group", { name: /entidad financiera/ }).getByLabel("No").check();
  await page.getByRole("group", { name: /carbón, petróleo/ }).getByLabel("No").check();
  await page.getByRole("radio", { name: "2028" }).check();
  await next(page);
  await next(page, "Calcular");
  const aportes = page.getByRole("article", { name: /Aportes de nómina/ });
  await expect(aportes).toContainText("0,5 SMLMV");
  const sobre = page.getByRole("article", { name: /Sobretasa/ });
  await expect(sobre).toContainText("sobretasa nueva");
  await axeOk(page);
});

test("afiliado a caja: Julian pierde el derecho con el texto propuesto (T-06) y el resultado dice que fue eliminado", async ({ page }) => {
  await page.goto("/simulador/");
  await page.getByRole("checkbox", { name: /Mi caja de compensación/ }).check();
  await next(page);
  await page.getByRole("checkbox", { name: /afiliado a una caja/ }).check();
  await next(page);
  await page.getByRole("textbox", { name: "Tu ingreso mensual", exact: true }).fill("1,8");
  await page.getByRole("textbox", { name: /Ingreso mensual de tu cónyuge/ }).fill("1,5");
  await page.getByRole("textbox", { name: "Horas que trabajas al mes", exact: true }).fill("160");
  // Cambiar a pesos convierte con el valor de 2026
  await page.getByLabel("Unidad de: Tu ingreso mensual").selectOption("COP");
  await expect(page.getByText("1 SMLMV = $1.750.905 (valor de 2026)").first()).toBeVisible();
  await page.getByLabel("Unidad de: Tu ingreso mensual").selectOption("SMLMV");
  await next(page);
  await next(page, "Calcular");
  const card = page.getByRole("article", { name: /Subsidio familiar/ });
  await expect(card).toContainText("3,3 SMLMV");
  await expect(card).toContainText("Eliminado en ambas cámaras (reportado)");
  await expect(card).toContainText("dejarías de cumplir");
  await axeOk(page);
});

test("renta: solo con pagos laborales avisa que faltan deducciones y no inventa un impuesto", async ({ page }) => {
  await page.goto("/simulador/");
  await page.getByRole("checkbox", { name: /Mis impuestos de renta/ }).check();
  await next(page);
  await next(page);
  await page.getByRole("textbox", { name: "Ingresos brutos del año", exact: true }).fill("900");
  await page.getByRole("textbox", { name: "Patrimonio bruto al 31 de diciembre", exact: true }).fill("1000");
  await page.getByRole("group", { name: /responsable del impuesto a las ventas/ }).getByLabel("No").check();
  await page.getByRole("textbox", { name: /Pagos laborales del año/ }).fill("4000");
  await next(page);
  await next(page, "Calcular");
  await expect(page.getByRole("article", { name: /Impuesto de renta según la tabla/ })).toContainText("falta tu renta líquida gravable");
  await expect(page.getByRole("article", { name: /Quién tiene que declarar/ })).toContainText("falta tu renta líquida gravable");
  await expect(page.getByRole("article", { name: /Descuento del 25%/ })).toContainText("790");
});

test("simulador a documento: la observacion a ponentes llega con los articulos del resultado y sin cifras", async ({ page }) => {
  await page.goto("/simulador/");
  await page.getByRole("checkbox", { name: /Mi trabajo/ }).check();
  await next(page);
  await page.getByRole("checkbox", { name: /Trabajo con contrato/ }).check();
  await next(page);
  await page.getByRole("radio", { name: /Trabajo con contrato \(empleado\)/ }).check();
  await page.getByRole("textbox", { name: "Ingreso base de cotización mensual", exact: true }).fill("4,57391");
  await next(page);
  await next(page, "Calcular");
  await next(page, /^Qué puedo hacer/);
  const link = page.getByRole("link", { name: /Preparar una observación a los ponentes/ });
  const href = (await link.getAttribute("href")) ?? "";
  expect(href).toContain("/documentos/observacion-ponentes/?");
  expect(href).toMatch(/temas=[^&]*cotizacion-salud-por-tramos/);
  expect(href).toContain("pv=");
  expect(href).not.toMatch(/4[.,]?57/);
  await expect(page.getByRole("link", { name: /Preparar un derecho de petición/ })).toHaveAttribute("href", /\/documentos\/derecho-peticion\/\?.*pv=/);
  await link.click();
  await expect(page).toHaveURL(/\/documentos\/observacion-ponentes\//);
  await expect(page.getByRole("checkbox", { name: /Ley 100 de 1993, art. 204/ })).toBeChecked();
  await page.getByLabel(/¿A quién va dirigido\?/).selectOption("ponentes");
  await page.getByLabel(/Tu preocupación o pregunta/).fill("Quiero entender el cambio en la cotización.");
  await page.getByRole("button", { name: "Generar borrador" }).click();
  const draft = await page.getByTestId("draft-text").inputValue();
  expect(draft).toMatch(/Ley 100/);
  expect(draft).not.toMatch(/4[.,]?57/);
});
