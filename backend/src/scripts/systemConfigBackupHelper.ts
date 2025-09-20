/**
 * 系統配置備份和恢復助手腳本
 * 提供簡單的交互式界面來管理系統配置備份
 */

import { backupSystemConfigs, listBackups } from './backupSystemConfigs';
import { restoreSystemConfigs } from './restoreSystemConfigs';
import { prisma } from '../utils/prisma';
import fs from 'fs';
import path from 'path';

// 顯示主菜單
function showMainMenu() {
  console.log('🚀 系統配置備份和恢復工具');
  console.log('='.repeat(50));
  console.log('1. 創建新備份');
  console.log('2. 列出所有備份');
  console.log('3. 恢復配置（模擬運行）');
  console.log('4. 恢復配置（實際執行）');
  console.log('5. 檢查當前配置狀態');
  console.log('6. 顯示使用說明');
  console.log('0. 退出');
  console.log('='.repeat(50));
}

// 檢查當前配置狀態
async function checkCurrentStatus() {
  try {
    console.log('📊 檢查當前配置狀態...\n');
    
    const totalConfigs = await prisma.systemConfig.count();
    const activeConfigs = await prisma.systemConfig.count({ where: { isActive: true } });
    const systemConfigs = await prisma.systemConfig.count({ where: { isSystem: true } });
    const userConfigs = await prisma.systemConfig.count({ where: { isSystem: false } });
    
    console.log('📋 配置統計:');
    console.log(`  - 總配置數: ${totalConfigs}`);
    console.log(`  - 啟用配置: ${activeConfigs}`);
    console.log(`  - 系統配置: ${systemConfigs}`);
    console.log(`  - 用戶配置: ${userConfigs}`);
    
    // 按分類統計
    const categoryStats = await prisma.systemConfig.groupBy({
      by: ['category'],
      _count: { category: true },
      orderBy: { category: 'asc' }
    });
    
    console.log(`\n📂 分類統計 (共 ${categoryStats.length} 個分類):`);
    categoryStats.forEach(stat => {
      console.log(`  - ${stat.category}: ${stat._count.category} 個`);
    });
    
    // 檢查備份目錄
    const backupDir = path.join(process.cwd(), 'backups', 'system-configs');
    if (fs.existsSync(backupDir)) {
      const backupFiles = fs.readdirSync(backupDir)
        .filter(file => file.endsWith('.json'))
        .length;
      console.log(`\n💾 備份文件數量: ${backupFiles}`);
    } else {
      console.log('\n💾 備份目錄不存在');
    }
    
  } catch (error) {
    console.error('❌ 檢查狀態失敗:', error);
  }
}

// 顯示使用說明
function showUsageInstructions() {
  console.log('📚 系統配置備份和恢復使用說明');
  console.log('='.repeat(60));
  
  console.log('\n🔧 備份功能:');
  console.log('• 自動創建帶時間戳的備份文件');
  console.log('• 保存所有系統配置數據（包括標籤、順序、狀態等）');
  console.log('• 生成最新備份的符號鏈接便於快速訪問');
  console.log('• 包含完整的元數據信息');
  
  console.log('\n🔄 恢復功能:');
  console.log('• 支持指定備份文件或使用最新備份');
  console.log('• 提供模擬運行模式（--dry-run）');
  console.log('• 可選擇只恢復系統配置（--system-only）');
  console.log('• 支持覆蓋現有配置（--overwrite）');
  
  console.log('\n📁 文件位置:');
  console.log('• 備份目錄: ./backups/system-configs/');
  console.log('• 備份文件格式: system-configs-backup-YYYY-MM-DDTHH-mm-ss.json');
  console.log('• 最新備份鏈接: latest-backup.json');
  
  console.log('\n💡 使用建議:');
  console.log('• 在進行重大系統更改前創建備份');
  console.log('• 定期創建備份以確保數據安全');
  console.log('• 在數據庫重置後使用最新備份快速恢復配置');
  console.log('• 使用模擬運行模式預覽恢復操作');
  
  console.log('\n⚠️  注意事項:');
  console.log('• 恢復操作會影響整個系統配置');
  console.log('• 建議在恢復前備份當前配置');
  console.log('• 確保備份文件完整性再進行恢復');
  console.log('• 恢復後檢查系統功能是否正常');
  
  console.log('\n🔗 命令行使用:');
  console.log('# 創建備份');
  console.log('npx ts-node src/scripts/backupSystemConfigs.ts');
  console.log('');
  console.log('# 恢復配置（模擬運行）');
  console.log('npx ts-node src/scripts/restoreSystemConfigs.ts --dry-run');
  console.log('');
  console.log('# 恢復配置（實際執行）');
  console.log('npx ts-node src/scripts/restoreSystemConfigs.ts --overwrite');
  console.log('');
  console.log('# 指定備份文件恢復');
  console.log('npx ts-node src/scripts/restoreSystemConfigs.ts -f backup.json -o');
}

// 主函數
async function main() {
  try {
    console.clear();
    showMainMenu();
    
    // 模擬簡單的交互（實際使用可能需要 readline 等庫）
    console.log('\n選擇操作 (1-6, 0=退出):');
    console.log('提示：此為演示腳本，實際使用請直接運行對應的備份或恢復腳本');
    
    // 演示所有功能
    console.log('\n🔍 演示功能...\n');
    
    // 1. 檢查當前狀態
    console.log('1️⃣ 檢查當前配置狀態:');
    await checkCurrentStatus();
    
    console.log('\n' + '='.repeat(60));
    
    // 2. 顯示使用說明
    console.log('\n2️⃣ 使用說明:');
    showUsageInstructions();
    
    console.log('\n' + '='.repeat(60));
    
    // 3. 列出備份文件
    console.log('\n3️⃣ 列出現有備份:');
    await listBackups();
    
    console.log('\n✅ 演示完成！');
    console.log('\n📌 下一步操作:');
    console.log('• 創建備份: npx ts-node src/scripts/backupSystemConfigs.ts');
    console.log('• 恢復配置: npx ts-node src/scripts/restoreSystemConfigs.ts --help');
    
  } catch (error) {
    console.error('❌ 演示失敗:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// 如果直接執行此腳本
if (require.main === module) {
  main()
    .then(() => {
      console.log('\n🎉 系統配置備份助手演示完成！');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 演示失敗:', error);
      process.exit(1);
    });
}

export default main;
