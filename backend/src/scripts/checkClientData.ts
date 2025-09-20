import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkClientData() {
  try {
    console.log('🔍 檢查客戶數據...\n');

    // 1. 檢查總客戶數量
    const totalClients = await prisma.client.count();
    console.log(`📊 總客戶數量: ${totalClients}`);

    if (totalClients === 0) {
      console.log('❌ 數據庫中沒有客戶數據！');
      return;
    }

    // 2. 檢查客戶的創建日期分布
    const clients = await prisma.client.findMany({
      select: {
        id: true,
        name: true,
        source: true,
        createdAt: true,
        memberNumber: true
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 10
    });

    console.log('\n📅 最近10個客戶的創建日期:');
    clients.forEach((client, index) => {
      console.log(`${index + 1}. ${client.name} (${client.source}) - ${client.createdAt.toISOString()}`);
    });

    // 3. 檢查客戶來源分布
    const sourceStats = await prisma.client.groupBy({
      by: ['source'],
      _count: {
        id: true
      }
    });

    console.log('\n🏷️ 客戶來源分布:');
    sourceStats.forEach(item => {
      console.log(`- ${item.source}: ${item._count.id} 個客戶`);
    });

    // 4. 檢查最近12個月的客戶創建情況
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 12);
    startDate.setDate(1);
    startDate.setHours(0, 0, 0, 0);

    const recentClients = await prisma.client.count({
      where: {
        createdAt: {
          gte: startDate
        }
      }
    });

    console.log(`\n📈 最近12個月新增客戶數量: ${recentClients}`);

    // 5. 模擬客戶增長統計邏輯
    console.log('\n🧮 模擬客戶增長統計邏輯:');
    
    const monthlyStats: { [key: string]: number } = {};
    const currentDate = new Date(startDate);
    
    // 初始化每個月的統計
    for (let i = 0; i < 12; i++) {
      const monthKey = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;
      monthlyStats[monthKey] = 0;
      currentDate.setMonth(currentDate.getMonth() + 1);
    }

    // 統計每個月的新增客戶數量
    const allClients = await prisma.client.findMany({
      where: {
        createdAt: {
          gte: startDate
        }
      },
      select: {
        createdAt: true
      }
    });

    allClients.forEach(client => {
      const monthKey = `${client.createdAt.getFullYear()}-${String(client.createdAt.getMonth() + 1).padStart(2, '0')}`;
      if (monthlyStats[monthKey] !== undefined) {
        monthlyStats[monthKey]++;
      }
    });

    console.log('📊 月度統計結果:');
    Object.entries(monthlyStats).forEach(([month, count]) => {
      const [year, monthNum] = month.split('-');
      console.log(`- ${year}年${monthNum}月: ${count} 個客戶`);
    });

  } catch (error) {
    console.error('❌ 檢查客戶數據時發生錯誤:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// 執行檢查
checkClientData();
