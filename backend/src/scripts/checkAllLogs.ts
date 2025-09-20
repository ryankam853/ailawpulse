import { PrismaClient, LogAction, LogModule, LogStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function checkAllLogs() {
  try {
    console.log('🔍 全面檢查所有模組的日誌記錄情況...\n');
    
    // 1. 檢查總體日誌統計
    const totalLogs = await prisma.userActivityLog.count();
    console.log(`📊 總日誌數量: ${totalLogs}`);
    
    // 2. 按模組統計
    console.log('\n📋 按模組統計:');
    const moduleStats = await prisma.userActivityLog.groupBy({
      by: ['module'],
      _count: {
        module: true
      },
      orderBy: {
        _count: {
          module: 'desc'
        }
      }
    });
    
    moduleStats.forEach(stat => {
      console.log(`  ${stat.module}: ${stat._count.module} 條`);
    });
    
    // 3. 按操作類型統計
    console.log('\n🎯 按操作類型統計:');
    const actionStats = await prisma.userActivityLog.groupBy({
      by: ['action'],
      _count: {
        action: true
      },
      orderBy: {
        _count: {
          action: 'desc'
        }
      }
    });
    
    actionStats.forEach(stat => {
      console.log(`  ${stat.action}: ${stat._count.action} 條`);
    });
    
    // 4. 按狀態統計
    console.log('\n📈 按狀態統計:');
    const statusStats = await prisma.userActivityLog.groupBy({
      by: ['status'],
      _count: {
        status: true
      }
    });
    
    statusStats.forEach(stat => {
      console.log(`  ${stat.status}: ${stat._count.status} 條`);
    });
    
    // 5. 檢查中介人模組日誌
    console.log('\n👥 中介人模組日誌檢查:');
    const intermediaryLogs = await prisma.userActivityLog.findMany({
      where: {
        module: LogModule.INTERMEDIARY
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            name: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 10
    });
    
    console.log(`  找到 ${intermediaryLogs.length} 條中介人相關日誌`);
    if (intermediaryLogs.length > 0) {
      intermediaryLogs.forEach((log, index) => {
        console.log(`  ${index + 1}. ${log.action} - ${log.description}`);
        console.log(`     用戶: ${log.user?.username || '未知用戶'}, 時間: ${log.createdAt}`);
      });
    } else {
      console.log('  ⚠️  沒有找到中介人相關日誌記錄');
    }
    
    // 6. 檢查財務模組日誌
    console.log('\n💰 財務模組日誌檢查:');
    const financialLogs = await prisma.userActivityLog.findMany({
      where: {
        module: LogModule.FINANCIAL
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            name: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 10
    });
    
    console.log(`  找到 ${financialLogs.length} 條財務相關日誌`);
    if (financialLogs.length > 0) {
      financialLogs.forEach((log, index) => {
        console.log(`  ${index + 1}. ${log.action} - ${log.description}`);
        console.log(`     用戶: ${log.user?.username || '未知用戶'}, 時間: ${log.createdAt}`);
      });
    } else {
      console.log('  ⚠️  沒有找到財務相關日誌記錄');
    }
    
    // 7. 檢查備用金模組日誌
    console.log('\n🏦 備用金模組日誌檢查:');
    const reserveLogs = await prisma.userActivityLog.findMany({
      where: {
        module: LogModule.RESERVE
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            name: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 10
    });
    
    console.log(`  找到 ${reserveLogs.length} 條備用金相關日誌`);
    if (reserveLogs.length > 0) {
      reserveLogs.forEach((log, index) => {
        console.log(`  ${index + 1}. ${log.action} - ${log.description}`);
        console.log(`     用戶: ${log.user?.username || '未知用戶'}, 時間: ${log.createdAt}`);
        if (log.metadata) {
          console.log(`     元數據: ${JSON.stringify(log.metadata)}`);
        }
      });
    } else {
      console.log('  ⚠️  沒有找到備用金相關日誌記錄');
    }
    
    // 8. 檢查案件模組日誌
    console.log('\n📁 案件模組日誌檢查:');
    const caseLogs = await prisma.userActivityLog.findMany({
      where: {
        module: LogModule.CASE
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            name: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 10
    });
    
    console.log(`  找到 ${caseLogs.length} 條案件相關日誌`);
    if (caseLogs.length > 0) {
      caseLogs.forEach((log, index) => {
        console.log(`  ${index + 1}. ${log.action} - ${log.description}`);
        console.log(`     用戶: ${log.user?.username || '未知用戶'}, 時間: ${log.createdAt}`);
      });
    } else {
      console.log('  ⚠️  沒有找到案件相關日誌記錄');
    }
    
    // 9. 檢查客戶模組日誌
    console.log('\n👤 客戶模組日誌檢查:');
    const clientLogs = await prisma.userActivityLog.findMany({
      where: {
        module: LogModule.CLIENT
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            name: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 10
    });
    
    console.log(`  找到 ${clientLogs.length} 條客戶相關日誌`);
    if (clientLogs.length > 0) {
      clientLogs.forEach((log, index) => {
        console.log(`  ${index + 1}. ${log.action} - ${log.description}`);
        console.log(`     用戶: ${log.user?.username || '未知用戶'}, 時間: ${log.createdAt}`);
      });
    } else {
      console.log('  ⚠️  沒有找到客戶相關日誌記錄');
    }
    
    // 10. 檢查最近的日誌記錄
    console.log('\n🕒 最近 10 條日誌記錄:');
    const recentLogs = await prisma.userActivityLog.findMany({
      include: {
        user: {
          select: {
            id: true,
            username: true,
            name: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 10
    });
    
    recentLogs.forEach((log, index) => {
      console.log(`  ${index + 1}. [${log.module}] ${log.action} - ${log.description}`);
      console.log(`     用戶: ${log.user?.username || '未知用戶'}, 狀態: ${log.status}, 時間: ${log.createdAt}`);
    });
    
    console.log('\n✅ 全面日誌檢查完成');
    
  } catch (error) {
    console.error('❌ 檢查日誌失敗:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkAllLogs(); 