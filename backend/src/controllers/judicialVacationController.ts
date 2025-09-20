import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';



// 司法假期預設模板數據（2024-2025年）
const JUDICIAL_VACATION_TEMPLATES = [
  // 2024年
  {
    name: '聖誕新年司法假期',
    nameEn: 'Christmas and New Year Judicial Vacation',
    startDate: '2024-12-22',
    endDate: '2025-01-03',
    type: 'CHRISTMAS_NEW_YEAR',
    description: '聖誕新年時段司法假期：12月22日至1月3日',
    year: 2024
  },
  {
    name: '農曆新年司法假期',
    nameEn: 'Lunar New Year Judicial Vacation',
    startDate: '2024-02-09', // 除夕
    endDate: '2024-02-15',   // 年初六
    type: 'LUNAR_NEW_YEAR',
    description: '農曆新年時段司法假期：除夕至年初六',
    year: 2024
  },
  {
    name: '復活節司法假期',
    nameEn: 'Easter Judicial Vacation',
    startDate: '2024-03-24', // 復活節前的星期日
    endDate: '2024-04-01',   // 復活節後的星期一
    type: 'EASTER',
    description: '復活節時段司法假期：復活節前的星期日至復活節後的星期一',
    year: 2024
  },
  {
    name: '夏季司法假期',
    nameEn: 'Summer Judicial Vacation',
    startDate: '2024-08-01',
    endDate: '2024-08-31',
    type: 'SUMMER',
    description: '夏季時段司法假期：8月1日至8月31日',
    year: 2024
  },

  // 2025年
  {
    name: '聖誕新年司法假期',
    nameEn: 'Christmas and New Year Judicial Vacation',
    startDate: '2025-12-22',
    endDate: '2026-01-03',
    type: 'CHRISTMAS_NEW_YEAR',
    description: '聖誕新年時段司法假期：12月22日至1月3日',
    year: 2025
  },
  {
    name: '農曆新年司法假期',
    nameEn: 'Lunar New Year Judicial Vacation',
    startDate: '2025-01-28', // 除夕
    endDate: '2025-02-03',   // 年初六
    type: 'LUNAR_NEW_YEAR',
    description: '農曆新年時段司法假期：除夕至年初六',
    year: 2025
  },
  {
    name: '復活節司法假期',
    nameEn: 'Easter Judicial Vacation',
    startDate: '2025-04-13', // 復活節前的星期日
    endDate: '2025-04-21',   // 復活節後的星期一
    type: 'EASTER',
    description: '復活節時段司法假期：復活節前的星期日至復活節後的星期一',
    year: 2025
  },
  {
    name: '夏季司法假期',
    nameEn: 'Summer Judicial Vacation',
    startDate: '2025-08-01',
    endDate: '2025-08-31',
    type: 'SUMMER',
    description: '夏季時段司法假期：8月1日至8月31日',
    year: 2025
  }
];

// 初始化司法假期數據
export const initializeJudicialVacations = async (req: Request, res: Response) => {
  try {
    // 檢查是否已經初始化
    const existingVacations = await prisma.judicialVacation.count();
    if (existingVacations > 0) {
      return res.json({ 
        message: '司法假期數據已存在',
        count: existingVacations 
      });
    }

    // 批量插入司法假期數據
    const vacations = JUDICIAL_VACATION_TEMPLATES.map(vacation => ({
      name: vacation.name,
      nameEn: vacation.nameEn,
      startDate: new Date(vacation.startDate),
      endDate: new Date(vacation.endDate),
      type: vacation.type as any,
      description: vacation.description,
      year: vacation.year,
      isActive: true
    }));

    const result = await prisma.judicialVacation.createMany({
      data: vacations,
      skipDuplicates: true
    });

    res.json({
      message: '司法假期數據初始化成功',
      created: result.count
    });
  } catch (error) {
    console.error('初始化司法假期數據失敗:', error);
    res.status(500).json({ message: '初始化司法假期數據失敗' });
  }
};

// 獲取司法假期列表
export const getJudicialVacations = async (req: Request, res: Response) => {
  try {
    const { year, type, isActive } = req.query;

    const where: any = {};

    // 按年份篩選
    if (year) {
      where.year = parseInt(year as string);
    }

    // 按類型篩選
    if (type) {
      where.type = type as string;
    }

    // 按啟用狀態篩選
    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    }

    const vacations = await prisma.judicialVacation.findMany({
      where,
      orderBy: [
        { year: 'asc' },
        { startDate: 'asc' }
      ]
    });

    res.json(vacations);
  } catch (error) {
    console.error('獲取司法假期列表失敗:', error);
    res.status(500).json({ message: '獲取司法假期列表失敗' });
  }
};

