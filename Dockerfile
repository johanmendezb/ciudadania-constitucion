# Etapa de build: exporta el sitio estatico (D-015).
# CONTENT_MODE vacio (por defecto): produccion, solo contenido con editorialStatus "published".
# CONTENT_MODE=preview: incluye borradores, muestra el aviso de revision juridica y bloquea indexacion (D-027).
FROM node:20-alpine AS build
ARG CONTENT_MODE=""
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@10.19.0 --activate
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN if [ -n "$CONTENT_MODE" ]; then CONTENT_MODE="$CONTENT_MODE" pnpm build; else env -u CONTENT_MODE pnpm build; fi

# Etapa de ejecucion: nginx sobre /out, escucha en $PORT (Railway lo inyecta).
# Si PREVIEW_USER y PREVIEW_PASSWORD estan definidas, se activa autenticacion basica; el htpasswd
# se genera al iniciar el contenedor y nunca queda dentro de la imagen.
FROM nginx:1.27-alpine AS run
RUN apk add --no-cache openssl
COPY --from=build /app/out /usr/share/nginx/html
COPY docker/default.conf.template /etc/nginx/templates/default.conf.template
COPY docker/15-auth.sh /docker-entrypoint.d/15-auth.sh
RUN chmod +x /docker-entrypoint.d/15-auth.sh && : > /etc/nginx/auth.conf
ENV PORT=8080
EXPOSE 8080
