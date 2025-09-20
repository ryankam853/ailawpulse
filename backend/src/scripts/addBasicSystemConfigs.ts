import { prisma } from '../utils/prisma';

// 基礎系統配置數據
const basicSystemConfigs = [
  // 系統基本設置
  {
    category: 'SYSTEM_SETTINGS',
    key: 'COMPANY_NAME',
    label: '律師事務所名稱',
    labelEn: 'Law Firm Name',
    order: 1,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '律師事務所的正式名稱'
  },
  {
    category: 'SYSTEM_SETTINGS',
    key: 'COMPANY_ADDRESS',
    label: '事務所地址',
    labelEn: 'Office Address',
    order: 2,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '律師事務所的辦公地址'
  },
  {
    category: 'SYSTEM_SETTINGS',
    key: 'COMPANY_PHONE',
    label: '聯繫電話',
    labelEn: 'Contact Phone',
    order: 3,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '律師事務所的聯繫電話'
  },
  {
    category: 'SYSTEM_SETTINGS',
    key: 'COMPANY_EMAIL',
    label: '官方郵箱',
    labelEn: 'Official Email',
    order: 4,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '律師事務所的官方郵箱地址'
  },

  // 案件管理基礎配置
  {
    category: 'CASE_STATUS',
    key: 'OPEN',
    label: '開案',
    labelEn: 'Open',
    order: 1,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '案件開案狀態'
  },
  {
    category: 'CASE_STATUS',
    key: 'IN_PROGRESS',
    label: '進行中',
    labelEn: 'In Progress',
    order: 2,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '案件進行中狀態'
  },
  {
    category: 'CASE_STATUS',
    key: 'COMPLETED',
    label: '已完成',
    labelEn: 'Completed',
    order: 3,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '案件已完成狀態'
  },
  {
    category: 'CASE_STATUS',
    key: 'CLOSED',
    label: '結案',
    labelEn: 'Closed',
    order: 4,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '案件結案狀態'
  },

  // 案件類型基礎配置
  {
    category: 'CASE_TYPE',
    key: 'CIVIL',
    label: '民事案件',
    labelEn: 'Civil Case',
    order: 1,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '民事法律案件'
  },
  {
    category: 'CASE_TYPE',
    key: 'CRIMINAL',
    label: '刑事案件',
    labelEn: 'Criminal Case',
    order: 2,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '刑事法律案件'
  },
  {
    category: 'CASE_TYPE',
    key: 'COMMERCIAL',
    label: '商事案件',
    labelEn: 'Commercial Case',
    order: 3,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '商事法律案件'
  },
  {
    category: 'CASE_TYPE',
    key: 'ADMINISTRATIVE',
    label: '行政案件',
    labelEn: 'Administrative Case',
    order: 4,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '行政法律案件'
  },

  // 案件優先級
  {
    category: 'CASE_PRIORITY',
    key: 'LOW',
    label: '低',
    labelEn: 'Low',
    order: 1,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '低優先級案件'
  },
  {
    category: 'CASE_PRIORITY',
    key: 'MEDIUM',
    label: '中',
    labelEn: 'Medium',
    order: 2,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '中等優先級案件'
  },
  {
    category: 'CASE_PRIORITY',
    key: 'HIGH',
    label: '高',
    labelEn: 'High',
    order: 3,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '高優先級案件'
  },
  {
    category: 'CASE_PRIORITY',
    key: 'URGENT',
    label: '緊急',
    labelEn: 'Urgent',
    order: 4,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '緊急案件'
  },

  // 客戶來源基礎配置
  {
    category: 'CLIENT_SOURCE',
    key: 'REFERRAL',
    label: '推薦',
    labelEn: 'Referral',
    order: 1,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '客戶推薦'
  },
  {
    category: 'CLIENT_SOURCE',
    key: 'WALK_IN',
    label: '直接來訪',
    labelEn: 'Walk-in',
    order: 2,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '客戶直接來訪'
  },
  {
    category: 'CLIENT_SOURCE',
    key: 'WEBSITE',
    label: '官方網站',
    labelEn: 'Website',
    order: 3,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '通過官方網站'
  },
  {
    category: 'CLIENT_SOURCE',
    key: 'ADVERTISEMENT',
    label: '廣告宣傳',
    labelEn: 'Advertisement',
    order: 4,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '廣告宣傳'
  },

  // 證件類型基礎配置
  {
    category: 'ID_TYPE',
    key: 'MACAU_ID',
    label: '澳門身份證',
    labelEn: 'Macau ID Card',
    order: 1,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '澳門特別行政區身份證'
  },
  {
    category: 'ID_TYPE',
    key: 'PASSPORT',
    label: '護照',
    labelEn: 'Passport',
    order: 2,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '護照證件'
  },
  {
    category: 'ID_TYPE',
    key: 'MAINLAND_ID',
    label: '內地身份證',
    labelEn: 'Mainland ID Card',
    order: 3,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '中國大陸居民身份證'
  },
  {
    category: 'ID_TYPE',
    key: 'HK_ID',
    label: '香港身份證',
    labelEn: 'Hong Kong ID Card',
    order: 4,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '香港特別行政區身份證'
  },

  // 性別基礎配置
  {
    category: 'GENDER',
    key: 'MALE',
    label: '男',
    labelEn: 'Male',
    order: 1,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '男性'
  },
  {
    category: 'GENDER',
    key: 'FEMALE',
    label: '女',
    labelEn: 'Female',
    order: 2,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '女性'
  },

  // 財務配置
  {
    category: 'FINANCIAL_TYPE',
    key: 'INCOME',
    label: '收入',
    labelEn: 'Income',
    order: 1,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '財務收入記錄'
  },
  {
    category: 'FINANCIAL_TYPE',
    key: 'EXPENSE',
    label: '支出',
    labelEn: 'Expense',
    order: 2,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '財務支出記錄'
  },

  // 支付狀態
  {
    category: 'PAYMENT_STATUS',
    key: 'PENDING',
    label: '待付款',
    labelEn: 'Pending',
    order: 1,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '待付款狀態'
  },
  {
    category: 'PAYMENT_STATUS',
    key: 'PAID',
    label: '已付款',
    labelEn: 'Paid',
    order: 2,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '已付款狀態'
  },
  {
    category: 'PAYMENT_STATUS',
    key: 'OVERDUE',
    label: '逾期',
    labelEn: 'Overdue',
    order: 3,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '逾期付款狀態'
  },

  // 任務狀態基礎配置
  {
    category: 'TASK_STATUS',
    key: 'PENDING',
    label: '待處理',
    labelEn: 'Pending',
    order: 1,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '任務待處理狀態'
  },
  {
    category: 'TASK_STATUS',
    key: 'IN_PROGRESS',
    label: '進行中',
    labelEn: 'In Progress',
    order: 2,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '任務進行中狀態'
  },
  {
    category: 'TASK_STATUS',
    key: 'COMPLETED',
    label: '已完成',
    labelEn: 'Completed',
    order: 3,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '任務已完成狀態'
  },

  // 任務優先級
  {
    category: 'TASK_PRIORITY',
    key: 'LOW',
    label: '低',
    labelEn: 'Low',
    order: 1,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '低優先級任務'
  },
  {
    category: 'TASK_PRIORITY',
    key: 'MEDIUM',
    label: '中',
    labelEn: 'Medium',
    order: 2,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '中等優先級任務'
  },
  {
    category: 'TASK_PRIORITY',
    key: 'HIGH',
    label: '高',
    labelEn: 'High',
    order: 3,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '高優先級任務'
  },

  // 用戶角色基礎配置
  {
    category: 'USER_ROLE',
    key: 'ADMIN',
    label: '管理員',
    labelEn: 'Administrator',
    order: 1,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '系統管理員'
  },
  {
    category: 'USER_ROLE',
    key: 'LAWYER',
    label: '律師',
    labelEn: 'Lawyer',
    order: 2,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '執業律師'
  },
  {
    category: 'USER_ROLE',
    key: 'STAFF',
    label: '職員',
    labelEn: 'Staff',
    order: 3,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '一般職員'
  }
];

