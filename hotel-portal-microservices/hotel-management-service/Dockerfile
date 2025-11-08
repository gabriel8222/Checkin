# Multi-stage build for production optimization
FROM node:18-bullseye-slim AS builder

RUN apt-get update && \
    apt-get install -y python3 build-essential openssl ca-certificates && \
    ln -sf python3 /usr/bin/python && \
    rm -rf /var/lib/apt/lists/*

ENV PYTHON=python3
ENV npm_config_python=python3
ENV PRISMA_CLI_NO_ENGINE_CHECK=1
ARG NPM_REGISTRY=https://registry.npmjs.org
ENV npm_config_registry=$NPM_REGISTRY

WORKDIR /app
COPY package*.json ./
COPY prisma ./prisma/

RUN npm ci && npm cache clean --force
RUN npx prisma generate

COPY . .
RUN npm run build

FROM node:18-bullseye-slim AS production

RUN apt-get update && \
    apt-get install -y python3 openssl ca-certificates dumb-init && \
    ln -sf python3 /usr/bin/python && \
    rm -rf /var/lib/apt/lists/*

ENV PYTHON=python3
ENV npm_config_python=python3
ENV PRISMA_CLI_NO_ENGINE_CHECK=1
ARG NPM_REGISTRY=https://registry.npmjs.org
ENV npm_config_registry=$NPM_REGISTRY

WORKDIR /app
COPY --from=builder --chown=nestjs:nodejs /app/dist ./dist
COPY --from=builder --chown=nestjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nestjs:nodejs /app/package*.json ./
COPY --from=builder --chown=nestjs:nodejs /app/prisma ./prisma

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 --ingroup nodejs nestjs

USER nestjs

EXPOSE 4006

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD node -e "require('http').get('http://localhost:4006/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"

ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/main.js"]
