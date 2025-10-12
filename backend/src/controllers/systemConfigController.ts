import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { AuthenticatedRequest } from '../middlewares/auth';



// 獲取系統配置列表
export const getSystemConfigs = async (req: Request, res: Response) => {
  try {
    const { 
      category, 
      isActive, 
      page = 1, 
      pageSize = 50,
      search 
    } = req.query;

    const where: any = {};
    
    if (category) {
      where.category = category as string;
    }
    
    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    }
    
    if (search) {
      where.OR = [
        { label: { contains: search as string, mode: 'insensitive' } },
        { key: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } }
      ];
    }

    const skip = (Number(page) - 1) * Number(pageSize);
    const take = Number(pageSize);

    const [configs, total] = await Promise.all([
      prisma.systemConfig.findMany({
        where,
        include: {
          createdBy: {
            select: { id: true, name: true, username: true }
          },
          updatedBy: {
            select: { id: true, name: true, username: true }
          }
        },
        orderBy: [
          { category: 'asc' },
          { order: 'asc' },
          { createdAt: 'asc' }
        ],
        skip,
        take
      }),
      prisma.systemConfig.count({ where })
    ]);

    res.json({
      configs,
      pagination: {
        page: Number(page),
        pageSize: Number(pageSize),
        total,
        totalPages: Math.ceil(total / Number(pageSize))
      }
    });
  } catch (error) {
    console.error('獲取系統配置失敗:', error);
    res.status(500).json({ message: '獲取系統配置失敗' });
  }
};

// 按分類獲取系統配置
export const getSystemConfigsByCategory = async (req: Request, res: Response) => {
  try {
    const { category } = req.params;
    const { activeOnly = 'true' } = req.query;

    const where: any = { category };
    
    if (activeOnly === 'true') {
      where.isActive = true;
    }

    const configs = await prisma.systemConfig.findMany({
      where,
      orderBy: [
        { order: 'asc' },
        { createdAt: 'asc' }
      ],
      select: {
        id: true,
        key: true,
        label: true,
        labelEn: true,
        order: true,
        isDefault: true,
        description: true
      }
    });

    res.json(configs);
  } catch (error) {
    console.error('按分類獲取系統配置失敗:', error);
    res.status(500).json({ message: '獲取系統配置失敗' });
  }
};

// 獲取所有配置分類
export const getSystemConfigCategories = async (req: Request, res: Response) => {
  try {
    const categories = await prisma.systemConfig.groupBy({
      by: ['category'],
      _count: {
        _all: true
      },
      orderBy: {
        category: 'asc'
      }
    });

    const result = categories.map(item => ({
      category: item.category,
      count: item._count._all
    }));

    res.json(result);
  } catch (error) {
    console.error('獲取配置分類失敗:', error);
    res.status(500).json({ message: '獲取配置分類失敗' });
  }
};

// 創建系統配置
export const createSystemConfig = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      category,
      key,
      label,
      labelEn,
      order = 0,
      isActive = true,
      isDefault = false,
      isSystem = false,
      description
    } = req.body;

    const userId = req.user?.id;

    // 檢查用戶是否已認證
    if (!userId) {
      return res.status(401).json({ message: '用戶未認證' });
    }

    // 檢查是否已存在相同的 category + key 組合
    const existingConfig = await prisma.systemConfig.findUnique({
      where: {
        category_key: {
          category,
          key
        }
      }
    });

    if (existingConfig) {
      return res.status(400).json({ 
        message: `分類 "${category}" 中已存在鍵值 "${key}"` 
      });
    }

    // 如果設置為預設值，清除同分類其他預設值
    if (isDefault) {
      await prisma.systemConfig.updateMany({
        where: {
          category,
          isDefault: true
        },
        data: {
          isDefault: false
        }
      });
    }

    const config = await prisma.systemConfig.create({
      data: {
        category,
        key,
        label,
        labelEn,
        order,
        isActive,
        isDefault,
        isSystem,
        description,
        createdById: userId
      },
      include: {
        createdBy: {
          select: { id: true, name: true, username: true }
        }
      }
    });

    res.status(201).json(config);
  } catch (error) {
    console.error('創建系統配置失敗:', error);
    res.status(500).json({ message: '創建系統配置失敗' });
  }
};

