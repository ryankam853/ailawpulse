import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const systemConfigSeedData = [
  // 性別配置
  {
    category: 'GENDER',
    key: 'MALE',
    label: '男性',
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
    label: '女性',
    labelEn: 'Female',
    order: 2,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '女性'
  },
  
  // 案件類型配置
  {
    category: 'CASE_TYPE',
    key: 'CIVIL',
    label: '民事',
    labelEn: 'Civil',
    order: 1,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '民事案件'
  },
  {
    category: 'CASE_TYPE',
    key: 'CRIMINAL',
    label: '刑事',
    labelEn: 'Criminal', 
    order: 2,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '刑事案件'
  },
  {
    category: 'CASE_TYPE',
    key: 'ADMINISTRATIVE',
    label: '行政',
    labelEn: 'Administrative',
    order: 3,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '行政案件'
  },
  {
    category: 'CASE_TYPE',
    key: 'COMMERCIAL',
    label: '商事',
    labelEn: 'Commercial',
    order: 4,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '商事案件'
  },
  
  // 案件狀態配置
  {
    category: 'CASE_STATUS',
    key: 'PENDING',
    label: '待處理',
    labelEn: 'Pending',
    order: 1,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '案件待處理'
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
    description: '案件進行中'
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
    description: '案件已完成'
  },
  {
    category: 'CASE_STATUS',
    key: 'CLOSED',
    label: '已結案',
    labelEn: 'Closed',
    order: 4,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '案件已結案'
  },
  
  // 案件優先級配置
  {
    category: 'CASE_PRIORITY',
    key: 'LOW',
    label: '低',
    labelEn: 'Low',
    order: 1,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '低優先級'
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
    description: '中優先級'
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
    description: '高優先級'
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
    description: '緊急優先級'
  },
  
  // 客戶來源配置
  {
    category: 'CLIENT_SOURCE',
    key: 'REFERRAL',
    label: '轉介',
    labelEn: 'Referral',
    order: 1,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '客戶轉介'
  },
  {
    category: 'CLIENT_SOURCE',
    key: 'ADVERTISEMENT',
    label: '廣告',
    labelEn: 'Advertisement',
    order: 2,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '廣告獲得'
  },
  {
    category: 'CLIENT_SOURCE',
    key: 'WEBSITE',
    label: '網站',
    labelEn: 'Website',
    order: 3,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '網站獲得'
  },
  {
    category: 'CLIENT_SOURCE',
    key: 'WALK_IN',
    label: '直接來訪',
    labelEn: 'Walk-in',
    order: 4,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '直接來訪'
  },
  
  // 證件類別配置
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
    description: '護照'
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
  {
    category: 'ID_TYPE',
    key: 'TAIWAN_ID',
    label: '台灣身份證',
    labelEn: 'Taiwan ID Card',
    order: 5,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '台灣身份證'
  },
  {
    category: 'ID_TYPE',
    key: 'FOREIGN_ID',
    label: '外國身份證',
    labelEn: 'Foreign ID Card',
    order: 6,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '外國身份證件'
  },
  {
    category: 'ID_TYPE',
    key: 'BUSINESS_LICENCE',
    label: '營業執照',
    labelEn: 'Business Licence',
    order: 7,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '營業執照'
  },
  {
    category: 'ID_TYPE',
    key: 'OTHER',
    label: '其他',
    labelEn: 'Other',
    order: 8,
    isActive: true,
    isDefault: false,
    isSystem: true,
    description: '其他證件類型'
  },

  // 財務管理配置
  {
    category: 'FINANCIAL',
    key: 'DEFAULT_CURRENCY',
    label: '默認貨幣',
    labelEn: 'Default Currency',
    order: 1,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '系統默認貨幣單位'
  },
  {
    category: 'FINANCIAL',
    key: 'TAX_RATE',
    label: '稅率',
    labelEn: 'Tax Rate',
    order: 2,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '默認稅率百分比'
  },
  {
    category: 'FINANCIAL',
    key: 'PAYMENT_TERMS',
    label: '付款期限',
    labelEn: 'Payment Terms',
    order: 3,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '默認付款期限（天）'
  },
  {
    category: 'FINANCIAL',
    key: 'LATE_FEE_RATE',
    label: '逾期費用率',
    labelEn: 'Late Fee Rate',
    order: 4,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '逾期付款的費用率'
  },

  // 系統設置配置
  {
    category: 'SYSTEM_SETTINGS',
    key: 'COMPANY_NAME',
    label: '公司名稱',
    labelEn: 'Company Name',
    order: 1,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '律師事務所名稱'
  },
  {
    category: 'SYSTEM_SETTINGS',
    key: 'COMPANY_ADDRESS',
    label: '公司地址',
    labelEn: 'Company Address',
    order: 2,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '律師事務所地址'
  },
  {
    category: 'SYSTEM_SETTINGS',
    key: 'COMPANY_PHONE',
    label: '公司電話',
    labelEn: 'Company Phone',
    order: 3,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '律師事務所電話'
  },
  {
    category: 'SYSTEM_SETTINGS',
    key: 'COMPANY_EMAIL',
    label: '公司郵箱',
    labelEn: 'Company Email',
    order: 4,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '律師事務所郵箱'
  },
  {
    category: 'SYSTEM_SETTINGS',
    key: 'COMPANY_WEBSITE',
    label: '公司網站',
    labelEn: 'Company Website',
    order: 5,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '律師事務所網站'
  },

  // 通知配置
  {
    category: 'NOTIFICATION',
    key: 'EMAIL_NOTIFICATIONS',
    label: '郵件通知',
    labelEn: 'Email Notifications',
    order: 1,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '是否啟用郵件通知'
  },
  {
    category: 'NOTIFICATION',
    key: 'SMS_NOTIFICATIONS',
    label: '短信通知',
    labelEn: 'SMS Notifications',
    order: 2,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '是否啟用短信通知'
  },
  {
    category: 'NOTIFICATION',
    key: 'SYSTEM_NOTIFICATIONS',
    label: '系統通知',
    labelEn: 'System Notifications',
    order: 3,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '是否啟用系統內通知'
  },
  {
    category: 'NOTIFICATION',
    key: 'NOTIFICATION_RETENTION_DAYS',
    label: '通知保留天數',
    labelEn: 'Notification Retention Days',
    order: 4,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '通知在系統中保留的天數'
  },

  // 安全配置
  {
    category: 'SECURITY',
    key: 'PASSWORD_MIN_LENGTH',
    label: '密碼最小長度',
    labelEn: 'Password Minimum Length',
    order: 1,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '用戶密碼的最小長度要求'
  },
  {
    category: 'SECURITY',
    key: 'PASSWORD_COMPLEXITY',
    label: '密碼複雜度要求',
    labelEn: 'Password Complexity Requirements',
    order: 2,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '密碼複雜度要求（數字、字母、特殊字符）'
  },
  {
    category: 'SECURITY',
    key: 'SESSION_TIMEOUT_MINUTES',
    label: '會話超時時間',
    labelEn: 'Session Timeout Minutes',
    order: 3,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '用戶會話超時時間（分鐘）'
  },
  {
    category: 'SECURITY',
    key: 'MAX_LOGIN_ATTEMPTS',
    label: '最大登入嘗試次數',
    labelEn: 'Maximum Login Attempts',
    order: 4,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '允許的最大登入嘗試次數'
  },

  // 備份配置
  {
    category: 'BACKUP',
    key: 'AUTO_BACKUP_ENABLED',
    label: '自動備份',
    labelEn: 'Auto Backup Enabled',
    order: 1,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '是否啟用自動備份'
  },
  {
    category: 'BACKUP',
    key: 'BACKUP_FREQUENCY',
    label: '備份頻率',
    labelEn: 'Backup Frequency',
    order: 2,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '自動備份的頻率（每日/每週/每月）'
  },
  {
    category: 'BACKUP',
    key: 'BACKUP_RETENTION_DAYS',
    label: '備份保留天數',
    labelEn: 'Backup Retention Days',
    order: 3,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '備份文件保留的天數'
  },
  {
    category: 'BACKUP',
    key: 'BACKUP_STORAGE_PATH',
    label: '備份存儲路徑',
    labelEn: 'Backup Storage Path',
    order: 4,
    isActive: true,
    isDefault: true,
    isSystem: true,
    description: '備份文件的存儲路徑'
  }
];

