# build from the repo root, tsconfig.base.json lives there
FROM node:24-alpine AS build
WORKDIR /repo/api

# dependencies first, so Docker reuses this layer when only the code changes
COPY api/package.json api/package-lock.json ./
RUN npm ci

COPY tsconfig.base.json ../
COPY api/ ./
RUN npm run build && npm prune --omit=dev

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production

COPY --from=build /repo/api/package.json ./
COPY --from=build /repo/api/node_modules ./node_modules
COPY --from=build /repo/api/dist ./dist

USER node
EXPOSE 3000

# node directly and not npm, so the API gets SIGTERM and shuts down cleanly
CMD ["node", "dist/main.js"]
