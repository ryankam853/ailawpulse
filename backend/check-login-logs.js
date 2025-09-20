// 檢查最近的登錄記錄
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkRecentLogins() {
  try {
    console.log('\n📋 檢查最近的登錄記錄...\n');

    // 查找最近的登錄活動
    const recentLogins = await prisma.userActivityLog.findMany({
      where: {
        action: 'LOGIN',
        module: 'AUTH'
      },
      include: {
        user: {
          select: {
            username: true,
            name: true,
            role: true,
            isLawyer: true,
            email: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 5
    });

    if (recentLogins.length === 0) {
      console.log('❌ 沒有找到登錄記錄');
      return;
    }

    console.log(`✅ 找到 ${recentLogins.length} 條最近的登錄記錄：\n`);

    recentLogins.forEach((log, index) => {
      const user = log.user;
      const roleIcon = user.role === 'ADMIN' ? '👑' : user.isLawyer ? '⚖️' : '👤';
      const roleName = user.role === 'ADMIN' ? '管理員' : user.isLawyer ? '律師' : '員工';
      const statusIcon = log.status === 'SUCCESS' ? '✅' : '❌';
      
      console.log(`${index + 1}. ${statusIcon} ${roleIcon} ${user.username} (${user.name})`);
      console.log(`   角色: ${roleName}`);
      console.log(`   時間: ${log.createdAt.toLocaleString('zh-TW')}`);
      console.log(`   狀態: ${log.status}`);
      console.log(`   描述: ${log.description}`);
      
      if (log.ipAddress) {
        console.log(`   IP: ${log.ipAddress}`);
      }
      
      if (log.userAgent) {
        console.log(`   瀏覽器: ${log.userAgent.substring(0, 50)}...`);
      }
      
      console.log('');
    });

    // 統計登錄次數
    const loginStats = await prisma.userActivityLog.groupBy({
      by: ['userId'],
      where: {
        action: 'LOGIN',
        status: 'SUCCESS'
      },
      _count: {
        userId: true
      },
      orderBy: {
        _count: {
          userId: 'desc'
        }
      }
    });

    if (loginStats.length > 0) {
      console.log('📊 登錄統計：');
      
      for (const stat of loginStats) {
        const user = await prisma.user.findUnique({
          where: { id: stat.userId },
          select: { username: true, name: true, role: true, isLawyer: true }
        });
        
        if (user) {
          const roleIcon = user.role === 'ADMIN' ? '👑' : user.isLawyer ? '⚖️' : '👤';
          console.log(`   ${roleIcon} ${user.username} (${user.name}): ${stat._count.userId} 次`);
        }
      }
    }

  } catch (error) {
    console.error('❌ 查詢登錄記錄失敗:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkRecentLogins();
