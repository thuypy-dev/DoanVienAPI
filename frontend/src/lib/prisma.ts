import type { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export function getPrisma(): PrismaClient {
  if (!globalForPrisma.prisma) {
    // Nạp runtime bên trong hàm để không chạy lúc Next.js build khi chưa prisma generate
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { PrismaClient: PrismaClientCtor } = require('@prisma/client') as {
      PrismaClient: new (options?: { log?: ('error' | 'warn')[] }) => PrismaClient;
    };
    globalForPrisma.prisma = new PrismaClientCtor({
      log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    });
  }
  return globalForPrisma.prisma;
}

export default getPrisma;