async function seedSystemConfig() {
  console.log('開始初始化系統配置數據...');

  try {
    // 先刪除現有的非系統配置（可選）
    // await prisma.systemConfig.deleteMany({
    //   where: { isSystem: false }
    // });

    // 檢查現有配置
    const existingConfigs = await prisma.systemConfig.findMany();
    console.log(`現有配置數量: ${existingConfigs.length}`);

    // 逐個插入配置（如果不存在的話）
    for (const configData of systemConfigSeedData) {
      const existing = await prisma.systemConfig.findFirst({
        where: {
          category: configData.category,
          key: configData.key
        }
      });

      if (!existing) {
        const created = await prisma.systemConfig.create({
          data: configData
        });
        console.log(`創建配置: ${created.category}.${created.key} - ${created.label}`);
      } else {
        console.log(`配置已存在: ${configData.category}.${configData.key} - ${configData.label}`);
      }
    }

    // 統計最終結果
    const finalConfigs = await prisma.systemConfig.findMany({
      orderBy: [
        { category: 'asc' },
        { order: 'asc' }
      ]
    });

    console.log(`\n系統配置初始化完成！`);
    console.log(`總配置數量: ${finalConfigs.length}`);

    // 按分類統計
    const categoryStats = finalConfigs.reduce((acc, config) => {
      acc[config.category] = (acc[config.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    console.log('\n各分類配置數量:');
    Object.entries(categoryStats).forEach(([category, count]) => {
      console.log(`  ${category}: ${count} 個`);
    });

  } catch (error) {
    console.error('初始化系統配置失敗:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// 直接執行
if (require.main === module) {
  seedSystemConfig()
    .then(() => {
      console.log('系統配置種子數據初始化成功！');
      process.exit(0);
    })
    .catch((error) => {
      console.error('系統配置種子數據初始化失敗:', error);
      process.exit(1);
    });
}

export { seedSystemConfig }; 