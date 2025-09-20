import { prisma } from '../utils/prisma';
import fs from 'fs';
import path from 'path';

// 系統配置備份接口
interface SystemConfigBackup {
  category: string;
  key: string;
  label: string;
  labelEn?: string | null;
  order: number;
  isActive: boolean;
  isDefault: boolean;
  isSystem: boolean;
  description?: string | null;
}

// 備份元數據接口
interface BackupMetadata {
  backupDate: string;
  totalConfigs: number;
  categories: string[];
  version: string;
  description: string;
}

// 完整備份文件結構
interface SystemConfigBackupFile {
  metadata: BackupMetadata;
  configs: SystemConfigBackup[];
}

// 創建備份目錄
function ensureBackupDirectory(): string {
  const backupDir = path.join(process.cwd(), 'backups', 'system-configs');
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }
  return backupDir;
}

// 備份系統配置數據
async function backupSystemConfigs(): Promise<string> {
  try {
    console.log('🔄 開始備份系統配置數據...');
    
    // 1. 獲取所有系統配置
    const configs = await prisma.systemConfig.findMany({
      select: {
        category: true,
        key: true,
        label: true,
        labelEn: true,
        order: true,
        isActive: true,
        isDefault: true,
        isSystem: true,
        description: true
      },
      orderBy: [
        { category: 'asc' },
        { order: 'asc' }
      ]
    });
    
    console.log(`📊 找到 ${configs.length} 個配置項`);
    
    // 2. 生成統計信息
    const categories = [...new Set(configs.map(config => config.category))];
    const systemConfigs = configs.filter(config => config.isSystem);
    const userConfigs = configs.filter(config => !config.isSystem);
    
    console.log(`📋 配置統計:`);
    console.log(`  - 總配置數: ${configs.length}`);
    console.log(`  - 系統配置: ${systemConfigs.length}`);
    console.log(`  - 用戶配置: ${userConfigs.length}`);
    console.log(`  - 分類數量: ${categories.length}`);
    
    // 3. 創建備份數據結構
    const backupData: SystemConfigBackupFile = {
      metadata: {
        backupDate: new Date().toISOString(),
        totalConfigs: configs.length,
        categories: categories.sort(),
        version: '3.5',
        description: '律師事務所管理系統 - 系統配置數據備份'
      },
      configs: configs as SystemConfigBackup[]
    };
    
    // 4. 創建備份文件
    const backupDir = ensureBackupDirectory();
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const filename = `system-configs-backup-${timestamp}.json`;
    const filepath = path.join(backupDir, filename);
    
    // 5. 寫入備份文件
    fs.writeFileSync(filepath, JSON.stringify(backupData, null, 2), 'utf8');
    
    console.log(`💾 備份完成！`);
    console.log(`📁 備份文件: ${filepath}`);
    console.log(`📝 文件大小: ${(fs.statSync(filepath).size / 1024).toFixed(2)} KB`);
    
    // 6. 創建最新備份的符號鏈接（可選）
    const latestBackupPath = path.join(backupDir, 'latest-backup.json');
    if (fs.existsSync(latestBackupPath)) {
      fs.unlinkSync(latestBackupPath);
    }
    fs.copyFileSync(filepath, latestBackupPath);
    console.log(`🔗 已創建最新備份鏈接: latest-backup.json`);
    
    // 7. 驗證備份文件
    const backupContent = JSON.parse(fs.readFileSync(filepath, 'utf8')) as SystemConfigBackupFile;
    if (backupContent.configs.length === configs.length) {
      console.log(`✅ 備份文件驗證成功！`);
    } else {
      throw new Error('備份文件驗證失敗：配置數量不匹配');
    }
    
    return filepath;
    
  } catch (error) {
    console.error('❌ 備份系統配置失敗:', error);
    throw error;
  }
}

// 列出所有備份文件
async function listBackups(): Promise<void> {
  try {
    const backupDir = path.join(process.cwd(), 'backups', 'system-configs');
    
    if (!fs.existsSync(backupDir)) {
      console.log('📁 備份目錄不存在');
      return;
    }
    
    const files = fs.readdirSync(backupDir)
      .filter(file => file.endsWith('.json') && file.includes('system-configs-backup'))
      .sort()
      .reverse(); // 最新的在前
    
    if (files.length === 0) {
      console.log('📁 未找到備份文件');
      return;
    }
    
    console.log('📋 系統配置備份文件列表:');
    console.log('='.repeat(80));
    
    files.forEach((file, index) => {
      const filepath = path.join(backupDir, file);
      const stats = fs.statSync(filepath);
      const size = (stats.size / 1024).toFixed(2);
      
      try {
        const backup = JSON.parse(fs.readFileSync(filepath, 'utf8')) as SystemConfigBackupFile;
        console.log(`${index + 1}. ${file}`);
        console.log(`   📅 備份時間: ${new Date(backup.metadata.backupDate).toLocaleString()}`);
        console.log(`   📊 配置數量: ${backup.metadata.totalConfigs}`);
        console.log(`   📂 分類數量: ${backup.metadata.categories.length}`);
        console.log(`   💾 文件大小: ${size} KB`);
        console.log(`   📝 版本: ${backup.metadata.version}`);
        console.log('');
      } catch (error) {
        console.log(`${index + 1}. ${file} (無效的備份文件)`);
        console.log(`   💾 文件大小: ${size} KB`);
        console.log('');
      }
    });
    
  } catch (error) {
    console.error('❌ 列出備份文件失敗:', error);
    throw error;
  }
}

// 主執行函數
async function main() {
  try {
    console.log('🚀 系統配置備份工具\n');
    
    // 檢查當前配置狀態
    const totalConfigs = await prisma.systemConfig.count();
    console.log(`📊 當前數據庫中有 ${totalConfigs} 個系統配置`);
    
    if (totalConfigs === 0) {
      console.log('⚠️  警告：數據庫中沒有系統配置數據');
      return;
    }
    
    // 列出現有備份
    console.log('\n📁 現有備份:');
    await listBackups();
    
    // 執行備份
    console.log('\n🔄 開始新的備份:');
    const backupFile = await backupSystemConfigs();
    
    console.log('\n✅ 備份操作完成！');
    console.log('📌 使用說明:');
    console.log(`   - 備份文件位置: ${backupFile}`);
    console.log('   - 可使用 restoreSystemConfigs.ts 腳本恢復數據');
    console.log('   - 建議定期備份以確保數據安全');
    
  } catch (error) {
    console.error('❌ 備份操作失敗:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// 如果直接執行此腳本
if (require.main === module) {
  main()
    .then(() => {
      console.log('🎉 系統配置備份完成！');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 系統配置備份失敗:', error);
      process.exit(1);
    });
}

export { backupSystemConfigs, listBackups, SystemConfigBackupFile, SystemConfigBackup, BackupMetadata };
