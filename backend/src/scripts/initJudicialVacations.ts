import { PrismaClient, JudicialVacationType } from '@prisma/client';

const prisma = new PrismaClient();

async function initJudicialVacations() {
  try {
    console.log('開始初始化司法假期數據...');

    // 檢查是否已經初始化
    const existingVacations = await prisma.judicialVacation.count();
    if (existingVacations > 0) {
      console.log(`司法假期數據已存在，共 ${existingVacations} 筆記錄`);
      return;
    }

    // 司法假期數據模板（2024-2025年）
    const judicialVacations = [
      // 2024年
      {
        name: '聖誕新年司法假期',
        nameEn: 'Christmas and New Year Judicial Vacation',
        startDate: new Date('2024-12-22'),
        endDate: new Date('2025-01-03'),
        type: JudicialVacationType.CHRISTMAS_NEW_YEAR,
        description: '聖誕新年時段司法假期：12月22日至1月3日',
        year: 2024,
        isActive: true
      },
      {
        name: '農曆新年司法假期',
        nameEn: 'Lunar New Year Judicial Vacation',
        startDate: new Date('2024-02-09'), // 除夕
        endDate: new Date('2024-02-15'),   // 年初六
        type: JudicialVacationType.LUNAR_NEW_YEAR,
        description: '農曆新年時段司法假期：除夕至年初六',
        year: 2024,
        isActive: true
      },
      {
        name: '復活節司法假期',
        nameEn: 'Easter Judicial Vacation',
        startDate: new Date('2024-03-24'), // 復活節前的星期日
        endDate: new Date('2024-04-01'),   // 復活節後的星期一
        type: JudicialVacationType.EASTER,
        description: '復活節時段司法假期：復活節前的星期日至復活節後的星期一',
        year: 2024,
        isActive: true
      },
      {
        name: '夏季司法假期',
        nameEn: 'Summer Judicial Vacation',
        startDate: new Date('2024-08-01'),
        endDate: new Date('2024-08-31'),
        type: JudicialVacationType.SUMMER,
        description: '夏季時段司法假期：8月1日至8月31日',
        year: 2024,
        isActive: true
      },

      // 2025年
      {
        name: '聖誕新年司法假期',
        nameEn: 'Christmas and New Year Judicial Vacation',
        startDate: new Date('2025-12-22'),
        endDate: new Date('2026-01-03'),
        type: JudicialVacationType.CHRISTMAS_NEW_YEAR,
        description: '聖誕新年時段司法假期：12月22日至1月3日',
        year: 2025,
        isActive: true
      },
      {
        name: '農曆新年司法假期',
        nameEn: 'Lunar New Year Judicial Vacation',
        startDate: new Date('2025-01-28'), // 除夕
        endDate: new Date('2025-02-03'),   // 年初六
        type: JudicialVacationType.LUNAR_NEW_YEAR,
        description: '農曆新年時段司法假期：除夕至年初六',
        year: 2025,
        isActive: true
      },
      {
        name: '復活節司法假期',
        nameEn: 'Easter Judicial Vacation',
        startDate: new Date('2025-04-13'), // 復活節前的星期日
        endDate: new Date('2025-04-21'),   // 復活節後的星期一
        type: JudicialVacationType.EASTER,
        description: '復活節時段司法假期：復活節前的星期日至復活節後的星期一',
        year: 2025,
        isActive: true
      },
      {
        name: '夏季司法假期',
        nameEn: 'Summer Judicial Vacation',
        startDate: new Date('2025-08-01'),
        endDate: new Date('2025-08-31'),
        type: JudicialVacationType.SUMMER,
        description: '夏季時段司法假期：8月1日至8月31日',
        year: 2025,
        isActive: true
      }
    ];

    // 批量插入司法假期數據
    const result = await prisma.judicialVacation.createMany({
      data: judicialVacations,
      skipDuplicates: true
    });

    console.log(`司法假期數據初始化成功！已創建 ${result.count} 筆記錄`);

    // 顯示創建的司法假期統計
    const typeStats = await prisma.judicialVacation.groupBy({
      by: ['type'],
      _count: { type: true },
      where: { isActive: true }
    });

    console.log('\n司法假期統計：');
    for (const stat of typeStats) {
      let typeName;
      switch (stat.type) {
        case 'CHRISTMAS_NEW_YEAR':
          typeName = '聖誕新年時段';
          break;
        case 'LUNAR_NEW_YEAR':
          typeName = '農曆新年時段';
          break;
        case 'EASTER':
          typeName = '復活節時段';
          break;
        case 'SUMMER':
          typeName = '夏季時段';
          break;
        default:
          typeName = stat.type;
      }
      console.log(`- ${typeName}: ${stat._count.type} 筆`);
    }

  } catch (error) {
    console.error('初始化司法假期數據失敗:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// 執行初始化
if (require.main === module) {
  initJudicialVacations()
    .then(() => {
      console.log('司法假期初始化完成');
      process.exit(0);
    })
    .catch((error) => {
      console.error('初始化過程中發生錯誤:', error);
      process.exit(1);
    });
}

export { initJudicialVacations }; 