// 檢查基礎系統配置
export async function checkBasicSystemConfigs() {
  try {
    console.log('🔍 檢查基礎系統配置狀態...');
    
    const totalConfigs = await prisma.systemConfig.count();
    console.log(`📊 當前總配置數量: ${totalConfigs}`);
    
    // 檢查基礎分類的配置數量
    const basicCategories = [...new Set(basicSystemConfigs.map(config => config.category))];
    console.log(`\n📋 檢查基礎分類配置狀態:`);
    
    for (const category of basicCategories) {
      const count = await prisma.systemConfig.count({
        where: { category }
      });
      console.log(`  ${category}: ${count} 個配置`);
    }
    
    return { totalConfigs, basicCategories };
    
  } catch (error) {
    console.error('❌ 檢查基礎系統配置失敗:', error);
    throw error;
  }
}

// 增加基礎系統配置
export async function addBasicSystemConfigs() {
  try {
    console.log('📝 開始增加基礎系統配置...');
    
    let createdCount = 0;
    let existingCount = 0;
    let updatedCount = 0;
    
    for (const configData of basicSystemConfigs) {
      // 檢查配置是否已存在
      const existing = await prisma.systemConfig.findUnique({
        where: {
          category_key: {
            category: configData.category,
            key: configData.key
          }
        }
      });
      
      if (!existing) {
        // 創建新配置
        const created = await prisma.systemConfig.create({
          data: configData
        });
        console.log(`✅ 創建配置: ${created.category}.${created.key} - ${created.label}`);
        createdCount++;
      } else {
        // 檢查是否需要更新
        const needsUpdate = 
          existing.label !== configData.label ||
          existing.labelEn !== configData.labelEn ||
          existing.description !== configData.description ||
          existing.order !== configData.order;
          
        if (needsUpdate) {
          await prisma.systemConfig.update({
            where: { id: existing.id },
            data: {
              label: configData.label,
              labelEn: configData.labelEn,
              description: configData.description,
              order: configData.order
            }
          });
          console.log(`🔄 更新配置: ${configData.category}.${configData.key} - ${configData.label}`);
          updatedCount++;
        } else {
          console.log(`⏭️ 配置已存在且無需更新: ${configData.category}.${configData.key} - ${configData.label}`);
          existingCount++;
        }
      }
    }
    
    console.log(`\n📊 處理結果統計:`);
    console.log(`  新創建: ${createdCount} 個`);
    console.log(`  已更新: ${updatedCount} 個`);
    console.log(`  無變化: ${existingCount} 個`);
    console.log(`  總處理: ${basicSystemConfigs.length} 個`);
    
    return { createdCount, updatedCount, existingCount, totalProcessed: basicSystemConfigs.length };
    
  } catch (error) {
    console.error('❌ 增加基礎系統配置失敗:', error);
    throw error;
  }
}

