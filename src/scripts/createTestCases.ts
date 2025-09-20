import { CaseStatus, CaseType, CasePriority, CaseSource } from '@prisma/client';
import { logger } from '../utils/logger';
import { prisma } from '../backend/src/utils/prisma';

async function createTestCases() {
  try {
    // 查詢 isLawyer: true 的用戶
    const lawyer = await prisma.user.findFirst({ where: { isLawyer: true } });
    logger.info('律師用戶:', lawyer);

    if (!lawyer) {
      logger.error('找不到律師用戶，請先建立用戶並設為 isLawyer: true');
      return;
    }

    // 建立測試客戶
    const client = await prisma.client.create({
      data: {
        name: '測試客戶',
        gender: '男',
        phone: '0912345678',
        idNumber: 'A123456789',
        birthDate: new Date('1990-01-01'),
        source: 'WALK_IN'
      }
    });

    // 建立測試案件
    const cases = await Promise.all([
      prisma.case.create({
        data: {
          name: '測試案件一',
          caseNumber: 'CASE-2025-001',
          fileNumber: 'FILE-2025-001',
          opposingParty: '測試對造一',
          status: CaseStatus.ACTIVE,
          type: CaseType.CIVIL,
          priority: CasePriority.HIGH,
          source: CaseSource.WALK_IN,
          description: '這是一個測試案件',
          startDate: new Date(),
          lawyerId: lawyer.id,
          clientId: client.id,
          coLawyerIds: [],
          court: '台北地方法院',
          judge: '王大明'
        }
      }),
      prisma.case.create({
        data: {
          name: '測試案件二',
          caseNumber: 'CASE-2025-002',
          fileNumber: 'FILE-2025-002',
          opposingParty: '測試對造二',
          status: CaseStatus.PENDING,
          type: CaseType.CRIMINAL,
          priority: CasePriority.MEDIUM,
          source: CaseSource.WALK_IN,
          description: '這是另一個測試案件',
          startDate: new Date(),
          lawyerId: lawyer.id,
          clientId: client.id,
          coLawyerIds: [],
          court: '新北地方法院',
          judge: '李小華'
        }
      })
    ]);

    logger.info('成功建立測試案件:', cases);
  } catch (error) {
    logger.error('建立測試案件失敗:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createTestCases(); 