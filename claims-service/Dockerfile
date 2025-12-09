###############################################
# 1. INSTALL DEPS (dev + prod)
###############################################
FROM node:20-alpine AS deps
WORKDIR /usr/src/app

RUN apk add --no-cache openssl libc6-compat

COPY package*.json ./
RUN npm ci  # devDependencies required for prisma generate

# Add this line BEFORE copying schema/config
ENV DATABASE_URL="postgresql://dummy:dummy@localhost:5432/dummydb?schema=public"

# Copy Prisma schema/config
COPY prisma ./prisma
COPY prisma.config.ts ./

# Generate Prisma Client (custom output: app/generated/prisma)
RUN npx prisma generate


###############################################
# 2. BUILD NESTJS (compile TS)
###############################################
FROM deps AS build
WORKDIR /usr/src/app

COPY . .

RUN npx tsc -p tsconfig.build.json



###############################################
# 3. INSTALL PROD DEPS ONLY
###############################################
FROM node:20-alpine AS prod-deps
WORKDIR /usr/src/app

COPY package*.json ./
RUN npm ci --omit=dev



###############################################
# 4. FINAL RUNTIME IMAGE
###############################################
FROM node:20-alpine AS runner
WORKDIR /usr/src/app

RUN apk add --no-cache openssl

RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# 1. Copy production dependencies
COPY --from=prod-deps /usr/src/app/node_modules ./node_modules

# 2. Copy Prisma Client (custom output directory)
COPY --from=deps /usr/src/app/app ./app

# Prisma Client in dist/app/ (NEEDED FOR RUNTIME RESOLUTION)
COPY --from=deps /usr/src/app/app ./dist/app

# 3. Copy compiled NestJS dist output
COPY --from=build /usr/src/app/dist ./dist

# 4. Copy prisma folder if needed
COPY prisma ./prisma

USER appuser

EXPOSE 3000
CMD ["node", "dist/src/main.js"]