// 新增司法假期
export const createJudicialVacation = async (req: Request, res: Response) => {
  try {
    const { name, nameEn, startDate, endDate, type, description, year, isActive } = req.body;

    // 驗證必填欄位
    if (!name || !startDate || !endDate || !type) {
      return res.status(400).json({ message: '名稱、開始日期、結束日期和類型為必填欄位' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const vacationYear = year || start.getFullYear();

    // 驗證日期範圍
    if (start >= end) {
      return res.status(400).json({ message: '開始日期必須早於結束日期' });
    }

    // 檢查是否有重疊的司法假期
    const overlappingVacation = await prisma.judicialVacation.findFirst({
      where: {
        year: vacationYear,
        isActive: true,
        OR: [
          {
            AND: [
              { startDate: { lte: start } },
              { endDate: { gte: start } }
            ]
          },
          {
            AND: [
              { startDate: { lte: end } },
              { endDate: { gte: end } }
            ]
          },
          {
            AND: [
              { startDate: { gte: start } },
              { endDate: { lte: end } }
            ]
          }
        ]
      }
    });

    if (overlappingVacation) {
      return res.status(400).json({ 
        message: `該時段與現有司法假期「${overlappingVacation.name}」重疊` 
      });
    }

    const vacation = await prisma.judicialVacation.create({
      data: {
        name,
        nameEn,
        startDate: start,
        endDate: end,
        type,
        description,
        year: vacationYear,
        isActive: isActive !== undefined ? isActive : true
      }
    });

    res.json({
      message: '司法假期創建成功',
      vacation
    });
  } catch (error) {
    console.error('創建司法假期失敗:', error);
    res.status(500).json({ message: '創建司法假期失敗' });
  }
};

// 更新司法假期
export const updateJudicialVacation = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, nameEn, startDate, endDate, type, description, isActive } = req.body;

    // 檢查司法假期是否存在
    const existingVacation = await prisma.judicialVacation.findUnique({
      where: { id }
    });

    if (!existingVacation) {
      return res.status(404).json({ message: '司法假期記錄不存在' });
    }

    const updateData: any = {};
    
    if (name !== undefined) updateData.name = name;
    if (nameEn !== undefined) updateData.nameEn = nameEn;
    if (type !== undefined) updateData.type = type;
    if (description !== undefined) updateData.description = description;
    if (isActive !== undefined) updateData.isActive = isActive;
    
    if (startDate !== undefined || endDate !== undefined) {
      const start = startDate ? new Date(startDate) : existingVacation.startDate;
      const end = endDate ? new Date(endDate) : existingVacation.endDate;

      // 驗證日期範圍
      if (start >= end) {
        return res.status(400).json({ message: '開始日期必須早於結束日期' });
      }

      updateData.startDate = start;
      updateData.endDate = end;
      updateData.year = start.getFullYear();

      // 檢查更新後是否與其他司法假期重疊
      const overlappingVacation = await prisma.judicialVacation.findFirst({
        where: {
          id: { not: id },
          year: start.getFullYear(),
          isActive: true,
          OR: [
            {
              AND: [
                { startDate: { lte: start } },
                { endDate: { gte: start } }
              ]
            },
            {
              AND: [
                { startDate: { lte: end } },
                { endDate: { gte: end } }
              ]
            },
            {
              AND: [
                { startDate: { gte: start } },
                { endDate: { lte: end } }
              ]
            }
          ]
        }
      });

      if (overlappingVacation) {
        return res.status(400).json({ 
          message: `該時段與現有司法假期「${overlappingVacation.name}」重疊` 
        });
      }
    }

    const vacation = await prisma.judicialVacation.update({
      where: { id },
      data: updateData
    });

    res.json({
      message: '司法假期更新成功',
      vacation
    });
  } catch (error) {
    console.error('更新司法假期失敗:', error);
    res.status(500).json({ message: '更新司法假期失敗' });
  }
};

// 刪除司法假期
export const deleteJudicialVacation = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // 檢查司法假期是否存在
    const existingVacation = await prisma.judicialVacation.findUnique({
      where: { id }
    });

    if (!existingVacation) {
      return res.status(404).json({ message: '司法假期記錄不存在' });
    }

    await prisma.judicialVacation.delete({
      where: { id }
    });

    res.json({
      message: '司法假期刪除成功'
    });
  } catch (error) {
    console.error('刪除司法假期失敗:', error);
    res.status(500).json({ message: '刪除司法假期失敗' });
  }
};