// 更新系統配置
export const updateSystemConfig = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const {
      category,
      key,
      label,
      labelEn,
      order,
      isActive,
      isDefault,
      description
    } = req.body;

    const userId = req.user?.id;

    // 檢查用戶是否已認證
    if (!userId) {
      return res.status(401).json({ message: '用戶未認證' });
    }

    // 檢查配置是否存在
    const existingConfig = await prisma.systemConfig.findUnique({
      where: { id }
    });

    if (!existingConfig) {
      return res.status(404).json({ message: '系統配置不存在' });
    }

    // 檢查是否為系統預設配置且嘗試修改關鍵字段
    if (existingConfig.isSystem && (category !== existingConfig.category || key !== existingConfig.key)) {
      return res.status(400).json({ 
        message: '系統預設配置不允許修改分類和鍵值' 
      });
    }

    // 檢查新的 category + key 組合是否衝突
    if (category && key && (category !== existingConfig.category || key !== existingConfig.key)) {
      const conflictConfig = await prisma.systemConfig.findUnique({
        where: {
          category_key: {
            category,
            key
          }
        }
      });

      if (conflictConfig && conflictConfig.id !== id) {
        return res.status(400).json({ 
          message: `分類 "${category}" 中已存在鍵值 "${key}"` 
        });
      }
    }

    // 如果設置為預設值，清除同分類其他預設值
    if (isDefault && !existingConfig.isDefault) {
      await prisma.systemConfig.updateMany({
        where: {
          category: category || existingConfig.category,
          isDefault: true,
          id: { not: id }
        },
        data: {
          isDefault: false
        }
      });
    }

    const config = await prisma.systemConfig.update({
      where: { id },
      data: {
        category,
        key,
        label,
        labelEn,
        order,
        isActive,
        isDefault,
        description,
        updatedById: userId
      },
      include: {
        createdBy: {
          select: { id: true, name: true, username: true }
        },
        updatedBy: {
          select: { id: true, name: true, username: true }
        }
      }
    });

    res.json(config);
  } catch (error) {
    console.error('更新系統配置失敗:', error);
    res.status(500).json({ message: '更新系統配置失敗' });
  }
};

// 刪除系統配置
export const deleteSystemConfig = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // 檢查配置是否存在
    const existingConfig = await prisma.systemConfig.findUnique({
      where: { id }
    });

    if (!existingConfig) {
      return res.status(404).json({ message: '系統配置不存在' });
    }

    // 移除系統配置保護，允許刪除所有配置
    await prisma.systemConfig.delete({
      where: { id }
    });

    res.json({ message: '系統配置已刪除' });
  } catch (error) {
    console.error('刪除系統配置失敗:', error);
    res.status(500).json({ message: '刪除系統配置失敗' });
  }
};

// 批量創建系統配置
export const bulkCreateSystemConfigs = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { configs } = req.body;

    const userId = req.user?.id;

    // 檢查用戶是否已認證
    if (!userId) {
      return res.status(401).json({ message: '用戶未認證' });
    }

    if (!Array.isArray(configs) || configs.length === 0) {
      return res.status(400).json({ message: '請提供有效的配置數據' });
    }

    // 驗證數據格式
    for (const config of configs) {
      if (!config.category || !config.key || !config.label) {
        return res.status(400).json({ 
          message: '每個配置必須包含 category、key 和 label' 
        });
      }
    }

    // 檢查重複的 category + key 組合
    const existingConfigs = await prisma.systemConfig.findMany({
      where: {
        OR: configs.map(config => ({
          AND: [
            { category: config.category },
            { key: config.key }
          ]
        }))
      },
      select: { category: true, key: true }
    });

    if (existingConfigs.length > 0) {
      const duplicates = existingConfigs.map(c => `${c.category}.${c.key}`).join(', ');
      return res.status(400).json({ 
        message: `以下配置已存在: ${duplicates}` 
      });
    }

    // 批量創建
    const createdConfigs = await prisma.systemConfig.createMany({
      data: configs.map((config: any) => ({
        ...config,
        order: config.order || 0,
        isActive: config.isActive !== false,
        isDefault: config.isDefault || false,
        isSystem: config.isSystem || false,
        createdById: userId
      }))
    });

    res.status(201).json({ 
      message: `成功創建 ${createdConfigs.count} 個系統配置`,
      count: createdConfigs.count
    });
  } catch (error) {
    console.error('批量創建系統配置失敗:', error);
    res.status(500).json({ message: '批量創建系統配置失敗' });
  }
};

// 更新配置排序
export const updateSystemConfigOrder = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { configs } = req.body;

    const userId = req.user?.id;

    // 檢查用戶是否已認證
    if (!userId) {
      return res.status(401).json({ message: '用戶未認證' });
    }

    if (!Array.isArray(configs)) {
      return res.status(400).json({ message: '請提供有效的配置排序數據' });
    }

    // 批量更新排序
    const updatePromises = configs.map((config: any) => 
      prisma.systemConfig.update({
        where: { id: config.id },
        data: { 
          order: config.order,
          updatedById: userId
        }
      })
    );

    await Promise.all(updatePromises);

    res.json({ message: '排序更新成功' });
  } catch (error) {
    console.error('更新配置排序失敗:', error);
    res.status(500).json({ message: '更新配置排序失敗' });
  }
};

// 切換配置狀態
export const toggleSystemConfigStatus = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;

    const userId = req.user?.id;

    // 檢查用戶是否已認證
    if (!userId) {
      return res.status(401).json({ message: '用戶未認證' });
    }

    const config = await prisma.systemConfig.findUnique({
      where: { id }
    });

    if (!config) {
      return res.status(404).json({ message: '系統配置不存在' });
    }

    const updatedConfig = await prisma.systemConfig.update({
      where: { id },
      data: { 
        isActive: !config.isActive,
        updatedById: userId
      },
      include: {
        createdBy: {
          select: { id: true, name: true, username: true }
        },
        updatedBy: {
          select: { id: true, name: true, username: true }
        }
      }
    });

    res.json(updatedConfig);
  } catch (error) {
    console.error('切換配置狀態失敗:', error);
    res.status(500).json({ message: '切換配置狀態失敗' });
  }
}; 