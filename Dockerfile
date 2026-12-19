# syntax=docker/dockerfile:1
FROM oven/bun:1 AS deps
WORKDIR /app
COPY package.json bun.lock turbo.json ./
COPY apps ./apps
COPY packages ./packages
RUN bun install --frozen-lockfile

FROM deps AS client-build
ARG VITE_TRPC_URL
ENV VITE_TRPC_URL=$VITE_TRPC_URL
WORKDIR /app/apps/client
# Typechecking runs in the repo CI job; the image build only transpiles.
RUN bunx vite build

FROM nginx:alpine AS client
COPY --from=client-build /app/apps/client/dist /usr/share/nginx/html
RUN printf 'server{listen 80;root /usr/share/nginx/html;index index.html;location /{try_files $uri $uri/ /index.html;}}' > /etc/nginx/conf.d/default.conf

FROM deps AS server
WORKDIR /app/apps/server
# placeholder: prisma generate parses the schema, never connects
ENV DATABASE_URL=postgresql://build:build@127.0.0.1:5432/build
RUN bun prisma generate && bun run build
ENV NODE_ENV=production

FROM oven/bun:1 AS runtime
WORKDIR /app
COPY --from=server /app/node_modules /app/node_modules
COPY --from=server /app/packages /app/packages
COPY --from=server /app/apps/server /app/apps/server
WORKDIR /app/apps/server
ENV NODE_ENV=production