// 獲取司法假期統計
export const getJudicialVacationStats = async (req: Request, res: Response) => {
  try {
    const currentYear = new Date().getFullYear();

    const [
      totalVacations,
      currentYearVacations,
      activeVacations,
      typeStats
    ] = await Promise.all([
      prisma.judicialVacation.count(),
      prisma.judicialVacation.count({
        where: { year: currentYear }
      }),
      prisma.judicialVacation.count({
        where: { isActive: true }
      }),
      prisma.judicialVacation.groupBy({
        by: ['type'],
        _count: { type: true },
        where: { isActive: true }
      })
    ]);

    res.json({
      totalVacations,
      currentYearVacations,
      activeVacations,
      typeStats
    });
  } catch (error) {
    console.error('獲取司法假期統計失敗:', error);
    res.status(500).json({ message: '獲取司法假期統計失敗' });
  }
};

// 檢查指定日期是否在司法假期內
export const checkJudicialVacation = async (req: Request, res: Response) => {
  try {
    const { date } = req.params;
    const checkDate = new Date(date);

    const vacation = await prisma.judicialVacation.findFirst({
      where: {
        isActive: true,
        startDate: { lte: checkDate },
        endDate: { gte: checkDate }
      }
    });

    res.json({
      isJudicialVacation: !!vacation,
      vacation: vacation || null
    });
  } catch (error) {
    console.error('檢查司法假期失敗:', error);
    res.status(500).json({ message: '檢查司法假期失敗' });
  }
};

// 獲取可用年份列表
export const getAvailableVacationYears = async (req: Request, res: Response) => {
  try {
    const years = await prisma.judicialVacation.groupBy({
      by: ['year'],
      _count: { year: true },
      orderBy: { year: 'desc' }
    });

    res.json(years.map(item => ({
      year: item.year,
      count: item._count.year
    })));
  } catch (error) {
    console.error('獲取年份列表失敗:', error);
    res.status(500).json({ message: '獲取年份列表失敗' });
  }
};

// 從指定年份複製司法假期
export const copyJudicialVacationsFromYear = async (req: Request, res: Response) => {
  try {
    const { sourceYear, targetYear } = req.body;

    if (!sourceYear || !targetYear) {
      return res.status(400).json({ message: '來源年份和目標年份為必填欄位' });
    }

    // 檢查目標年份是否已有司法假期
    const existingVacations = await prisma.judicialVacation.count({
      where: { year: parseInt(targetYear) }
    });

    if (existingVacations > 0) {
      return res.status(400).json({ 
        message: `${targetYear} 年已有司法假期記錄，請先清空後再複製` 
      });
    }

    // 獲取來源年份的司法假期
    const sourceVacations = await prisma.judicialVacation.findMany({
      where: { year: parseInt(sourceYear) },
      orderBy: { startDate: 'asc' }
    });

    if (sourceVacations.length === 0) {
      return res.status(404).json({ message: `${sourceYear} 年沒有司法假期記錄` });
    }

    // 複製司法假期到目標年份
    const newVacations = sourceVacations.map(vacation => {
      const sourceStart = new Date(vacation.startDate);
      const sourceEnd = new Date(vacation.endDate);
      
      // 保持月日不變，僅改變年份
      const targetStart = new Date(parseInt(targetYear), sourceStart.getMonth(), sourceStart.getDate());
      const targetEnd = new Date(parseInt(targetYear), sourceEnd.getMonth(), sourceEnd.getDate());
      
      // 處理跨年情況（如聖誕新年司法假期）
      if (sourceEnd.getFullYear() > sourceStart.getFullYear()) {
        targetEnd.setFullYear(parseInt(targetYear) + 1);
      }
      
      return {
        name: vacation.name,
        nameEn: vacation.nameEn,
        startDate: targetStart,
        endDate: targetEnd,
        type: vacation.type,
        description: vacation.description,
        year: parseInt(targetYear),
        isActive: vacation.isActive
      };
    });

    const result = await prisma.judicialVacation.createMany({
      data: newVacations,
      skipDuplicates: true
    });

    res.json({
      message: `成功將 ${sourceYear} 年的司法假期複製到 ${targetYear} 年`,
      created: result.count,
      sourceCount: sourceVacations.length
    });
  } catch (error) {
    console.error('複製司法假期失敗:', error);
    res.status(500).json({ message: '複製司法假期失敗' });
  }
};

// 清空指定年份的司法假期
export const clearYearJudicialVacations = async (req: Request, res: Response) => {
  try {
    const { year } = req.params;

    const result = await prisma.judicialVacation.deleteMany({
      where: { year: parseInt(year) }
    });

    res.json({
      message: `已清空 ${year} 年的所有司法假期`,
      deleted: result.count
    });
  } catch (error) {
    console.error('清空年份司法假期失敗:', error);
    res.status(500).json({ message: '清空年份司法假期失敗' });
  }
}; 