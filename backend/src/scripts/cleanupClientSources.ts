import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function cleanupClientSources() {
  try {
    console.log('🧹 開始清理客戶來源數據...\n');

    // 1. 檢查當前的客戶來源分布
    console.log('📊 清理前的客戶來源統計:');
    const sourceStats = await prisma.client.groupBy({
      by: ['source'],
      _count: {
        id: true
      }
    });

    sourceStats.forEach(stat => {
      console.log(`  ${stat.source}: ${stat._count.id} 個客戶`);
    });

    // 2. 定義中文到英文的映射關係
    const chineseToEnglishMapping: { [key: string]: string } = {
      '推薦': 'REFERRAL',
      '廣告': 'ADVERTISEMENT', 
      '網站': 'WEBSITE',
      '直接來訪': 'WALK_IN',
      '其他': 'REFERRAL'  // 將"其他"歸類為"轉介"
    };

    console.log('\n🔄 中文到英文的映射關係:');
    Object.entries(chineseToEnglishMapping).forEach(([chinese, english]) => {
      console.log(`  ${chinese} → ${english}`);
    });

    // 3. 執行清理
    let totalUpdated = 0;
    for (const [chineseSource, englishSource] of Object.entries(chineseToEnglishMapping)) {
      const clientsToUpdate = await prisma.client.findMany({
        where: { source: chineseSource },
        select: { id: true, name: true, source: true }
      });

      if (clientsToUpdate.length > 0) {
        console.log(`\n🔄 將 ${clientsToUpdate.length} 個客戶的來源從 "${chineseSource}" 更新為 "${englishSource}":`);
        
        for (const client of clientsToUpdate) {
          console.log(`  - ${client.name} (ID: ${client.id})`);
        }

        // 批量更新
        const updateResult = await prisma.client.updateMany({
          where: { source: chineseSource },
          data: { source: englishSource }
        });

        console.log(`✅ 成功更新 ${updateResult.count} 個客戶記錄`);
        totalUpdated += updateResult.count;
      }
    }

    // 4. 檢查清理後的結果
    console.log('\n📊 清理後的客戶來源統計:');
    const updatedSourceStats = await prisma.client.groupBy({
      by: ['source'],
      _count: {
        id: true
      }
    });

    updatedSourceStats.forEach(stat => {
      console.log(`  ${stat.source}: ${stat._count.id} 個客戶`);
    });

    // 5. 驗證所有來源都是標準的英文代碼
    const standardSources = ['REFERRAL', 'ADVERTISEMENT', 'WEBSITE', 'WALK_IN', 'INTER', 'EXTER'];
    const nonStandardSources = updatedSourceStats.filter(stat => !standardSources.includes(stat.source));

    if (nonStandardSources.length > 0) {
      console.log('\n⚠️  仍有非標準客戶來源:');
      nonStandardSources.forEach(stat => {
        console.log(`  ${stat.source}: ${stat._count.id} 個客戶`);
      });
    } else {
      console.log('\n✅ 所有客戶來源都已標準化為英文代碼');
    }

    // 6. 測試動態映射
    console.log('\n🧪 測試動態映射效果:');
    const sourceConfigs = await prisma.systemConfig.findMany({
      where: { 
        category: 'CLIENT_SOURCE',
        isActive: true
      },
      select: {
        key: true,
        label: true
      },
      orderBy: { order: 'asc' }
    });

    const sourceLabelMap: { [key: string]: string } = {};
    sourceConfigs.forEach(config => {
      sourceLabelMap[config.key] = config.label;
    });

    console.log('系統配置映射:');
    Object.entries(sourceLabelMap).forEach(([key, label]) => {
      console.log(`  ${key} → ${label}`);
    });

    // 檢查每個來源的映射結果
    console.log('\n📋 各來源的映射結果:');
    updatedSourceStats.forEach(stat => {
      const label = sourceLabelMap[stat.source] || stat.source;
      console.log(`  ${stat.source} → ${label}: ${stat._count.id} 個客戶`);
    });

    if (totalUpdated > 0) {
      console.log(`\n🎉 清理完成！總共更新了 ${totalUpdated} 個客戶記錄`);
    } else {
      console.log('\n✅ 沒有需要清理的客戶來源');
    }

  } catch (error) {
    console.error('❌ 清理客戶來源失敗:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// 執行清理
cleanupClientSources();
