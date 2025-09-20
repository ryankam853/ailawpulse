import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';



// 澳門 2024-2025 年假期數據
const MACAU_HOLIDAYS_2024_2025 = [
  // 2024年
  { name: '元旦', nameEn: "New Year's Day", date: '2024-01-01', type: 'PUBLIC', year: 2024 },
  { name: '春節', nameEn: 'Chinese New Year', date: '2024-02-10', type: 'TRADITIONAL', year: 2024 },
  { name: '春節', nameEn: 'Chinese New Year', date: '2024-02-11', type: 'TRADITIONAL', year: 2024 },
  { name: '春節', nameEn: 'Chinese New Year', date: '2024-02-12', type: 'TRADITIONAL', year: 2024 },
  { name: '清明節', nameEn: 'Ching Ming Festival', date: '2024-04-04', type: 'TRADITIONAL', year: 2024 },
  { name: '耶穌受難節', nameEn: 'Good Friday', date: '2024-03-29', type: 'PUBLIC', year: 2024 },
  { name: '復活節', nameEn: 'Easter Saturday', date: '2024-03-30', type: 'PUBLIC', year: 2024 },
  { name: '勞動節', nameEn: 'Labour Day', date: '2024-05-01', type: 'PUBLIC', year: 2024 },
  { name: '佛誕節', nameEn: "Buddha's Birthday", date: '2024-05-15', type: 'TRADITIONAL', year: 2024 },
  { name: '端午節', nameEn: 'Dragon Boat Festival', date: '2024-06-10', type: 'TRADITIONAL', year: 2024 },
  { name: '中秋節翌日', nameEn: 'Day after Mid-Autumn Festival', date: '2024-09-18', type: 'TRADITIONAL', year: 2024 },
  { name: '國慶節', nameEn: 'National Day', date: '2024-10-01', type: 'PUBLIC', year: 2024 },
  { name: '重陽節', nameEn: 'Chong Yeung Festival', date: '2024-10-11', type: 'TRADITIONAL', year: 2024 },
  { name: '追思節', nameEn: 'All Souls Day', date: '2024-11-02', type: 'PUBLIC', year: 2024 },
  { name: '澳門特別行政區成立紀念日', nameEn: 'Macao SAR Establishment Day', date: '2024-12-20', type: 'SPECIAL', year: 2024 },
  { name: '冬至', nameEn: 'Winter Solstice', date: '2024-12-21', type: 'TRADITIONAL', year: 2024 },
  { name: '聖誕節前日', nameEn: 'Christmas Eve', date: '2024-12-24', type: 'PUBLIC', year: 2024 },
  { name: '聖誕節', nameEn: 'Christmas Day', date: '2024-12-25', type: 'PUBLIC', year: 2024 },

  // 2025年
  { name: '元旦', nameEn: "New Year's Day", date: '2025-01-01', type: 'PUBLIC', year: 2025 },
  { name: '春節', nameEn: 'Chinese New Year', date: '2025-01-29', type: 'TRADITIONAL', year: 2025 },
  { name: '春節', nameEn: 'Chinese New Year', date: '2025-01-30', type: 'TRADITIONAL', year: 2025 },
  { name: '春節', nameEn: 'Chinese New Year', date: '2025-01-31', type: 'TRADITIONAL', year: 2025 },
  { name: '清明節', nameEn: 'Ching Ming Festival', date: '2025-04-04', type: 'TRADITIONAL', year: 2025 },
  { name: '耶穌受難節', nameEn: 'Good Friday', date: '2025-04-18', type: 'PUBLIC', year: 2025 },
  { name: '復活節', nameEn: 'Easter Saturday', date: '2025-04-19', type: 'PUBLIC', year: 2025 },
  { name: '勞動節', nameEn: 'Labour Day', date: '2025-05-01', type: 'PUBLIC', year: 2025 },
  { name: '佛誕節', nameEn: "Buddha's Birthday", date: '2025-05-05', type: 'TRADITIONAL', year: 2025 },
  { name: '端午節', nameEn: 'Dragon Boat Festival', date: '2025-05-31', type: 'TRADITIONAL', year: 2025 },
  { name: '中秋節翌日', nameEn: 'Day after Mid-Autumn Festival', date: '2025-10-07', type: 'TRADITIONAL', year: 2025 },
  { name: '國慶節', nameEn: 'National Day', date: '2025-10-01', type: 'PUBLIC', year: 2025 },
  { name: '重陽節', nameEn: 'Chong Yeung Festival', date: '2025-10-29', type: 'TRADITIONAL', year: 2025 },
  { name: '追思節', nameEn: 'All Souls Day', date: '2025-11-02', type: 'PUBLIC', year: 2025 },
  { name: '澳門特別行政區成立紀念日', nameEn: 'Macao SAR Establishment Day', date: '2025-12-20', type: 'SPECIAL', year: 2025 },
  { name: '冬至', nameEn: 'Winter Solstice', date: '2025-12-22', type: 'TRADITIONAL', year: 2025 },
  { name: '聖誕節前日', nameEn: 'Christmas Eve', date: '2025-12-24', type: 'PUBLIC', year: 2025 },
  { name: '聖誕節', nameEn: 'Christmas Day', date: '2025-12-25', type: 'PUBLIC', year: 2025 }
];

