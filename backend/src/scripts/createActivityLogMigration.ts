import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

async function createActivityLogMigration() {
  try {
    logger.info('開始創建用戶活動日誌表...');

    // 檢查表是否已存在
    const tableExists = await prisma.$queryRaw<Array<{ exists: boolean }>>`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'UserActivityLog'
      );
    `;

    if (tableExists[0]?.exists) {
      logger.info('UserActivityLog 表已存在，跳過創建');
      return;
    }

    // 創建 UserActivityLog 表
    await prisma.$executeRaw`
      CREATE TABLE "UserActivityLog" (
        "id" TEXT NOT NULL,
        "userId" TEXT NOT NULL,
        "action" TEXT NOT NULL,
        "module" TEXT NOT NULL,
        "resourceId" TEXT,
        "resourceType" TEXT,
        "description" TEXT NOT NULL,
        "ipAddress" TEXT,
        "userAgent" TEXT,
        "status" TEXT NOT NULL,
        "metadata" JSONB,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        
        CONSTRAINT "UserActivityLog_pkey" PRIMARY KEY ("id")
      );
    `;

    // 創建索引
    await prisma.$executeRaw`CREATE INDEX "UserActivityLog_userId_idx" ON "UserActivityLog"("userId");`;
    await prisma.$executeRaw`CREATE INDEX "UserActivityLog_action_idx" ON "UserActivityLog"("action");`;
    await prisma.$executeRaw`CREATE INDEX "UserActivityLog_module_idx" ON "UserActivityLog"("module");`;
    await prisma.$executeRaw`CREATE INDEX "UserActivityLog_createdAt_idx" ON "UserActivityLog"("createdAt");`;
    await prisma.$executeRaw`CREATE INDEX "UserActivityLog_status_idx" ON "UserActivityLog"("status");`;

    // 添加外鍵約束
    await prisma.$executeRaw`
      ALTER TABLE "UserActivityLog" ADD CONSTRAINT "UserActivityLog_userId_fkey" 
      FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
    `;

    // 創建枚舉類型（如果不存在）
    await prisma.$executeRaw`
      DO $$ BEGIN
        CREATE TYPE "LogAction" AS ENUM (
          'LOGIN', 'LOGOUT', 'CREATE', 'UPDATE', 'DELETE', 'UPLOAD', 'DOWNLOAD',
          'APPROVE', 'REJECT', 'PAYMENT', 'EXPORT', 'IMPORT', 'RESET_PASSWORD',
          'CHANGE_ROLE', 'SYSTEM_CONFIG'
        );
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `;

    await prisma.$executeRaw`
      DO $$ BEGIN
        CREATE TYPE "LogModule" AS ENUM (
          'AUTH', 'USER', 'CLIENT', 'CASE', 'TASK', 'DOCUMENT', 'MEETING',
          'FINANCIAL', 'RESERVE', 'SCHEDULE', 'SYSTEM_CONFIG', 'MONTHLY_FUND',
          'HOLIDAY', 'ANNOUNCEMENT', 'NOTIFICATION'
        );
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `;

    await prisma.$executeRaw`
      DO $$ BEGIN
        CREATE TYPE "LogStatus" AS ENUM (
          'SUCCESS', 'FAILED', 'PENDING', 'CANCELLED'
        );
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `;

    // 更新列類型為枚舉
    await prisma.$executeRaw`ALTER TABLE "UserActivityLog" ALTER COLUMN "action" TYPE "LogAction" USING "action"::"LogAction";`;
    await prisma.$executeRaw`ALTER TABLE "UserActivityLog" ALTER COLUMN "module" TYPE "LogModule" USING "module"::"LogModule";`;
    await prisma.$executeRaw`ALTER TABLE "UserActivityLog" ALTER COLUMN "status" TYPE "LogStatus" USING "status"::"LogStatus";`;

    logger.info('用戶活動日誌表創建成功！');

  } catch (error) {
    logger.error('創建用戶活動日誌表失敗:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// 執行遷移
if (require.main === module) {
  createActivityLogMigration()
    .then(() => {
      logger.info('遷移完成');
      process.exit(0);
    })
    .catch((error) => {
      logger.error('遷移失敗:', error);
      process.exit(1);
    });
}

export { createActivityLogMigration }; 