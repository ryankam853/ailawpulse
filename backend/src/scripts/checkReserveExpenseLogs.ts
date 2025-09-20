import { PrismaClient, LogAction, LogModule, LogStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function checkReserveExpenseLogs() {
  try {
    console.log('🔍 檢查備用金支出相關的日誌記錄...\\n');
    
    // 1. 檢查備用金模組的日誌記錄
    console.log('🏦 備用金模組日誌記錄:');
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
    
    console.log(`  找到 ${reserveLogs.length} 條備用金模組日誌`);
    reserveLogs.forEach((log, index) => {
      console.log(`  ${index + 1}. ${log.action} - ${log.description}`);
      console.log(`     用戶: ${log.user?.name || '未知'} (${log.user?.username || '未知'}), 時間: ${log.createdAt.toLocaleString()}`);
      if (log.metadata) {
        console.log(`     元數據: ${JSON.stringify(log.metadata)}`);
      }
    });
    
    // 2. 檢查財務模組中備用金相關的記錄
    console.log('\\n💰 財務模組中備用金相關記錄:');
    const financialLogs = await prisma.userActivityLog.findMany({
      where: {
        module: LogModule.FINANCIAL,
        description: {
          contains: '備用金'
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
    
    console.log(`  找到 ${financialLogs.length} 條財務模組中備用金相關日誌`);
    financialLogs.forEach((log, index) => {
      console.log(`  ${index + 1}. ${log.action} - ${log.description}`);
      console.log(`     用戶: ${log.user?.name || '未知'} (${log.user?.username || '未知'}), 時間: ${log.createdAt.toLocaleString()}`);
    });
    
    // 3. 檢查實際的備用金支出記錄（從財務記錄表）
    console.log('\\n📊 實際備用金支出記錄（從財務記錄表）:');
    const reserveExpenses = await prisma.financialRecord.findMany({
      where: {
        isFromReserve: true
      },
      include: {
        case: {
          select: {
            name: true,
            fileNumber: true
          }
        },
        client: {
          select: {
            name: true
          }
        },
        reserve: {
          select: {
            description: true
          }
        },
        createdBy: {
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
    
    console.log(`  找到 ${reserveExpenses.length} 條備用金支出記錄`);
    reserveExpenses.forEach((expense, index) => {
      console.log(`  ${index + 1}. ${expense.type} - ${expense.description}`);
      console.log(`     金額: $${expense.amount.toLocaleString()}, 案件: ${expense.case?.name || 'N/A'}`);
      console.log(`     用戶: ${expense.createdBy?.name || 'N/A'} (${expense.createdBy?.username || 'N/A'}), 時間: ${expense.createdAt.toLocaleString()}`);
    });
    
    // 4. 檢查備用金異動記錄
    console.log('\\n🔄 備用金異動記錄:');
    const reserveTransactions = await prisma.reserveTransaction.findMany({
      where: {
        type: 'EXPENSE'
      },
      include: {
        reserve: {
          include: {
            case: {
              select: {
                name: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    
    console.log(`  找到 ${reserveTransactions.length} 條備用金支出異動記錄`);
    reserveTransactions.forEach((transaction, index) => {
      console.log(`  ${index + 1}. ${transaction.type} - ${transaction.description}`);
      console.log(`     金額: $${transaction.amount.toLocaleString()}, 案件: ${transaction.reserve.case?.name || 'N/A'}`);
      console.log(`     餘額變化: $${transaction.balanceBefore.toLocaleString()} → $${transaction.balanceAfter.toLocaleString()}`);
      console.log(`     時間: ${transaction.createdAt.toLocaleString()}`);
    });
    
    // 5. 分析問題
    console.log('\\n🔍 問題分析:');
    console.log(`  備用金模組日誌: ${reserveLogs.length} 條`);
    console.log(`  財務模組備用金相關日誌: ${financialLogs.length} 條`);
    console.log(`  實際備用金支出記錄: ${reserveExpenses.length} 條`);
    console.log(`  備用金支出異動記錄: ${reserveTransactions.length} 條`);
    
    if (reserveExpenses.length > 0 && financialLogs.length === 0) {
      console.log('\\n❌ 問題發現: 有備用金支出記錄，但沒有對應的財務模組日誌記錄！');
      console.log('   原因: 備用金支出操作只記錄在財務記錄表中，沒有觸發日誌中間件');
    } else if (reserveExpenses.length === 0) {
      console.log('\\nℹ️ 目前沒有備用金支出記錄，這是正常的');
    } else {
      console.log('\\n✅ 備用金支出記錄和日誌記錄一致');
    }
    
    console.log('\\n✅ 備用金支出日誌檢查完成');
    
  } catch (error) {
    console.error('❌ 檢查備用金支出日誌時發生錯誤:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkReserveExpenseLogs(); 