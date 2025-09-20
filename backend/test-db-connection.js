// 資料庫連接測試腳本
const { PrismaClient } = require('@prisma/client');

async function testDatabaseConnection() {
  const prisma = new PrismaClient();
  
  try {
    console.log('🔍 開始測試資料庫連接...');
    
    // 測試基本連接
    await prisma.$connect();
    console.log('✅ 資料庫連接成功');
    
    // 測試查詢
    const userCount = await prisma.user.count();
    console.log(`📊 用戶數量: ${userCount}`);
    
    const caseCount = await prisma.case.count();
    console.log(`📊 案件數量: ${caseCount}`);
    
    const clientCount = await prisma.client.count();
    console.log(`📊 客戶數量: ${clientCount}`);
    
    // 測試資料庫版本
    const result = await prisma.$queryRaw`SELECT version()`;
    console.log(`🗄️ 資料庫版本: ${result[0].version}`);
    
    console.log('🎉 資料庫連接測試完成，所有功能正常！');
    
  } catch (error) {
    console.error('❌ 資料庫連接失敗:');
    console.error('錯誤類型:', error.constructor.name);
    console.error('錯誤訊息:', error.message);
    
    if (error.code) {
      console.error('錯誤代碼:', error.code);
    }
    
    if (error.meta) {
      console.error('錯誤詳情:', error.meta);
    }
    
    console.log('\n💡 可能的解決方案:');
    console.log('1. 檢查PostgreSQL服務是否運行');
    console.log('2. 檢查資料庫連接字串是否正確');
    console.log('3. 檢查資料庫用戶權限');
    console.log('4. 檢查防火牆設置');
    
  } finally {
    await prisma.$disconnect();
  }
}

// 執行測試
testDatabaseConnection();
