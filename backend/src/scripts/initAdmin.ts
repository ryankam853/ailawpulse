import { hashPassword } from '../utils/auth';
import { prisma } from '../utils/prisma';

async function initAdmin() {
  try {
    // 檢查是否已存在管理員用戶
    const adminExists = await prisma.user.findUnique({
      where: { username: 'admin' }
    });

    if (adminExists) {
      console.log('管理員用戶已存在');
      return;
    }

    // 創建管理員用戶
    const hashedPassword = await hashPassword('admin123');
    const admin = await prisma.user.create({
      data: {
        username: 'admin',
        password: hashedPassword,
        name: '系統管理員',
        email: 'admin@example.com',
        role: 'ADMIN'
      }
    });

    console.log('管理員用戶創建成功:', admin);
  } catch (error) {
    console.error('創建管理員用戶失敗:', error);
  } finally {
    await prisma.$disconnect();
  }
}

initAdmin(); 