// 驗證基礎配置完整性
export async function validateBasicConfigs() {
  try {
    console.log('🔍 驗證基礎配置完整性...');
    
    const requiredCategories = [
      'SYSTEM_SETTINGS',
      'CASE_STATUS', 
      'CASE_TYPE',
      'CASE_PRIORITY',
      'CLIENT_SOURCE',
      'ID_TYPE',
      'GENDER',
      'FINANCIAL_TYPE',
      'PAYMENT_STATUS',
      'TASK_STATUS',
      'TASK_PRIORITY',
      'USER_ROLE'
    ];
    
    const missingCategories: string[] = [];
    const categoryStats: Record<string, number> = {};
    
    for (const category of requiredCategories) {
      const count = await prisma.systemConfig.count({
        where: { category, isActive: true }
      });
      
      categoryStats[category] = count;
      
      if (count === 0) {
        missingCategories.push(category);
      }
    }
    
    console.log('\n📋 基礎配置完整性檢查:');
    Object.entries(categoryStats).forEach(([category, count]) => {
      const status = (count as number) > 0 ? '✅' : '❌';
      console.log(`  ${status} ${category}: ${count} 個配置`);
    });
    
    if (missingCategories.length > 0) {
      console.log(`\n⚠️ 缺少以下基礎配置分類: ${missingCategories.join(', ')}`);
    } else {
      console.log('\n✅ 所有基礎配置分類都已存在！');
    }
    
    return { categoryStats, missingCategories };
    
  } catch (error) {
    console.error('❌ 驗證基礎配置失敗:', error);
    throw error;
  }
}

// 主執行函數
async function main() {
  try {
    console.log('🚀 基礎系統配置腳本開始執行...\n');
    
    // 1. 檢查當前基礎配置狀態
    console.log('='.repeat(50));
    console.log('第一步：檢查當前基礎配置狀態');
    console.log('='.repeat(50));
    await checkBasicSystemConfigs();
    
    // 2. 增加/更新基礎系統配置
    console.log('\n' + '='.repeat(50));
    console.log('第二步：增加/更新基礎系統配置');
    console.log('='.repeat(50));
    const addResult = await addBasicSystemConfigs();
    
    // 3. 驗證配置完整性
    console.log('\n' + '='.repeat(50));
    console.log('第三步：驗證基礎配置完整性');
    console.log('='.repeat(50));
    await validateBasicConfigs();
    
    // 4. 最終檢查
    console.log('\n' + '='.repeat(50));
    console.log('第四步：最終配置狀態');
    console.log('='.repeat(50));
    await checkBasicSystemConfigs();
    
    console.log('\n✅ 基礎系統配置腳本執行完成！');
    
    return addResult;
    
  } catch (error) {
    console.error('❌ 基礎系統配置腳本執行失敗:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// 如果直接執行此腳本
if (require.main === module) {
  main()
    .then(() => {
      console.log('🎉 基礎系統配置腳本執行成功！');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 基礎系統配置腳本執行失敗:', error);
      process.exit(1);
    });
}

export default main;
