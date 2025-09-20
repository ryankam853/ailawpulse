import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function listUsers() {
  try {
    console.log('正在查詢現有用戶...\n');
    
    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        name: true,
        email: true,
        role: true,
        isLawyer: true,
        lawyerId: true,
        createdAt: true
      },
      orderBy: {
        createdAt: 'asc'
      }
    });

    if (users.length === 0) {
      console.log('❌ 沒有找到任何用戶');
      return;
    }

    console.log(`✅ 找到 ${users.length} 個用戶:\n`);
    
    users.forEach((user, index) => {
      console.log(`${index + 1}. 用戶名: ${user.username}`);
      console.log(`   姓名: ${user.name}`);
      console.log(`   郵箱: ${user.email || '未設置'}`);
      console.log(`   角色: ${user.role}${user.isLawyer ? ' (律師)' : ''}`);
      console.log(`   律師ID: ${user.lawyerId || '未設置'}`);
      console.log(`   創建時間: ${user.createdAt.toLocaleString('zh-TW')}`);
      console.log('');
    });

    // 檢查特定用戶
    const adminUser = users.find(u => u.username === 'admin');
    const kamkamengUser = users.find(u => u.username === 'kamkameng');

    console.log('=== 目標用戶檢查 ===');
    console.log(`admin 用戶: ${adminUser ? '✅ 存在' : '❌ 不存在'}`);
    console.log(`kamkameng 用戶: ${kamkamengUser ? '✅ 存在' : '❌ 不存在'}`);
    
    if (adminUser) {
      console.log(`admin 詳情: ${adminUser.name} (${adminUser.role})`);
    }
    
    if (kamkamengUser) {
      console.log(`kamkameng 詳情: ${kamkamengUser.name} (${kamkamengUser.role}${kamkamengUser.isLawyer ? ' - 律師' : ''})`);
    }

  } catch (error) {
    console.error('❌ 查詢用戶失敗:', error);
  } finally {
    await prisma.$disconnect();
  }
}

listUsers();
