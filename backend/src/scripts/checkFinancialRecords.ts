import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkFinancialRecords() {
  try {
    console.log('🔍 檢查資料庫中的財務記錄...\n');

    // 1. 獲取所有財務記錄
    const records = await prisma.financialRecord.findMany({
      include: {
        case: {
          select: {
            id: true,
            name: true,
            caseNumber: true,
            fileNumber: true
          }
        },
        client: {
          select: {
            id: true,
            name: true,
            memberNumber: true
          }
        },
        lawyer: {
          select: {
            id: true,
            name: true
          }
        },
        intermediary: {
          select: {
            id: true,
            name: true,
            commissionRate: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    console.log(`📊 總共找到 ${records.length} 筆財務記錄\n`);

    if (records.length === 0) {
      console.log('❌ 沒有找到任何財務記錄');
      return;
    }

    // 2. 分析記錄
    let hasAssociations = 0;
    let noAssociations = 0;

    records.forEach((record, index) => {
      console.log(`📋 記錄 ${index + 1}:`);
      console.log(`   ID: ${record.id}`);
      console.log(`   類型: ${record.type}`);
      console.log(`   金額: $${record.amount.toLocaleString()}`);
      console.log(`   描述: ${record.description}`);
      console.log(`   日期: ${record.date.toISOString().split('T')[0]}`);
      console.log(`   是否佣金: ${record.isCommission ? '是' : '否'}`);
      
      // 檢查關聯信息
      const hasCase = !!record.caseId;
      const hasClient = !!record.clientId;
      const hasLawyer = !!record.lawyerId;
      const hasIntermediary = !!record.intermediaryId;
      
      console.log(`   關聯信息:`);
      console.log(`     案件ID: ${record.caseId || '無'}`);
      console.log(`     客戶ID: ${record.clientId || '無'}`);
      console.log(`     律師ID: ${record.lawyerId || '無'}`);
      console.log(`     中介人ID: ${record.intermediaryId || '無'}`);
      
      if (record.case) {
        console.log(`     案件詳情: ${record.case.name} (${record.case.fileNumber})`);
      }
      if (record.client) {
        console.log(`     客戶詳情: ${record.client.name} (會員編號: ${record.client.memberNumber.toString().padStart(6, '0')})`);
      }
      if (record.lawyer) {
        console.log(`     律師詳情: ${record.lawyer.name}`);
      }
      if (record.intermediary) {
        console.log(`     中介人詳情: ${record.intermediary.name} (${(record.intermediary.commissionRate * 100).toFixed(1)}%)`);
      }

      if (hasCase || hasClient || hasLawyer || hasIntermediary) {
        hasAssociations++;
      } else {
        noAssociations++;
      }

      console.log(''); // 空行分隔
    });

    // 3. 統計結果
    console.log('📈 統計結果:');
    console.log(`   有關聯信息的記錄: ${hasAssociations} 筆`);
    console.log(`   無關聯信息的記錄: ${noAssociations} 筆`);
    
    if (noAssociations > 0) {
      console.log('\n⚠️  發現有記錄沒有關聯信息，這可能是問題所在！');
    } else {
      console.log('\n✅ 所有記錄都有適當的關聯信息');
    }

  } catch (error) {
    console.error('❌ 檢查失敗:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkFinancialRecords(); 