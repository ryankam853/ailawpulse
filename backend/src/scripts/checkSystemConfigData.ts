import { prisma } from '../utils/prisma';

// 檢查系統配置數據詳細信息
async function checkSystemConfigData() {
  try {
    console.log('🔍 檢查系統配置數據詳細信息...\n');
    
    // 1. 獲取總體統計
    const totalConfigs = await prisma.systemConfig.count();
    const activeConfigs = await prisma.systemConfig.count({ where: { isActive: true } });
    const systemConfigs = await prisma.systemConfig.count({ where: { isSystem: true } });
    const userConfigs = await prisma.systemConfig.count({ where: { isSystem: false } });
    
    console.log('📊 總體統計:');
    console.log(`  總配置數量: ${totalConfigs}`);
    console.log(`  啟用配置: ${activeConfigs}`);
    console.log(`  系統配置: ${systemConfigs}`);
    console.log(`  用戶配置: ${userConfigs}`);
    
    // 2. 按分類詳細統計
    const categoryStats = await prisma.systemConfig.groupBy({
      by: ['category'],
      _count: { category: true },
      orderBy: { category: 'asc' }
    });
    
    console.log('\n📋 按分類詳細統計:');
    categoryStats.forEach(stat => {
      console.log(`  ${stat.category}: ${stat._count.category} 個配置`);
    });
    
    // 3. 檢查核心業務配置
    const coreCategories = [
      'CASE_STATUS',
      'CASE_TYPE', 
      'CASE_PRIORITY',
      'CLIENT_SOURCE',
      'USER_ROLE',
      'PAYMENT_STATUS',
      'TASK_STATUS',
      'FINANCIAL_TYPE'
    ];
    
    console.log('\n⚖️ 核心業務配置檢查:');
    for (const category of coreCategories) {
      const configs = await prisma.systemConfig.findMany({
        where: { category, isActive: true },
        select: { key: true, label: true, isDefault: true },
        orderBy: { order: 'asc' }
      });
      
      console.log(`\n  ${category}:`);
      configs.forEach(config => {
        const defaultMark = config.isDefault ? ' (預設)' : '';
        console.log(`    - ${config.key}: ${config.label}${defaultMark}`);
      });
    }
    
    // 4. 檢查系統設置
    console.log('\n🏢 系統設置配置:');
    const systemSettings = await prisma.systemConfig.findMany({
      where: { category: 'SYSTEM_SETTINGS' },
      select: { key: true, label: true, description: true },
      orderBy: { order: 'asc' }
    });
    
    systemSettings.forEach(setting => {
      console.log(`  - ${setting.key}: ${setting.label}`);
      if (setting.description) {
        console.log(`    說明: ${setting.description}`);
      }
    });
    
    // 5. 檢查證件類型配置
    console.log('\n🆔 證件類型配置:');
    const idTypes = await prisma.systemConfig.findMany({
      where: { category: 'ID_TYPE', isActive: true },
      select: { key: true, label: true, labelEn: true, isDefault: true },
      orderBy: { order: 'asc' }
    });
    
    idTypes.forEach(idType => {
      const defaultMark = idType.isDefault ? ' (預設)' : '';
      console.log(`  - ${idType.key}: ${idType.label} (${idType.labelEn})${defaultMark}`);
    });
    
    // 6. 檢查最近創建的配置
    console.log('\n🕒 最近創建的配置 (前10個):');
    const recentConfigs = await prisma.systemConfig.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      select: { 
        category: true, 
        key: true, 
        label: true, 
        createdAt: true,
        isSystem: true
      }
    });
    
    recentConfigs.forEach(config => {
      const typeLabel = config.isSystem ? '系統' : '用戶';
      console.log(`  - ${config.category}.${config.key}: ${config.label} (${typeLabel}配置, ${config.createdAt.toLocaleDateString()})`);
    });
    
    // 7. 檢查預設配置
    console.log('\n⭐ 預設配置:');
    const defaultConfigs = await prisma.systemConfig.findMany({
      where: { isDefault: true },
      select: { category: true, key: true, label: true },
      orderBy: [{ category: 'asc' }, { order: 'asc' }]
    });
    
    const defaultsByCategory: Record<string, any[]> = {};
    defaultConfigs.forEach(config => {
      if (!defaultsByCategory[config.category]) {
        defaultsByCategory[config.category] = [];
      }
      defaultsByCategory[config.category].push(config);
    });
    
    Object.entries(defaultsByCategory).forEach(([category, configs]) => {
      console.log(`  ${category}:`);
      configs.forEach(config => {
        console.log(`    - ${config.key}: ${config.label}`);
      });
    });
    
    console.log('\n✅ 系統配置數據檢查完成！');
    
  } catch (error) {
    console.error('❌ 檢查系統配置失敗:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// 執行檢查
if (require.main === module) {
  checkSystemConfigData()
    .then(() => {
      console.log('🎉 系統配置數據檢查完成！');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 系統配置數據檢查失敗:', error);
      process.exit(1);
    });
}

export default checkSystemConfigData;
