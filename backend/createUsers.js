const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const crypto = require('crypto');

const prisma = new PrismaClient();

async function createUsers() {
  try {
    console.log('🔧 開始創建用戶帳號...');

    const now = new Date();

    // 創建管理員帳號
    try {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      const adminUser = await prisma.user.create({
        data: {
          id: crypto.randomUUID(),
          username: 'admin',
          password: hashedPassword,
          name: '系統管理員',
          email: 'admin@lawfirm.com',
          role: 'ADMIN',
          isLawyer: false,
          updatedAt: now
        }
      });
      console.log('✅ 管理員帳號創建成功:', adminUser.username);
    } catch (error) {
      if (error.code === 'P2002') {
        console.log('⚠️ 管理員帳號已存在');
      } else {
        console.log('⚠️ 管理員帳號創建失敗:', error.message);
      }
    }

    // 創建律師帳號
    try {
      const hashedPassword = await bcrypt.hash('123456', 10);
      const lawyerUser = await prisma.user.create({
        data: {
          id: crypto.randomUUID(),
          username: 'kamkameng',
          password: hashedPassword,
          name: '甘嘉明律師',
          email: 'kamkameng@lawfirm.com',
          role: 'STAFF',
          isLawyer: true,
          updatedAt: now
        }
      });
      console.log('✅ 律師帳號創建成功:', lawyerUser.username);
    } catch (error) {
      if (error.code === 'P2002') {
        console.log('⚠️ 律師帳號已存在');
      } else {
        console.log('⚠️ 律師帳號創建失敗:', error.message);
      }
    }

    // 顯示所有用戶
    try {
      const allUsers = await prisma.user.findMany({
        select: {
          id: true,
          username: true,
          name: true,
          role: true,
          isLawyer: true,
          email: true,
          createdAt: true
        },
        orderBy: { createdAt: 'asc' }
      });

      console.log('\n📋 系統中的所有用戶:');
      if (allUsers.length > 0) {
        console.table(allUsers);
      } else {
        console.log('❌ 沒有找到任何用戶');
      }
    } catch (error) {
      console.log('⚠️ 無法獲取用戶列表:', error.message);
    }

    console.log('\n🎉 用戶創建完成！');
    console.log('\n📝 登入信息:');
    console.log('管理員帳號: admin / admin123');
    console.log('律師帳號: kamkameng / 123456');

  } catch (error) {
    console.error('❌ 創建用戶失敗:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// 執行腳本
createUsers();
