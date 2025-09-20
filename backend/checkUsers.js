const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkUsers() {
  try {
    console.log('🔍 正在檢查數據庫連接...');
    
    // 測試連接
    await prisma.$connect();
    console.log('✅ 數據庫連接成功');
    
    console.log('🔍 正在查詢用戶...');
    const users = await prisma.user.findMany({
      select: {
        username: true,
        name: true,
        role: true,
        isLawyer: true,
        email: true
      }
    });

    console.log(`📋 找到 ${users.length} 個用戶:`);
    if (users.length > 0) {
      console.table(users);
    } else {
      console.log('❌ 沒有找到任何用戶');
    }

  } catch (error) {
    console.error('❌ 檢查用戶失敗:', error.message);
    console.error('錯誤詳情:', error);
  } finally {
    await prisma.$disconnect();
    console.log('🔌 數據庫連接已關閉');
  }
}

checkUsers();
