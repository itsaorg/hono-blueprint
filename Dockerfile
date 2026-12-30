# Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
# SPDX-License-Identifier: Apache-2.0

# Builds the API into a small image: npm run docker:build

FROM node:26-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm clean-install --ignore-scripts
COPY . .
RUN npm run tsc:build

FROM node:26-slim AS packages
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm clean-install --omit=dev --ignore-scripts

FROM node:26-slim
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000
WORKDIR /app
COPY --from=packages /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD ["node", "-e", "fetch(`http://127.0.0.1:${process.env.PORT}/health/live`).then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["node", "dist/main.js"]
