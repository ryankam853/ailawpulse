import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// 新假期類型定義：
// GENERAL_PUBLIC - 一般公眾假期
// MANDATORY - 強制性假日  
// CIVIL_SERVANT_EXEMPT - 公務員准豁免上班日
// CIVIL_SERVANT_MAKEUP - 公務員補假日

const holidays2024 = [
  // 2024年假期
  { name: '元旦', nameEn: 'New Year\'s Day', date: '2024-01-01', type: 'MANDATORY' as const },
  { name: '農曆新年初一', nameEn: 'Lunar New Year\'s Day', date: '2024-02-10', type: 'MANDATORY' as const },
  { name: '農曆新年初二', nameEn: 'Second Day of Lunar New Year', date: '2024-02-11', type: 'MANDATORY' as const },
  { name: '農曆新年初三', nameEn: 'Third Day of Lunar New Year', date: '2024-02-12', type: 'MANDATORY' as const },
  { name: '清明節', nameEn: 'Ching Ming Festival', date: '2024-04-04', type: 'GENERAL_PUBLIC' as const },
  { name: '復活節', nameEn: 'Easter Sunday', date: '2024-03-31', type: 'GENERAL_PUBLIC' as const },
  { name: '勞動節', nameEn: 'Labour Day', date: '2024-05-01', type: 'MANDATORY' as const },
  { name: '佛誕節', nameEn: 'Buddha\'s Birthday', date: '2024-05-15', type: 'GENERAL_PUBLIC' as const },
  { name: '端午節', nameEn: 'Dragon Boat Festival', date: '2024-06-10', type: 'GENERAL_PUBLIC' as const },
  { name: '澳門特別行政區成立紀念日', nameEn: 'Macao SAR Establishment Day', date: '2024-12-20', type: 'MANDATORY' as const },
  { name: '中秋節翌日', nameEn: 'Day following the Mid-Autumn Festival', date: '2024-09-18', type: 'GENERAL_PUBLIC' as const },
  { name: '中華人民共和國成立日', nameEn: 'National Day of the People\'s Republic of China', date: '2024-10-01', type: 'MANDATORY' as const },
  { name: '重陽節', nameEn: 'Chung Yeung Festival', date: '2024-10-11', type: 'GENERAL_PUBLIC' as const },
  { name: '追思節', nameEn: 'All Souls\' Day', date: '2024-11-02', type: 'GENERAL_PUBLIC' as const },
  { name: '聖母無原罪瞻禮', nameEn: 'Feast of the Immaculate Conception', date: '2024-12-08', type: 'GENERAL_PUBLIC' as const },
  { name: '冬至', nameEn: 'Winter Solstice', date: '2024-12-21', type: 'GENERAL_PUBLIC' as const },
  { name: '聖誕節前日', nameEn: 'Christmas Eve', date: '2024-12-24', type: 'CIVIL_SERVANT_EXEMPT' as const },
  { name: '聖誕節', nameEn: 'Christmas Day', date: '2024-12-25', type: 'MANDATORY' as const },
  { name: '除夕', nameEn: 'New Year\'s Eve', date: '2024-12-31', type: 'CIVIL_SERVANT_EXEMPT' as const }
];

