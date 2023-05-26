FROM node:18 as builder

ENV NODE_ENV=build

COPY . /app
WORKDIR /app

RUN npm i -g pnpm
RUN pnpm install
RUN pnpm run build
RUN pnpm prune --prod

FROM node:18 as production

ENV NODE_ENV=production

WORKDIR /app

COPY --from=builder /app/package.json /app/package.json
COPY --from=builder /app/node_modules /app/node_modules
COPY --from=builder /app/dist /app/dist
COPY --from=builder /app/.env /app/.env

CMD ["node", "dist/src/main.js"]
