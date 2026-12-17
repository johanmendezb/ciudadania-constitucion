# Etapa de build: exporta el sitio estatico (D-015). CONTENT_MODE queda sin definir a proposito:
# en produccion solo se incluye contenido con editorialStatus "published".
FROM node:20-alpine AS build
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@10.19.0 --activate
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN env -u CONTENT_MODE pnpm build

# Etapa de ejecucion: servidor estatico minimo sobre /out, escucha en $PORT (Railway lo inyecta).
FROM node:20-alpine AS run
WORKDIR /srv
RUN npm install -g serve@14.2.8
COPY --from=build /app/out ./out
ENV PORT=3000
EXPOSE 3000
CMD ["sh", "-c", "serve out -l tcp://0.0.0.0:${PORT}"]
