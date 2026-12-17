# 24. Infraestructura y páginas generales

## Qué se construyó

- **CI** (`.github/workflows/ci.yml`): en push y pull request corre install con lockfile congelado, lint, typecheck, test, build, instala Chromium y corre `pnpm test:e2e` (preview) y `pnpm test:e2e:prod` (sin `CONTENT_MODE`). Insignia en `README.md`.
- **Modo preview para la revisión jurídica (D-027, por registrar)**: `CONTENT_MODE=preview` como build arg incluye borradores. En ese build toda página muestra el aviso fijo y sin botón de cierre "Borrador en revisión jurídica. No es una publicación. Contenido sin aprobar.", lleva `<meta name="robots" content="noindex, nofollow">` y `/robots.txt` con `Disallow: /`. Sin `CONTENT_MODE` (producción) no hay aviso, ni noindex, y robots permite el rastreo.
- **Servidor**: `nginx:1.27-alpine`, escucha en `$PORT` (plantilla con envsubst, `docker/default.conf.template`). Si existen `PREVIEW_USER` y `PREVIEW_PASSWORD`, `docker/15-auth.sh` genera el htpasswd al arrancar con `openssl passwd -apr1` y activa autenticación básica. Nada de esto queda en la imagen.
- **Páginas generales** (visibles también en producción): `/privacidad`, `/correcciones` (registro desde `content/changelog.json`, con plantilla de issue `.github/ISSUE_TEMPLATE/correccion.yml`), `/seguimiento` (fecha de última revisión calculada del evento o corrección más reciente, en `src/lib/review.ts`). Pie de página con avisos de docs/10 §7 y enlaces. Línea de seguimiento en el inicio. `CONTRIBUTING.md`.
- Las entradas del registro de correcciones que apuntan a contenido no visible en el modo (por ejemplo borradores) se ocultan en producción; así no se muestran hechos del proyecto.
- Se añadieron tres entradas del 2026-12-17 a `content/changelog.json` (fecha de votaciones del Senado, numeración del art. 22, cajas art. 28 frente a 32).

## Ejecutar la vista previa en local

```
docker build --build-arg CONTENT_MODE=preview -t cc-preview .
docker run --rm -e PORT=8091 -e PREVIEW_USER=revisor -e PREVIEW_PASSWORD=prueba-local -p 8091:8091 cc-preview
curl -u revisor:prueba-local http://localhost:8091/
```

Producción: `docker build -t cc-prod .` y `docker run --rm -e PORT=8092 -p 8092:8092 cc-prod`.

## Verificación con docker (2026-12-17)

```
preview sin credenciales:    401
preview credenciales malas:  401
preview revisor/prueba-local: 200   (meta noindex, banner y robots Disallow: / presentes)
produccion /:                200
produccion /seguimiento/:    200     (sin banner, sin noindex, robots Allow: /)
15-auth.sh: autenticacion basica activada   (preview)
15-auth.sh: sin autenticacion               (produccion; sin .htpasswd en el contenedor)
```

Pruebas: `pnpm check` 0 con y sin `CONTENT_MODE=preview` (51 unitarias); `pnpm test:e2e` 60 pasan; `pnpm test:e2e:prod` 5 pasan.

## Variables en Railway (solo nombres)

`PORT`, `CONTENT_MODE` (como build arg: `preview` para el servicio de revisión), `PREVIEW_USER`, `PREVIEW_PASSWORD`.