// 初始化澳門假期數據
export const initializeMacauHolidays = async (req: Request, res: Response) => {
  try {
    // 檢查是否已經初始化
    const existingHolidays = await prisma.macauHoliday.count();
    if (existingHolidays > 0) {
      return res.json({ 
        message: '澳門假期數據已存在',
        count: existingHolidays 
      });
    }

    // 批量插入假期數據
    const holidays = MACAU_HOLIDAYS_2024_2025.map(holiday => ({
      name: holiday.name,
      nameEn: holiday.nameEn,
      date: new Date(holiday.date),
      type: holiday.type as any,
      year: holiday.year,
      isRecurring: false
    }));

    const result = await prisma.macauHoliday.createMany({
      data: holidays,
      skipDuplicates: true
    });

    res.json({
      message: '澳門假期數據初始化成功',
      created: result.count
    });
  } catch (error) {
    console.error('初始化澳門假期數據失敗:', error);
    res.status(500).json({ message: '初始化澳門假期數據失敗' });
  }
};

// 獲取澳門假期列表
export const getMacauHolidays = async (req: Request, res: Response) => {
  try {
    const { year, month, startDate, endDate } = req.query;

    const where: any = {};

    // 按年份篩選
    if (year) {
      where.year = parseInt(year as string);
    }

    // 按月份篩選
    if (month && year) {
      const startOfMonth = new Date(parseInt(year as string), parseInt(month as string) - 1, 1);
      const endOfMonth = new Date(parseInt(year as string), parseInt(month as string), 0);
      where.date = {
        gte: startOfMonth,
        lte: endOfMonth
      };
    }

    // 按日期範圍篩選
    if (startDate && endDate) {
      where.date = {
        gte: new Date(startDate as string),
        lte: new Date(endDate as string)
      };
    }

    const holidays = await prisma.macauHoliday.findMany({
      where,
      orderBy: { date: 'asc' }
    });

    res.json(holidays);
  } catch (error) {
    console.error('獲取澳門假期列表失敗:', error);
    res.status(500).json({ message: '獲取澳門假期列表失敗' });
  }
};

// 檢查指定日期是否為澳門假期
export const checkMacauHoliday = async (req: Request, res: Response) => {
  try {
    const { date } = req.params;
    const checkDate = new Date(date);

    const holiday = await prisma.macauHoliday.findFirst({
      where: {
        date: {
          gte: new Date(checkDate.getFullYear(), checkDate.getMonth(), checkDate.getDate()),
          lt: new Date(checkDate.getFullYear(), checkDate.getMonth(), checkDate.getDate() + 1)
        }
      }
    });

    res.json({
      isHoliday: !!holiday,
      holiday: holiday || null
    });
  } catch (error) {
    console.error('檢查澳門假期失敗:', error);
    res.status(500).json({ message: '檢查澳門假期失敗' });
  }
};

// 獲取假期統計
export const getMacauHolidayStats = async (req: Request, res: Response) => {
  try {
    const currentYear = new Date().getFullYear();

    const [
      totalHolidays,
      currentYearHolidays,
      typeStats
    ] = await Promise.all([
      prisma.macauHoliday.count(),
      prisma.macauHoliday.count({
        where: { year: currentYear }
      }),
      prisma.macauHoliday.groupBy({
        by: ['type'],
        _count: { type: true }
      })
    ]);

    res.json({
      totalHolidays,
      currentYearHolidays,
      typeStats
    });
  } catch (error) {
    console.error('獲取假期統計失敗:', error);
    res.status(500).json({ message: '獲取假期統計失敗' });
  }
};

// 新增假期
export const createMacauHoliday = async (req: Request, res: Response) => {
  try {
    const { name, nameEn, date, type, description, isRecurring } = req.body;

    // 驗證必填欄位
    if (!name || !date || !type) {
      return res.status(400).json({ message: '名稱、日期和類型為必填欄位' });
    }

    const holidayDate = new Date(date);
    const year = holidayDate.getFullYear();

    // 檢查同一天是否已有假期
    const existingHoliday = await prisma.macauHoliday.findFirst({
      where: {
        date: {
          gte: new Date(year, holidayDate.getMonth(), holidayDate.getDate()),
          lt: new Date(year, holidayDate.getMonth(), holidayDate.getDate() + 1)
        }
      }
    });

    if (existingHoliday) {
      return res.status(400).json({ message: '該日期已有假期記錄' });
    }

    const holiday = await prisma.macauHoliday.create({
      data: {
        name,
        nameEn,
        date: holidayDate,
        type,
        description,
        year,
        isRecurring: isRecurring || false
      }
    });

    res.json({
      message: '假期創建成功',
      holiday
    });
  } catch (error) {
    console.error('創建假期失敗:', error);
    res.status(500).json({ message: '創建假期失敗' });
  }
};

