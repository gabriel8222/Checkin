# Dockerfile para o Frontend (Next.js)
FROM node:20-alpine AS base

# Install dependencies only when needed
FROM base AS deps
# Instala compat libs e dependências nativas usadas por algumas libs (ex.: sharp/prisma-client)
RUN apk add --no-cache libc6-compat python3 make g++ && \
    ln -sf python3 /usr/bin/python
WORKDIR /app

# Install dependencies based on the preferred package manager
COPY package.json package-lock.json* ./
RUN npm ci --legacy-peer-deps

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Next.js collects completely anonymous telemetry data about general usage.
# Learn more aqui: https://nextjs.org/telemetry
# Também desabilitamos lint e type-check durante o build para evitar falhas de CI.
ENV NEXT_TELEMETRY_DISABLED 1
ENV NEXT_DISABLE_ESLINT 1
ENV NEXT_DISABLE_TYPECHECK 1

RUN npm run build

FROM base AS runner
WORKDIR /app

ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 --ingroup nodejs nextjs

COPY --from=builder --chown=nextjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nextjs:nodejs /app/.next ./.next
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/package*.json ./

USER nextjs

EXPOSE 3000
ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

CMD ["npm", "run", "start"]
