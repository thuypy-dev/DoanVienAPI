# ==========================================
# 1. BACKEND (.NET 9 ASP.NET Core)
# ==========================================
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS backend-build
WORKDIR /src
COPY ["DoanVienAPI.csproj", "./"]
RUN dotnet restore "DoanVienAPI.csproj"
COPY . .
RUN dotnet build "DoanVienAPI.csproj" -c Release -o /app/build
RUN dotnet publish "DoanVienAPI.csproj" -c Release -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS backend
WORKDIR /app
EXPOSE 5000
ENV ASPNETCORE_URLS=http://+:5000
COPY --from=backend-build /app/publish .
ENTRYPOINT ["dotnet", "DoanVienAPI.dll"]

# ==========================================
# 2. FRONTEND (Next.js 15 Standalone)
# ==========================================
FROM node:22-alpine AS frontend-deps
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json* ./
RUN npm ci

FROM node:22-alpine AS frontend-builder
WORKDIR /app
COPY --from=frontend-deps /app/node_modules ./node_modules
COPY frontend/ .

ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

ARG BACKEND_INTERNAL_URL=http://backend:5000
ENV BACKEND_INTERNAL_URL=${BACKEND_INTERNAL_URL}

ARG NEXT_PUBLIC_GOOGLE_CLIENT_ID=""
ENV NEXT_PUBLIC_GOOGLE_CLIENT_ID=${NEXT_PUBLIC_GOOGLE_CLIENT_ID}

RUN npm run build

FROM node:22-alpine AS frontend
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=frontend-builder /app/public ./public
COPY --from=frontend-builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=frontend-builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]

# ==========================================
# 3. SEEDER (Prisma Seed DB)
# ==========================================
FROM node:22-slim AS seeder
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json* ./
RUN npm ci

COPY prisma ./prisma
RUN npx prisma generate

CMD ["sh", "-c", "for i in 1 2 3 4 5 6 7 8 9 10 11 12; do node prisma/seed.mjs && exit 0; echo 'Cho backend migrate DB...' && sleep 5; done; exit 1"]
