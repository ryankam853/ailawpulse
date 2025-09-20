import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function fixUserRoles() {
  try {
    console.log('開始修復用戶角色數據...');
    
    // 查找所有用戶記錄（使用原始查詢以避免 Prisma 類型檢查）
    const users = await prisma.$queryRaw<Array<{
      id: string;
      username: string;
      role: string;
      isLawyer: boolean;
    }>>`SELECT id, username, role, "isLawyer" FROM "User"`;
    
    console.log(`找到 ${users.length} 個用戶記錄`);
    
    // 檢查是否有 LAWYER 角色的用戶
    const lawyerUsers = users.filter(user => user.role === 'LAWYER');
    console.log(`找到 ${lawyerUsers.length} 個 LAWYER 角色的用戶`);
    
    if (lawyerUsers.length > 0) {
      console.log('LAWYER 角色的用戶列表：');
      lawyerUsers.forEach(user => {
        console.log(`- ${user.username} (ID: ${user.id}), isLawyer: ${user.isLawyer}`);
      });
      
      // 將 LAWYER 角色的用戶更新為 STAFF，並確保 isLawyer 為 true
      for (const user of lawyerUsers) {
        await prisma.$executeRaw`
          UPDATE "User" 
          SET role = 'STAFF', "isLawyer" = true 
          WHERE id = ${user.id}
        `;
        console.log(`✅ 已將用戶 ${user.username} 的角色從 LAWYER 更新為 STAFF，並設置 isLawyer = true`);
      }
      
      console.log(`\n✅ 成功修復 ${lawyerUsers.length} 個用戶的角色數據`);
    } else {
      console.log('✅ 沒有發現需要修復的用戶角色');
    }
    
    // 顯示修復後的所有用戶統計
    const roleStats = await prisma.$queryRaw<Array<{
      role: string;
      count: number;
      lawyers: number;
    }>>`
      SELECT 
        role, 
        COUNT(*) as count,
        COUNT(CASE WHEN "isLawyer" = true THEN 1 END) as lawyers
      FROM "User" 
      GROUP BY role
    `;
    
    console.log('\n📊 修復後的用戶角色統計：');
    roleStats.forEach(stat => {
      console.log(`- ${stat.role}: ${stat.count} 人 (其中律師: ${stat.lawyers} 人)`);
    });
    
  } catch (error) {
    console.error('❌ 修復過程中發生錯誤:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// 執行修復
fixUserRoles(); 