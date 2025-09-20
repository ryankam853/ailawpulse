import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function fixClientSources() {
  try {
    console.log('🔧 開始修復客戶來源...\n');

    // 檢查當前的客戶來源分布
    const sourceStats = await prisma.client.groupBy({
      by: ['source'],
      _count: {
        id: true
      }
    });

    console.log('📊 修復前的客戶來源統計:');
    sourceStats.forEach(stat => {
      console.log(`  ${stat.source}: ${stat._count.id} 個客戶`);
    });

    // 定義標準來源和映射關係
    const sourceMapping: { [key: string]: string } = {
      'INTER': 'REFERRAL',  // 將 INTER 映射為 REFERRAL
      'ONLINE': 'WEBSITE',  // 將 ONLINE 映射為 WEBSITE
      'OTHER': 'REFERRAL'   // 將 OTHER 映射為 REFERRAL
    };

    // 修復非標準來源
    let fixedCount = 0;
    for (const [oldSource, newSource] of Object.entries(sourceMapping)) {
      const clientsToUpdate = await prisma.client.findMany({
        where: { source: oldSource },
        select: { id: true, name: true, source: true }
      });

      if (clientsToUpdate.length > 0) {
        console.log(`\n🔄 將 ${clientsToUpdate.length} 個客戶的來源從 "${oldSource}" 更新為 "${newSource}":`);
        
        for (const client of clientsToUpdate) {
          console.log(`  - ${client.name} (ID: ${client.id})`);
        }

        // 批量更新
        const updateResult = await prisma.client.updateMany({
          where: { source: oldSource },
          data: { source: newSource }
        });

        console.log(`✅ 成功更新 ${updateResult.count} 個客戶記錄`);
        fixedCount += updateResult.count;
      }
    }

    // 檢查修復後的結果
    const updatedSourceStats = await prisma.client.groupBy({
      by: ['source'],
      _count: {
        id: true
      }
    });

    console.log('\n📊 修復後的客戶來源統計:');
    updatedSourceStats.forEach(stat => {
      console.log(`  ${stat.source}: ${stat._count.id} 個客戶`);
    });

    if (fixedCount > 0) {
      console.log(`\n🎉 修復完成！總共更新了 ${fixedCount} 個客戶記錄`);
    } else {
      console.log('\n✅ 沒有需要修復的客戶來源');
    }

    // 驗證所有來源都是標準的
    const standardSources = ['REFERRAL', 'ADVERTISEMENT', 'WEBSITE', 'WALK_IN'];
    const nonStandardSources = updatedSourceStats.filter(stat => !standardSources.includes(stat.source));

    if (nonStandardSources.length > 0) {
      console.log('\n⚠️  仍有非標準客戶來源:');
      nonStandardSources.forEach(stat => {
        console.log(`  ${stat.source}: ${stat._count.id} 個客戶`);
      });
    } else {
      console.log('\n✅ 所有客戶來源都已標準化');
    }

  } catch (error) {
    console.error('❌ 修復客戶來源失敗:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// 執行修復
fixClientSources();
