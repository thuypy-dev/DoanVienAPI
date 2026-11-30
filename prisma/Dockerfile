FROM node:22-slim
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json* ./
RUN npm ci

COPY prisma ./prisma
RUN npx prisma generate

CMD ["sh", "-c", "for i in 1 2 3 4 5 6 7 8 9 10 11 12; do node prisma/seed.mjs && exit 0; echo 'Cho backend migrate DB...' && sleep 5; done; exit 1"]
