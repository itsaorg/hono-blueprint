# Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
# SPDX-License-Identifier: Apache-2.0

# Builds the API into an image that AWS Lambda runs: npm run docker:build

FROM node:26-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm clean-install --ignore-scripts
COPY . .
RUN npm run esbuild:build

FROM public.ecr.aws/lambda/nodejs:26
ENV NODE_ENV=production
COPY --from=build /app/dist/lambda.mjs ${LAMBDA_TASK_ROOT}/
CMD ["lambda.handler"]
