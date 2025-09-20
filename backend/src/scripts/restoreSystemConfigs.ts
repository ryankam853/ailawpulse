import { prisma } from '../utils/prisma';
import fs from 'fs';
import path from 'path';
import { SystemConfigBackupFile, SystemConfigBackup } from './backupSystemConfigs';

// 恢復選項接口
interface RestoreOptions {
  backupFile?: string;
  overwriteExisting?: boolean;
  onlySystem?: boolean;
  dryRun?: boolean;
}

// 恢復統計信息
interface RestoreStats {
  totalProcessed: number;
  created: number;
  updated: number;
  skipped: number;
  errors: number;
}

// 查找最新備份文件
function findLatestBackup(): string | null {
  const backupDir = path.join(process.cwd(), 'backups', 'system-configs');
  
  if (!fs.existsSync(backupDir)) {
    return null;
  }
  
  // 檢查是否有 latest-backup.json
  const latestBackupPath = path.join(backupDir, 'latest-backup.json');
  if (fs.existsSync(latestBackupPath)) {
    return latestBackupPath;
  }
  
  // 否則查找最新的備份文件
  const files = fs.readdirSync(backupDir)
    .filter(file => file.endsWith('.json') && file.includes('system-configs-backup'))
    .sort()
    .reverse();
  
  return files.length > 0 ? path.join(backupDir, files[0]) : null;
}

// 列出可用的備份文件
function listAvailableBackups(): string[] {
  const backupDir = path.join(process.cwd(), 'backups', 'system-configs');
  
  if (!fs.existsSync(backupDir)) {
    return [];
  }
  
  return fs.readdirSync(backupDir)
    .filter(file => file.endsWith('.json') && (file.includes('system-configs-backup') || file === 'latest-backup.json'))
    .map(file => path.join(backupDir, file));
}

// 驗證備份文件
function validateBackupFile(backupData: any): SystemConfigBackupFile {
  if (!backupData.metadata || !backupData.configs) {
    throw new Error('無效的備份文件格式：缺少 metadata 或 configs');
  }
  
  if (!Array.isArray(backupData.configs)) {
    throw new Error('無效的備份文件格式：configs 必須是數組');
  }
  
  // 驗證必要字段
  const requiredFields = ['category', 'key', 'label', 'order', 'isActive', 'isDefault', 'isSystem'];
  backupData.configs.forEach((config: any, index: number) => {
    requiredFields.forEach(field => {
      if (config[field] === undefined || config[field] === null) {
        throw new Error(`配置項 ${index} 缺少必要字段: ${field}`);
      }
    });
  });
  
  return backupData as SystemConfigBackupFile;
}

// 恢復系統配置數據
async function restoreSystemConfigs(options: RestoreOptions = {}): Promise<RestoreStats> {
  try {
    console.log('🔄 開始恢復系統配置數據...');
    
    // 1. 確定備份文件
    let backupFilePath = options.backupFile;
    if (!backupFilePath) {
      const latestBackup = findLatestBackup();
      if (!latestBackup) {
        throw new Error('未找到備份文件，請指定備份文件路徑');
      }
      backupFilePath = latestBackup;
      console.log(`📁 使用最新備份文件: ${path.basename(backupFilePath)}`);
    }
    
    if (!fs.existsSync(backupFilePath)) {
      throw new Error(`備份文件不存在: ${backupFilePath}`);
    }
    
    // 2. 讀取並驗證備份文件
    console.log('📖 讀取備份文件...');
    const backupContent = fs.readFileSync(backupFilePath, 'utf8');
    const backupData = validateBackupFile(JSON.parse(backupContent));
    
    console.log('📊 備份文件信息:');
    console.log(`  - 備份時間: ${new Date(backupData.metadata.backupDate).toLocaleString()}`);
    console.log(`  - 配置數量: ${backupData.metadata.totalConfigs}`);
    console.log(`  - 分類數量: ${backupData.metadata.categories.length}`);
    console.log(`  - 版本: ${backupData.metadata.version}`);
    
    // 3. 檢查當前數據庫狀態
    const currentConfigs = await prisma.systemConfig.count();
    console.log(`📊 當前數據庫中有 ${currentConfigs} 個系統配置`);
    
    if (currentConfigs > 0 && !options.overwriteExisting && !options.dryRun) {
      console.log('⚠️  警告：數據庫中已存在配置數據');
      console.log('使用 --overwriteExisting 參數覆蓋現有數據，或使用 --dryRun 查看將要執行的操作');
      return { totalProcessed: 0, created: 0, updated: 0, skipped: 0, errors: 0 };
    }
    
    // 4. 過濾配置（如果只恢復系統配置）
    let configsToRestore = backupData.configs;
    if (options.onlySystem) {
      configsToRestore = backupData.configs.filter(config => config.isSystem);
      console.log(`🔧 只恢復系統配置，共 ${configsToRestore.length} 個配置項`);
    }
    
    // 5. 執行恢復操作
    const stats: RestoreStats = {
      totalProcessed: 0,
      created: 0,
      updated: 0,
      skipped: 0,
      errors: 0
    };
    
    if (options.dryRun) {
      console.log('🔍 模擬運行（不會實際修改數據庫）:');
    }
    
    for (const config of configsToRestore) {
      stats.totalProcessed++;
      
      try {
        // 檢查配置是否已存在
        const existingConfig = await prisma.systemConfig.findUnique({
          where: {
            category_key: {
              category: config.category,
              key: config.key
            }
          }
        });
        
        if (options.dryRun) {
          if (existingConfig) {
            console.log(`🔄 將更新: ${config.category}.${config.key} - ${config.label}`);
            stats.updated++;
          } else {
            console.log(`✅ 將創建: ${config.category}.${config.key} - ${config.label}`);
            stats.created++;
          }
          continue;
        }
        
        if (existingConfig) {
          if (options.overwriteExisting) {
            // 更新現有配置
            await prisma.systemConfig.update({
              where: { id: existingConfig.id },
              data: {
                label: config.label,
                labelEn: config.labelEn,
                order: config.order,
                isActive: config.isActive,
                isDefault: config.isDefault,
                isSystem: config.isSystem,
                description: config.description
              }
            });
            console.log(`🔄 更新配置: ${config.category}.${config.key} - ${config.label}`);
            stats.updated++;
          } else {
            console.log(`⏭️ 跳過現有配置: ${config.category}.${config.key} - ${config.label}`);
            stats.skipped++;
          }
        } else {
          // 創建新配置
          await prisma.systemConfig.create({
            data: {
              category: config.category,
              key: config.key,
              label: config.label,
              labelEn: config.labelEn,
              order: config.order,
              isActive: config.isActive,
              isDefault: config.isDefault,
              isSystem: config.isSystem,
              description: config.description
            }
          });
          console.log(`✅ 創建配置: ${config.category}.${config.key} - ${config.label}`);
          stats.created++;
        }
        
      } catch (error) {
        console.error(`❌ 處理配置失敗: ${config.category}.${config.key} - ${error}`);
        stats.errors++;
      }
    }
    
    // 6. 顯示恢復統計
    console.log('\n📊 恢復統計:');
    console.log(`  - 總處理數: ${stats.totalProcessed}`);
    console.log(`  - 新創建: ${stats.created}`);
    console.log(`  - 已更新: ${stats.updated}`);
    console.log(`  - 已跳過: ${stats.skipped}`);
    console.log(`  - 錯誤數: ${stats.errors}`);
    
    if (!options.dryRun) {
      // 7. 驗證恢復結果
      const finalCount = await prisma.systemConfig.count();
      console.log(`✅ 恢復完成！數據庫中現有 ${finalCount} 個系統配置`);
    }
    
    return stats;
    
  } catch (error) {
    console.error('❌ 恢復系統配置失敗:', error);
    throw error;
  }
}