// 更新假期
export const updateMacauHoliday = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, nameEn, date, type, description, isRecurring } = req.body;

    // 檢查假期是否存在
    const existingHoliday = await prisma.macauHoliday.findUnique({
      where: { id }
    });

    if (!existingHoliday) {
      return res.status(404).json({ message: '假期記錄不存在' });
    }

    const updateData: any = {};
    
    if (name !== undefined) updateData.name = name;
    if (nameEn !== undefined) updateData.nameEn = nameEn;
    if (type !== undefined) updateData.type = type;
    if (description !== undefined) updateData.description = description;
    if (isRecurring !== undefined) updateData.isRecurring = isRecurring;
    
    if (date !== undefined) {
      const holidayDate = new Date(date);
      updateData.date = holidayDate;
      updateData.year = holidayDate.getFullYear();

      // 檢查新日期是否與其他假期衝突
      const conflictHoliday = await prisma.macauHoliday.findFirst({
        where: {
          id: { not: id },
          date: {
            gte: new Date(holidayDate.getFullYear(), holidayDate.getMonth(), holidayDate.getDate()),
            lt: new Date(holidayDate.getFullYear(), holidayDate.getMonth(), holidayDate.getDate() + 1)
          }
        }
      });

      if (conflictHoliday) {
        return res.status(400).json({ message: '該日期已有其他假期記錄' });
      }
    }

    const holiday = await prisma.macauHoliday.update({
      where: { id },
      data: updateData
    });

    res.json({
      message: '假期更新成功',
      holiday
    });
  } catch (error) {
    console.error('更新假期失敗:', error);
    res.status(500).json({ message: '更新假期失敗' });
  }
};

// 刪除假期
export const deleteMacauHoliday = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // 檢查假期是否存在
    const existingHoliday = await prisma.macauHoliday.findUnique({
      where: { id }
    });

    if (!existingHoliday) {
      return res.status(404).json({ message: '假期記錄不存在' });
    }

    await prisma.macauHoliday.delete({
      where: { id }
    });

    res.json({
      message: '假期刪除成功'
    });
  } catch (error) {
    console.error('刪除假期失敗:', error);
    res.status(500).json({ message: '刪除假期失敗' });
  }
};

// 批量創建假期（從年份模板複製）
export const copyHolidaysFromYear = async (req: Request, res: Response) => {
  try {
    const { sourceYear, targetYear } = req.body;

    if (!sourceYear || !targetYear) {
      return res.status(400).json({ message: '來源年份和目標年份為必填欄位' });
    }

    // 檢查目標年份是否已有假期
    const existingHolidays = await prisma.macauHoliday.count({
      where: { year: parseInt(targetYear) }
    });

    if (existingHolidays > 0) {
      return res.status(400).json({ message: `${targetYear} 年已有假期記錄，請先清空後再複製` });
    }

    // 獲取來源年份的假期
    const sourceHolidays = await prisma.macauHoliday.findMany({
      where: { year: parseInt(sourceYear) },
      orderBy: { date: 'asc' }
    });

    if (sourceHolidays.length === 0) {
      return res.status(404).json({ message: `${sourceYear} 年沒有假期記錄` });
    }

    // 複製假期到目標年份（保持月日不變）
    const newHolidays = sourceHolidays.map(holiday => {
      const sourceDate = new Date(holiday.date);
      const targetDate = new Date(parseInt(targetYear), sourceDate.getMonth(), sourceDate.getDate());
      
      return {
        name: holiday.name,
        nameEn: holiday.nameEn,
        date: targetDate,
        type: holiday.type,
        description: holiday.description,
        year: parseInt(targetYear),
        isRecurring: holiday.isRecurring
      };
    });

    const result = await prisma.macauHoliday.createMany({
      data: newHolidays,
      skipDuplicates: true
    });

    res.json({
      message: `成功將 ${sourceYear} 年的假期複製到 ${targetYear} 年`,
      created: result.count,
      sourceCount: sourceHolidays.length
    });
  } catch (error) {
    console.error('複製假期失敗:', error);
    res.status(500).json({ message: '複製假期失敗' });
  }
};

// 獲取年份列表
export const getAvailableYears = async (req: Request, res: Response) => {
  try {
    const years = await prisma.macauHoliday.groupBy({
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

// 清空指定年份的假期
export const clearYearHolidays = async (req: Request, res: Response) => {
  try {
    const { year } = req.params;

    const result = await prisma.macauHoliday.deleteMany({
      where: { year: parseInt(year) }
    });

    res.json({
      message: `已清空 ${year} 年的所有假期`,
      deleted: result.count
    });
  } catch (error) {
    console.error('清空年份假期失敗:', error);
    res.status(500).json({ message: '清空年份假期失敗' });
  }
}; 