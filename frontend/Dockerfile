FROM node:22-bookworm-slim AS dependencies
WORKDIR /app
COPY package.json package-lock.json ./
COPY patches ./patches
RUN npm ci

FROM dependencies AS development
COPY next.config.mjs next-env.d.ts tsconfig.json ./
COPY pages ./pages
COPY styles ./styles
COPY components ./components
COPY lib ./lib
COPY public ./public
EXPOSE 3000
CMD ["npm", "run", "dev"]

FROM dependencies AS build
COPY next.config.mjs next-env.d.ts tsconfig.json ./
COPY pages ./pages
COPY styles ./styles
COPY components ./components
COPY lib ./lib
COPY public ./public
RUN npm run build
RUN npm prune --omit=dev

FROM node:22-bookworm-slim AS production
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/.next ./.next
COPY --from=build /app/next.config.mjs ./next.config.mjs
COPY --from=build /app/pages ./pages
COPY --from=build /app/styles ./styles
COPY --from=build /app/public ./public
USER node
EXPOSE 3000
CMD ["npm", "run", "start"]

