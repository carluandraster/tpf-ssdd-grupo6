FROM node:22-bookworm-slim AS dependencies
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM dependencies AS development
# Nest usa `ps` para detener el proceso anterior al recargar en modo watch.
RUN apt-get update \
    && apt-get install -y --no-install-recommends procps \
    && rm -rf /var/lib/apt/lists/*
COPY nest-cli.json tsconfig.json tsconfig.build.json jest.config.js ./
COPY src ./src
COPY scripts ./scripts
EXPOSE 3001
CMD ["npm", "run", "start:dev"]

FROM dependencies AS build
COPY nest-cli.json tsconfig.json tsconfig.build.json ./
COPY src ./src
RUN npm run build
RUN npm prune --omit=dev

FROM node:22-bookworm-slim AS production
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY scripts ./scripts
USER node
EXPOSE 3001
CMD ["node", "dist/main.js"]

