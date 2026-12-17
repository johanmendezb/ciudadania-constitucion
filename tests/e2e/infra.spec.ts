import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const pages = [
  { name: "privacidad", path: "/privacidad/", heading: "Privacidad" },
  { name: "correcciones", path: "/correcciones/", heading: "Correcciones" },
  { name: "seguimiento", path: "/seguimiento/", heading: "Seguimiento del trámite" },
];

for (const p of pages) {
  test(`${p.name} carga, tiene avisos de pie y no tiene violaciones axe serias`, async ({ page }) => {
    const res = await page.goto(p.path);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(p.heading);
    const footer = page.getByRole("contentinfo");
    await expect(footer).toContainText("Esto es información general, no asesoría jurídica");
    await expect(footer).toContainText("Revisa siempre el texto oficial");
    for (const name of ["Fuentes y metodología", "Seguimiento", "Correcciones", "Privacidad", "Código fuente (GitHub)"]) {
      await expect(footer.getByRole("link", { name })).toBeVisible();
    }
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious, JSON.stringify(serious.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.html) })), null, 2)).toEqual([]);
  });
}

test("correcciones lista las correcciones del 17 de diciembre de 2026", async ({ page }) => {
  await page.goto("/correcciones/");
  await expect(page.getByText("17 de diciembre de 2026").first()).toBeVisible();
  await expect(page.getByText("noche del 16 de diciembre")).toBeVisible();
  await expect(page.getByRole("link", { name: /issue de corrección/ })).toHaveAttribute("href", /issues\/new/);
});

test("seguimiento no promete mas de lo que hace y muestra la ultima revision", async ({ page }) => {
  await page.goto("/seguimiento/");
  await expect(page.getByText("Revisamos a diario mientras haya sesiones")).toBeVisible();
  await expect(page.getByText("Puede haber retrasos")).toBeVisible();
  await expect(page.getByText("prevalece la fuente oficial")).toBeVisible();
  await expect(page.getByText(/Última revisión registrada: \d+ de \w+ de \d{4}/)).toBeVisible();
});

test("inicio enlaza al seguimiento diario con la ultima revision", async ({ page }) => {
  await page.goto("/");
  const link = page.getByRole("link", { name: /Seguimiento diario del trámite · última revisión: \d+ de/ });
  await expect(link).toHaveAttribute("href", "/seguimiento/");
});

test("privacidad declara lo que no se recoge y su contacto", async ({ page }) => {
  await page.goto("/privacidad/");
  await expect(page.getByText("pendiente de revisión jurídica")).toBeVisible();
  await expect(page.getByText("No hay cuentas")).toBeVisible();
  await expect(page.getByRole("link", { name: /issues públicos/ })).toHaveAttribute("href", /github\.com\/johanmendezb\/ciudadania-constitucion\/issues/);
});

test("build preview: banner no descartable, noindex y robots.txt que bloquea todo", async ({ page, request }) => {
  await page.goto("/");
  const banner = page.getByRole("region", { name: "Borrador en revisión jurídica" });
  await expect(banner).toContainText("Borrador en revisión jurídica. No es una publicación. Contenido sin aprobar.");
  await expect(banner.getByRole("button")).toHaveCount(0);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toMatch(/Disallow: \//);
});

test("el banner de preview aparece en todas las paginas nuevas", async ({ page }) => {
  for (const p of pages) {
    await page.goto(p.path);
    await expect(page.getByRole("region", { name: "Borrador en revisión jurídica" })).toBeVisible();
  }
});