const holidays2025 = [
  // 2025年假期
  { name: '元旦', nameEn: 'New Year\'s Day', date: '2025-01-01', type: 'MANDATORY' as const },
  { name: '農曆新年初一', nameEn: 'Lunar New Year\'s Day', date: '2025-01-29', type: 'MANDATORY' as const },
  { name: '農曆新年初二', nameEn: 'Second Day of Lunar New Year', date: '2025-01-30', type: 'MANDATORY' as const },
  { name: '農曆新年初三', nameEn: 'Third Day of Lunar New Year', date: '2025-01-31', type: 'MANDATORY' as const },
  { name: '清明節', nameEn: 'Ching Ming Festival', date: '2025-04-04', type: 'GENERAL_PUBLIC' as const },
  { name: '復活節', nameEn: 'Easter Sunday', date: '2025-04-20', type: 'GENERAL_PUBLIC' as const },
  { name: '勞動節', nameEn: 'Labour Day', date: '2025-05-01', type: 'MANDATORY' as const },
  { name: '佛誕節', nameEn: 'Buddha\'s Birthday', date: '2025-05-05', type: 'GENERAL_PUBLIC' as const },
  { name: '端午節', nameEn: 'Dragon Boat Festival', date: '2025-05-31', type: 'GENERAL_PUBLIC' as const },
  { name: '澳門特別行政區成立紀念日', nameEn: 'Macao SAR Establishment Day', date: '2025-12-20', type: 'MANDATORY' as const },
  { name: '中秋節翌日', nameEn: 'Day following the Mid-Autumn Festival', date: '2025-10-07', type: 'GENERAL_PUBLIC' as const },
  { name: '中華人民共和國成立日', nameEn: 'National Day of the People\'s Republic of China', date: '2025-10-01', type: 'MANDATORY' as const },
  { name: '重陽節', nameEn: 'Chung Yeung Festival', date: '2025-10-29', type: 'GENERAL_PUBLIC' as const },
  { name: '追思節', nameEn: 'All Souls\' Day', date: '2025-11-02', type: 'GENERAL_PUBLIC' as const },
  { name: '聖母無原罪瞻禮', nameEn: 'Feast of the Immaculate Conception', date: '2025-12-08', type: 'GENERAL_PUBLIC' as const },
  { name: '冬至', nameEn: 'Winter Solstice', date: '2025-12-21', type: 'GENERAL_PUBLIC' as const },
  { name: '聖誕節前日', nameEn: 'Christmas Eve', date: '2025-12-24', type: 'CIVIL_SERVANT_EXEMPT' as const },
  { name: '聖誕節', nameEn: 'Christmas Day', date: '2025-12-25', type: 'MANDATORY' as const },
  { name: '除夕', nameEn: 'New Year\'s Eve', date: '2025-12-31', type: 'CIVIL_SERVANT_EXEMPT' as const }
];

async function initializeMacauHolidays() {
  try {
    console.log('開始初始化澳門假期數據...');

    // 合併所有假期數據
    const allHolidays = [...holidays2024, ...holidays2025];

    console.log(`準備插入 ${allHolidays.length} 筆假期記錄`);

    // 批量插入假期數據
    for (const holiday of allHolidays) {
      const year = new Date(holiday.date).getFullYear();
      
      // 檢查是否已存在相同日期的假期
      const existingHoliday = await prisma.macauHoliday.findFirst({
        where: {
          date: new Date(holiday.date)
        }
      });

      if (!existingHoliday) {
        await prisma.macauHoliday.create({
          data: {
            ...holiday,
            year,
            date: new Date(holiday.date),
            isRecurring: false
          }
        });
        console.log(`✅ 已創建假期: ${holiday.name} (${holiday.date})`);
      } else {
        console.log(`⚠️  假期已存在，跳過: ${holiday.name} (${holiday.date})`);
      }
    }

    // 統計插入結果
    const stats = await prisma.macauHoliday.groupBy({
      by: ['type'],
      _count: {
        type: true
      }
    });

    console.log('\n📊 假期類型統計：');
    stats.forEach(stat => {
      const typeNames = {
        'GENERAL_PUBLIC': '一般公眾假期',
        'MANDATORY': '強制性假日',
        'CIVIL_SERVANT_EXEMPT': '公務員准豁免上班日',
        'CIVIL_SERVANT_MAKEUP': '公務員補假日'
      };
      console.log(`${typeNames[stat.type as keyof typeof typeNames]}: ${stat._count.type} 天`);
    });

    const totalCount = await prisma.macauHoliday.count();
    console.log(`\n✅ 澳門假期數據初始化完成！總共 ${totalCount} 筆記錄`);

  } catch (error) {
    console.error('❌ 初始化失敗：', error);
  } finally {
    await prisma.$disconnect();
  }
}

// 執行初始化
initializeMacauHolidays(); 