import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// 澳門 2024-2025 年假期數據
const MACAU_HOLIDAYS_2024_2025 = [
  // 2024年
  { name: '元旦', nameEn: "New Year's Day", date: '2024-01-01', type: 'PUBLIC', year: 2024 },
  { name: '春節', nameEn: 'Chinese New Year', date: '2024-02-10', type: 'TRADITIONAL', year: 2024 },
  { name: '春節', nameEn: 'Chinese New Year', date: '2024-02-11', type: 'TRADITIONAL', year: 2024 },
  { name: '春節', nameEn: 'Chinese New Year', date: '2024-02-12', type: 'TRADITIONAL', year: 2024 },
  { name: '清明節', nameEn: 'Ching Ming Festival', date: '2024-04-04', type: 'TRADITIONAL', year: 2024 },
  { name: '耶穌受難節', nameEn: 'Good Friday', date: '2024-03-29', type: 'PUBLIC', year: 2024 },
  { name: '復活節', nameEn: 'Easter Saturday', date: '2024-03-30', type: 'PUBLIC', year: 2024 },
  { name: '勞動節', nameEn: 'Labour Day', date: '2024-05-01', type: 'PUBLIC', year: 2024 },
  { name: '佛誕節', nameEn: "Buddha's Birthday", date: '2024-05-15', type: 'TRADITIONAL', year: 2024 },
  { name: '端午節', nameEn: 'Dragon Boat Festival', date: '2024-06-10', type: 'TRADITIONAL', year: 2024 },
  { name: '中秋節翌日', nameEn: 'Day after Mid-Autumn Festival', date: '2024-09-18', type: 'TRADITIONAL', year: 2024 },
  { name: '國慶節', nameEn: 'National Day', date: '2024-10-01', type: 'PUBLIC', year: 2024 },
  { name: '重陽節', nameEn: 'Chong Yeung Festival', date: '2024-10-11', type: 'TRADITIONAL', year: 2024 },
  { name: '追思節', nameEn: 'All Souls Day', date: '2024-11-02', type: 'PUBLIC', year: 2024 },
  { name: '澳門特別行政區成立紀念日', nameEn: 'Macao SAR Establishment Day', date: '2024-12-20', type: 'SPECIAL', year: 2024 },
  { name: '冬至', nameEn: 'Winter Solstice', date: '2024-12-21', type: 'TRADITIONAL', year: 2024 },
  { name: '聖誕節前日', nameEn: 'Christmas Eve', date: '2024-12-24', type: 'PUBLIC', year: 2024 },
  { name: '聖誕節', nameEn: 'Christmas Day', date: '2024-12-25', type: 'PUBLIC', year: 2024 },

  // 2025年
  { name: '元旦', nameEn: "New Year's Day", date: '2025-01-01', type: 'PUBLIC', year: 2025 },
  { name: '春節', nameEn: 'Chinese New Year', date: '2025-01-29', type: 'TRADITIONAL', year: 2025 },
  { name: '春節', nameEn: 'Chinese New Year', date: '2025-01-30', type: 'TRADITIONAL', year: 2025 },
  { name: '春節', nameEn: 'Chinese New Year', date: '2025-01-31', type: 'TRADITIONAL', year: 2025 },
  { name: '清明節', nameEn: 'Ching Ming Festival', date: '2025-04-04', type: 'TRADITIONAL', year: 2025 },
  { name: '耶穌受難節', nameEn: 'Good Friday', date: '2025-04-18', type: 'PUBLIC', year: 2025 },
  { name: '復活節', nameEn: 'Easter Saturday', date: '2025-04-19', type: 'PUBLIC', year: 2025 },
  { name: '勞動節', nameEn: 'Labour Day', date: '2025-05-01', type: 'PUBLIC', year: 2025 },
  { name: '佛誕節', nameEn: "Buddha's Birthday", date: '2025-05-05', type: 'TRADITIONAL', year: 2025 },
  { name: '端午節', nameEn: 'Dragon Boat Festival', date: '2025-05-31', type: 'TRADITIONAL', year: 2025 },
  { name: '中秋節翌日', nameEn: 'Day after Mid-Autumn Festival', date: '2025-10-07', type: 'TRADITIONAL', year: 2025 },
  { name: '國慶節', nameEn: 'National Day', date: '2025-10-01', type: 'PUBLIC', year: 2025 },
  { name: '重陽節', nameEn: 'Chong Yeung Festival', date: '2025-10-29', type: 'TRADITIONAL', year: 2025 },
  { name: '追思節', nameEn: 'All Souls Day', date: '2025-11-02', type: 'PUBLIC', year: 2025 },
  { name: '澳門特別行政區成立紀念日', nameEn: 'Macao SAR Establishment Day', date: '2025-12-20', type: 'SPECIAL', year: 2025 },
  { name: '冬至', nameEn: 'Winter Solstice', date: '2025-12-22', type: 'TRADITIONAL', year: 2025 },
  { name: '聖誕節前日', nameEn: 'Christmas Eve', date: '2025-12-24', type: 'PUBLIC', year: 2025 },
  { name: '聖誕節', nameEn: 'Christmas Day', date: '2025-12-25', type: 'PUBLIC', year: 2025 }
];

// 映射假期類型到 Prisma enum 值
function mapHolidayType(oldType: string): 'GENERAL_PUBLIC' | 'MANDATORY' | 'CIVIL_SERVANT_EXEMPT' | 'CIVIL_SERVANT_MAKEUP' {
  switch (oldType) {
    case 'PUBLIC':
      return 'GENERAL_PUBLIC';
    case 'TRADITIONAL':
      return 'MANDATORY';
    case 'SPECIAL':
      return 'CIVIL_SERVANT_EXEMPT';
    default:
      return 'GENERAL_PUBLIC';
  }
}

async function initMacauHolidays() {
  try {
    console.log('🎊 開始初始化澳門假期數據...');

    // 檢查是否已經初始化
    const existingHolidays = await prisma.macauHoliday.count();
    if (existingHolidays > 0) {
      console.log(`✅ 澳門假期數據已存在，共 ${existingHolidays} 筆記錄`);
      return;
    }

    // 批量插入假期數據
    const holidays = MACAU_HOLIDAYS_2024_2025.map(holiday => ({
      name: holiday.name,
      nameEn: holiday.nameEn,
      date: new Date(holiday.date),
      type: mapHolidayType(holiday.type),
      year: holiday.year,
      isRecurring: false
    }));

    const result = await prisma.macauHoliday.createMany({
      data: holidays,
      skipDuplicates: true
    });

    console.log(`✅ 澳門假期數據初始化成功，創建了 ${result.count} 筆記錄`);
    
    // 顯示統計信息
    const typeStats = await prisma.macauHoliday.groupBy({
      by: ['type'],
      _count: { type: true }
    });

    console.log('📊 假期類型統計：');
    typeStats.forEach(stat => {
      const typeName = {
        'GENERAL_PUBLIC': '公眾假期',
        'MANDATORY': '傳統節日',
        'CIVIL_SERVANT_EXEMPT': '特殊假期',
        'CIVIL_SERVANT_MAKEUP': '公務員補假'
      }[stat.type] || stat.type;
      console.log(`   ${typeName}: ${stat._count.type} 天`);
    });

  } catch (error) {
    console.error('❌ 初始化澳門假期數據失敗:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// 如果直接執行此檔案，則運行初始化函數
if (require.main === module) {
  initMacauHolidays()
    .then(() => {
      console.log('🎉 澳門假期數據初始化完成！');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ 初始化失敗:', error);
      process.exit(1);
    });
}

export default initMacauHolidays; 