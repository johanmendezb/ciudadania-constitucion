import { defineConfig } from "@playwright/test";

// E2E_MODE=prod: construye SIN CONTENT_MODE (como produccion) y corre tests/e2e-prod.
// Por defecto: modo preview (contenido en borrador y de ejemplo) y tests/e2e.
const prod = process.env.E2E_MODE === "prod";
const PORT = prod ? 4174 : 4173;
const DIST = prod ? "out-e2e-prod" : "out-e2e";
const BUILD_ENV = prod ? "env -u CONTENT_MODE" : "CONTENT_MODE=preview";

export default defineConfig({
  testDir: prod ? "tests/e2e-prod" : "tests/e2e",
  timeout: 60_000,
  reporter: "list",
  use: { baseURL: `http://localhost:${PORT}` },
  webServer: {
    // Exporta el sitio a un directorio aparte y lo sirve.
    command: `${BUILD_ENV} NEXT_DIST_DIR=${DIST} pnpm exec next build && pnpm exec serve ${DIST} -l ${PORT}`,
    url: `http://localhost:${PORT}`,
    timeout: 240_000,
    reuseExistingServer: false,
  },
  projects: [{ name: "chromium", use: { browserName: "chromium" } }],
});
