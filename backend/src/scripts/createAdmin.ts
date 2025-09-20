import { hashPassword } from '../utils/auth';
import { prisma } from '../utils/prisma';

async function createAdminUser() {
  try {
    // 檢查是否已存在管理員帳號
    const existingAdmin = await prisma.user.findFirst({
      where: {
        role: 'ADMIN'
      }
    });

    if (existingAdmin) {
      console.log('管理員帳號已存在：', existingAdmin.username);
      return;
    }

    // 創建管理員帳號
    const hashedPassword = await hashPassword('admin123');
    const admin = await prisma.user.create({
      data: {
        username: 'admin',
        password: hashedPassword,
        name: '系統管理員',
        email: 'admin@example.com',
        role: 'ADMIN',
        isLawyer: false
      }
    });

    console.log('管理員帳號創建成功：', admin.username);
  } catch (error) {
    console.error('創建管理員帳號時發生錯誤：', error);
  } finally {
    await prisma.$disconnect();
  }
}

createAdminUser(); 