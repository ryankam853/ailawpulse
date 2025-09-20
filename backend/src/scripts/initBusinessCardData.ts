// 暫時禁用名片數據初始化腳本 - 模型未包含在當前 schema 中
// 待 schema 更新後再啟用

/*
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// 預設行業分類
const defaultIndustries = [
  { name: '律師', description: '法律服務行業' },
  { name: '會計', description: '會計和審計服務' },
  { name: '銀行', description: '銀行和金融服務' },
  { name: '保險', description: '保險和風險管理' },
  { name: '地產', description: '房地產和物業管理' },
  { name: '建築', description: '建築和工程服務' },
  { name: '醫療', description: '醫療和健康服務' },
  { name: '教育', description: '教育和培訓服務' },
  { name: '科技', description: '科技和資訊服務' },
  { name: '餐飲', description: '餐飲和食品服務' },
  { name: '零售', description: '零售和商業服務' },
  { name: '製造', description: '製造和工業' },
  { name: '運輸', description: '運輸和物流' },
  { name: '媒體', description: '媒體和傳播' },
  { name: '政府', description: '政府和公共服務' },
  { name: '其他', description: '其他行業' }
];

async function initBusinessCardData() {
  try {
    console.log('開始初始化卡片簿數據...');

    // 創建預設行業
    for (const industry of defaultIndustries) {
      const existingIndustry = await prisma.industry.findUnique({
        where: { name: industry.name }
      });

      if (!existingIndustry) {
        await prisma.industry.create({
          data: industry
        });
        console.log(`創建行業: ${industry.name}`);
      } else {
        console.log(`行業已存在: ${industry.name}`);
      }
    }

    // 創建一些測試卡片數據
    const testCards = [
      {
        name: '張律師',
        company: '張律師事務所',
        position: '合夥人',
        industryId: null, // 稍後設置
        phone: '0912345678',
        email: 'zhang@lawfirm.com',
        address: '澳門特別行政區',
        website: 'www.zhanglaw.com',
        notes: '專長於民事訴訟',
        isClient: false,
        isIntermediary: false,
        tags: ['民事', '訴訟', '合夥人']
      },
      {
        name: '李會計師',
        company: '李會計師事務所',
        position: '資深會計師',
        industryId: null, // 稍後設置
        phone: '0987654321',
        email: 'li@accounting.com',
        address: '澳門特別行政區',
        website: 'www.liaccounting.com',
        notes: '專長於企業會計',
        isClient: false,
        isIntermediary: false,
        tags: ['會計', '企業', '資深']
      },
      {
        name: '王經理',
        company: '澳門銀行',
        position: '客戶經理',
        industryId: null, // 稍後設置
        phone: '0911111111',
        email: 'wang@bank.com',
        address: '澳門特別行政區',
        website: 'www.macaubank.com',
        notes: '負責企業金融業務',
        isClient: false,
        isIntermediary: false,
        tags: ['銀行', '金融', '企業']
      }
    ];

    // 獲取行業ID
    const lawyerIndustry = await prisma.industry.findUnique({ where: { name: '律師' } });
    const accountingIndustry = await prisma.industry.findUnique({ where: { name: '會計' } });
    const bankingIndustry = await prisma.industry.findUnique({ where: { name: '銀行' } });

    // 創建測試卡片
    for (let i = 0; i < testCards.length; i++) {
      const card = testCards[i];
      let industryId = null;

      if (i === 0 && lawyerIndustry) {
        industryId = lawyerIndustry.id;
      } else if (i === 1 && accountingIndustry) {
        industryId = accountingIndustry.id;
      } else if (i === 2 && bankingIndustry) {
        industryId = bankingIndustry.id;
      }

      const existingCard = await prisma.businessCard.findFirst({
        where: {
          name: card.name,
          company: card.company
        }
      });

      if (!existingCard) {
        await prisma.businessCard.create({
          data: {
            ...card,
            industryId
          }
        });
        console.log(`創建測試卡片: ${card.name} - ${card.company}`);
      } else {
        console.log(`測試卡片已存在: ${card.name} - ${card.company}`);
      }
    }

    console.log('卡片簿數據初始化完成！');
  } catch (error) {
    console.error('初始化卡片簿數據失敗:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// 執行初始化
initBusinessCardData();
*/

export default {}; 