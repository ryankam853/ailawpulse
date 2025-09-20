import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkClientSources() {
  try {
    console.log('🔍 檢查客戶來源...\n');

    // 獲取所有客戶的來源統計
    const sourceStats = await prisma.client.groupBy({
      by: ['source'],
      _count: {
        id: true
      }
    });

    console.log('📊 客戶來源統計:');
    sourceStats.forEach(stat => {
      console.log(`  ${stat.source}: ${stat._count.id} 個客戶`);
    });

    // 檢查是否有非標準來源
    const standardSources = ['REFERRAL', 'ADVERTISEMENT', 'WEBSITE', 'WALK_IN'];
    const nonStandardSources = sourceStats.filter(stat => !standardSources.includes(stat.source));

    if (nonStandardSources.length > 0) {
      console.log('\n⚠️  發現非標準客戶來源:');
      nonStandardSources.forEach(stat => {
        console.log(`  ${stat.source}: ${stat._count.id} 個客戶`);
      });

      // 顯示使用非標準來源的客戶詳情
      for (const nonStandard of nonStandardSources) {
        console.log(`\n📋 來源為 "${nonStandard}" 的客戶詳情:`);
        const clients = await prisma.client.findMany({
          where: { source: nonStandard.source },
          select: {
            id: true,
            name: true,
            source: true,
            createdAt: true,
            memberNumber: true
          },
          orderBy: { createdAt: 'desc' },
          take: 5
        });

        clients.forEach(client => {
          console.log(`  - ${client.name} (會員號: ${client.memberNumber}, 創建時間: ${client.createdAt.toLocaleDateString()})`);
        });

        if (clients.length === 5) {
          console.log(`  ... 還有更多客戶 (總共 ${nonStandard._count.id} 個)`);
        }
      }
    } else {
      console.log('\n✅ 所有客戶來源都是標準的');
    }

    // 檢查系統配置中的客戶來源
    console.log('\n🔧 檢查系統配置中的客戶來源...');
    const systemConfigs = await prisma.systemConfig.findMany({
      where: { category: 'CLIENT_SOURCE' },
      select: {
        key: true,
        label: true,
        isActive: true
      }
    });

    console.log('系統配置的客戶來源:');
    systemConfigs.forEach(config => {
      console.log(`  ${config.key} → ${config.label} ${config.isActive ? '(啟用)' : '(停用)'}`);
    });

  } catch (error) {
    console.error('❌ 檢查客戶來源失敗:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// 執行檢查
checkClientSources();
