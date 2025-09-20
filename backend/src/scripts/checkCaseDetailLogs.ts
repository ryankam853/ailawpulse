import { PrismaClient, LogAction, LogModule, LogStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function checkCaseDetailLogs() {
  try {
    console.log('🔍 檢查案件詳情頁面內各項操作的日誌記錄情況...\\n');
    
    // 1. 檢查工作紀錄相關日誌
    console.log('📋 工作紀錄相關日誌:');
    const workLogLogs = await prisma.userActivityLog.findMany({
      where: {
        module: LogModule.CASE,
        description: {
          contains: '工作紀錄'
        }
      },
      include: {
        user: {
          select: {
            name: true,
            username: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    
    console.log(`  找到 ${workLogLogs.length} 條工作紀錄相關日誌`);
    workLogLogs.forEach((log, index) => {
      console.log(`  ${index + 1}. ${log.action} - ${log.description}`);
      console.log(`     用戶: ${log.user?.name || '未知'} (${log.user?.username || '未知'}), 時間: ${log.createdAt.toLocaleString()}`);
    });
    
    // 2. 檢查文件管理相關日誌
    console.log('\\n📁 文件管理相關日誌:');
    const documentLogs = await prisma.userActivityLog.findMany({
      where: {
        module: LogModule.DOCUMENT
      },
      include: {
        user: {
          select: {
            name: true,
            username: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    
    console.log(`  找到 ${documentLogs.length} 條文件管理相關日誌`);
    documentLogs.forEach((log, index) => {
      console.log(`  ${index + 1}. ${log.action} - ${log.description}`);
      console.log(`     用戶: ${log.user?.name || '未知'} (${log.user?.username || '未知'}), 時間: ${log.createdAt.toLocaleString()}`);
    });
    
    // 3. 檢查財務管理相關日誌
    console.log('\\n💰 財務管理相關日誌:');
    const financialLogs = await prisma.userActivityLog.findMany({
      where: {
        module: LogModule.FINANCIAL
      },
      include: {
        user: {
          select: {
            name: true,
            username: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    
    console.log(`  找到 ${financialLogs.length} 條財務管理相關日誌`);
    financialLogs.forEach((log, index) => {
      console.log(`  ${index + 1}. ${log.action} - ${log.description}`);
      console.log(`     用戶: ${log.user?.name || '未知'} (${log.user?.username || '未知'}), 時間: ${log.createdAt.toLocaleString()}`);
    });
    
    // 4. 檢查任務管理相關日誌
    console.log('\\n📝 任務管理相關日誌:');
    const taskLogs = await prisma.userActivityLog.findMany({
      where: {
        module: LogModule.TASK
      },
      include: {
        user: {
          select: {
            name: true,
            username: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    
    console.log(`  找到 ${taskLogs.length} 條任務管理相關日誌`);
    taskLogs.forEach((log, index) => {
      console.log(`  ${index + 1}. ${log.action} - ${log.description}`);
      console.log(`     用戶: ${log.user?.name || '未知'} (${log.user?.username || '未知'}), 時間: ${log.createdAt.toLocaleString()}`);
    });
    
    // 5. 檢查備用金相關日誌
    console.log('\\n🏦 備用金相關日誌:');
    const reserveLogs = await prisma.userActivityLog.findMany({
      where: {
        module: LogModule.RESERVE
      },
      include: {
        user: {
          select: {
            name: true,
            username: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    
    console.log(`  找到 ${reserveLogs.length} 條備用金相關日誌`);
    reserveLogs.forEach((log, index) => {
      console.log(`  ${index + 1}. ${log.action} - ${log.description}`);
      console.log(`     用戶: ${log.user?.name || '未知'} (${log.user?.username || '未知'}), 時間: ${log.createdAt.toLocaleString()}`);
      if (log.metadata) {
        console.log(`     元數據: ${JSON.stringify(log.metadata)}`);
      }
    });
    
    // 6. 檢查案件詳情頁面特有的操作
    console.log('\\n📊 案件詳情頁面特有操作:');
    const caseDetailLogs = await prisma.userActivityLog.findMany({
      where: {
        OR: [
          {
            description: {
              contains: 'PDF'
            }
          },
          {
            description: {
              contains: '導出'
            }
          },
          {
            description: {
              contains: '流程圖'
            }
          }
        ]
      },
      include: {
        user: {
          select: {
            name: true,
            username: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    
    console.log(`  找到 ${caseDetailLogs.length} 條案件詳情頁面特有操作日誌`);
    caseDetailLogs.forEach((log, index) => {
      console.log(`  ${index + 1}. [${log.module}] ${log.action} - ${log.description}`);
      console.log(`     用戶: ${log.user?.name || '未知'} (${log.user?.username || '未知'}), 時間: ${log.createdAt.toLocaleString()}`);
    });
    
    // 7. 總結統計
    console.log('\\n📈 案件詳情頁面操作日誌總結:');
    const totalCaseDetailLogs = workLogLogs.length + documentLogs.length + financialLogs.length + taskLogs.length + reserveLogs.length + caseDetailLogs.length;
    console.log(`  總操作記錄: ${totalCaseDetailLogs} 條`);
    console.log(`  工作紀錄: ${workLogLogs.length} 條`);
    console.log(`  文件管理: ${documentLogs.length} 條`);
    console.log(`  財務管理: ${financialLogs.length} 條`);
    console.log(`  任務管理: ${taskLogs.length} 條`);
    console.log(`  備用金: ${reserveLogs.length} 條`);
    console.log(`  特有操作: ${caseDetailLogs.length} 條`);
    
    console.log('\\n✅ 案件詳情頁面日誌檢查完成');
    
  } catch (error) {
    console.error('❌ 檢查案件詳情頁面日誌時發生錯誤:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkCaseDetailLogs(); 