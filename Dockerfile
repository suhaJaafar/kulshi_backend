FROM node:20-alpine AS base

ARG PLATFORM_ADMIN_PANEL
ARG PLATFORM_BACKEND
ARG PLATFORM_FRONTEND

ENV PLATFORM_ADMIN_PANEL=$PLATFORM_ADMIN_PANEL
ENV PLATFORM_BACKEND=$PLATFORM_BACKEND
ENV PLATFORM_FRONTEND=$PLATFORM_FRONTEND


FROM base AS builder

ENV NODE_ENV=build
# Disable husky
ENV HUSKY=0

COPY . /app
WORKDIR /app

RUN npm i -g pnpm
RUN pnpm install

ENV NODE_ENV=production

RUN pnpm run build
RUN pnpm prune --prod
RUN touch .env

FROM base AS production

ENV NODE_ENV=production

WORKDIR /app

COPY --from=builder /app/package.json /app/package.json
COPY --from=builder /app/node_modules /app/node_modules
COPY --from=builder /app/dist /app/dist
COPY --from=builder /app/.env /app/.env

EXPOSE 8080

CMD ["npx", "typeorm", "-d", "dist/db/data-source.js", "migration:run", "&&", "node", "dist/src/main.js", "--max-old-space-size=500"]