// 主執行函數
async function main() {
  try {
    const args = process.argv.slice(2);
    const options: RestoreOptions = {};
    
    // 解析命令行參數
    for (let i = 0; i < args.length; i++) {
      switch (args[i]) {
        case '--file':
        case '-f':
          options.backupFile = args[++i];
          break;
        case '--overwrite':
        case '-o':
          options.overwriteExisting = true;
          break;
        case '--system-only':
        case '-s':
          options.onlySystem = true;
          break;
        case '--dry-run':
        case '-d':
          options.dryRun = true;
          break;
        case '--help':
        case '-h':
          console.log('🚀 系統配置恢復工具');
          console.log('');
          console.log('使用方法:');
          console.log('  npx ts-node src/scripts/restoreSystemConfigs.ts [選項]');
          console.log('');
          console.log('選項:');
          console.log('  -f, --file <path>     指定備份文件路徑');
          console.log('  -o, --overwrite       覆蓋現有配置');
          console.log('  -s, --system-only     只恢復系統配置');
          console.log('  -d, --dry-run         模擬運行（不修改數據庫）');
          console.log('  -h, --help            顯示此幫助信息');
          console.log('');
          console.log('範例:');
          console.log('  # 使用最新備份恢復');
          console.log('  npx ts-node src/scripts/restoreSystemConfigs.ts');
          console.log('');
          console.log('  # 指定備份文件並覆蓋現有數據');
          console.log('  npx ts-node src/scripts/restoreSystemConfigs.ts -f backup.json -o');
          console.log('');
          console.log('  # 模擬運行');
          console.log('  npx ts-node src/scripts/restoreSystemConfigs.ts -d');
          return;
      }
    }
    
    console.log('🚀 系統配置恢復工具\n');
    
    // 列出可用備份
    const availableBackups = listAvailableBackups();
    if (availableBackups.length > 0) {
      console.log('📁 可用備份文件:');
      availableBackups.forEach((file, index) => {
        console.log(`  ${index + 1}. ${path.basename(file)}`);
      });
      console.log('');
    } else {
      console.log('⚠️  未找到備份文件');
      return;
    }
    
    // 執行恢復
    const stats = await restoreSystemConfigs(options);
    
    if (!options.dryRun) {
      console.log('\n✅ 恢復操作完成！');
    } else {
      console.log('\n✅ 模擬運行完成！');
      console.log('使用 --overwrite 參數執行實際恢復操作');
    }
    
  } catch (error) {
    console.error('❌ 恢復操作失敗:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// 如果直接執行此腳本
if (require.main === module) {
  main()
    .then(() => {
      console.log('🎉 系統配置恢復完成！');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 系統配置恢復失敗:', error);
      process.exit(1);
    });
}

export { restoreSystemConfigs, RestoreOptions, RestoreStats };
