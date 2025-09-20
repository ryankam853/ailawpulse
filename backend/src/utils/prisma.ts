import { PrismaClient } from '@prisma/client';

// 創建全局 Prisma 客戶端實例
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// 使用單例模式，避免在開發環境中創建多個實例
export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
});

// 在開發環境中，將實例保存到全局變量
if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

// 優雅關閉連接
process.on('beforeExit', async () => {
  await prisma.$disconnect();
});

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

export default prisma;
