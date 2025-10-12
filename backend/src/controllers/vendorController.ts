// 暫時禁用供應商功能 - 模型未包含在當前 schema 中
// 待 schema 更新後再啟用

/*
import { Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { logger } from '../utils/logger';
import { createActivityLog } from '../utils/activityLogger';
import { LogAction, LogModule } from '@prisma/client';
import { AuthenticatedRequest } from '../middlewares/auth';



// 獲取供應商列表
export const getVendors = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10, search = '', isActive } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};
    
    if (search) {
      where.OR = [
        { name: { contains: search as string, mode: 'insensitive' } },
        { contactPerson: { contains: search as string, mode: 'insensitive' } },
        { phone: { contains: search as string, mode: 'insensitive' } },
        { email: { contains: search as string, mode: 'insensitive' } }
      ];
    }

    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    }

    const [vendors, total] = await Promise.all([
      prisma.vendor.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
        include: {
          createdBy: {
            select: { id: true, name: true }
          },
          updatedBy: {
            select: { id: true, name: true }
          }
        }
      }),
      prisma.vendor.count({ where })
    ]);

    res.json({
      vendors,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    console.error('獲取供應商列表失敗:', error);
    res.status(500).json({ error: '獲取供應商列表失敗' });
  }
};

// 創建供應商
export const createVendor = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      name,
      contactPerson,
      phone,
      email,
      address,
      deliveryMethod,
      paymentTerms,
      notes
    } = req.body;

    const userId = req.user?.id;

    // 檢查用戶是否已認證
    if (!userId) {
      return res.status(401).json({ error: '用戶未認證' });
    }

    if (!name) {
      return res.status(400).json({ error: '供應商名稱為必填項' });
    }

    // 檢查供應商名稱是否已存在
    const existingVendor = await prisma.vendor.findFirst({
      where: { name: { equals: name, mode: 'insensitive' } }
    });

    if (existingVendor) {
      return res.status(400).json({ error: '供應商名稱已存在' });
    }

    const vendor = await prisma.vendor.create({
      data: {
        name,
        contactPerson,
        phone,
        email,
        address,
        deliveryMethod,
        paymentTerms,
        notes,
        createdById: userId
      },
      include: {
        createdBy: {
          select: { id: true, name: true }
        }
      }
    });

    // 記錄活動日誌
    await prisma.userActivityLog.create({
      data: {
        userId: userId,
        action: 'CREATE',
        module: 'VENDOR',
        description: `創建供應商: ${name}`,
        metadata: { details: `創建供應商: ${name}` },
        status: 'SUCCESS'
      }
    });

    res.status(201).json(vendor);
  } catch (error) {
    console.error('創建供應商失敗:', error);
    res.status(500).json({ error: '創建供應商失敗' });
  }
};

// 獲取供應商詳情
export const getVendor = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const vendor = await prisma.vendor.findUnique({
      where: { id },
      include: {
        createdBy: {
          select: { id: true, name: true }
        },
        updatedBy: {
          select: { id: true, name: true }
        },
        fixedExpenses: {
          include: {
            vendor: true
          }
        },
        equipmentPurchases: {
          include: {
            vendor: true
          }
        }
      }
    });

    if (!vendor) {
      return res.status(404).json({ error: '供應商不存在' });
    }

    res.json(vendor);
  } catch (error) {
    console.error('獲取供應商詳情失敗:', error);
    res.status(500).json({ error: '獲取供應商詳情失敗' });
  }
};

// 更新供應商
export const updateVendor = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const {
      name,
      contactPerson,
      phone,
      email,
      address,
      deliveryMethod,
      paymentTerms,
      notes,
      isActive
    } = req.body;

    const userId = req.user?.id;

    // 檢查用戶是否已認證
    if (!userId) {
      return res.status(401).json({ error: '用戶未認證' });
    }

    const existingVendor = await prisma.vendor.findUnique({
      where: { id }
    });

    if (!existingVendor) {
      return res.status(404).json({ error: '供應商不存在' });
    }

    // 如果更改名稱，檢查是否與其他供應商重複
    if (name && name !== existingVendor.name) {
      const duplicateVendor = await prisma.vendor.findFirst({
        where: {
          name: { equals: name, mode: 'insensitive' },
          id: { not: id }
        }
      });

      if (duplicateVendor) {
        return res.status(400).json({ error: '供應商名稱已存在' });
      }
    }

    const vendor = await prisma.vendor.update({
      where: { id },
      data: {
        name,
        contactPerson,
        phone,
        email,
        address,
        deliveryMethod,
        paymentTerms,
        notes,
        isActive,
        updatedById: userId
      },
      include: {
        updatedBy: {
          select: { id: true, name: true }
        }
      }
    });

    // 記錄活動日誌
    await prisma.userActivityLog.create({
      data: {
        userId: userId,
        action: 'UPDATE',
        module: 'VENDOR',
        description: `更新供應商: ${vendor.name}`,
        metadata: { details: `更新供應商: ${vendor.name}` },
        status: 'SUCCESS'
      }
    });

    res.json(vendor);
  } catch (error) {
    console.error('更新供應商失敗:', error);
    res.status(500).json({ error: '更新供應商失敗' });
  }
};

// 刪除供應商
export const deleteVendor = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;

    const userId = req.user?.id;

    // 檢查用戶是否已認證
    if (!userId) {
      return res.status(401).json({ error: '用戶未認證' });
    }

    const vendor = await prisma.vendor.findUnique({
      where: { id },
      include: {
        fixedExpenses: true,
        equipmentPurchases: true
      }
    });

    if (!vendor) {
      return res.status(404).json({ error: '供應商不存在' });
    }

    // 檢查是否有關聯的固定開銷或設備採購
    if (vendor.fixedExpenses.length > 0 || vendor.equipmentPurchases.length > 0) {
      return res.status(400).json({ 
        error: '無法刪除供應商，存在關聯的固定開銷或設備採購記錄' 
      });
    }

    await prisma.vendor.delete({
      where: { id }
    });

    // 記錄活動日誌
    await prisma.userActivityLog.create({
      data: {
        userId: userId,
        action: 'DELETE',
        module: 'VENDOR',
        description: `刪除供應商: ${vendor.name}`,
        metadata: { details: `刪除供應商: ${vendor.name}` },
        status: 'SUCCESS'
      }
    });

    res.json({ message: '供應商刪除成功' });
  } catch (error) {
    console.error('刪除供應商失敗:', error);
    res.status(500).json({ error: '刪除供應商失敗' });
  }
};

// 獲取活躍供應商列表（用於下拉選單）
export const getActiveVendors = async (req: Request, res: Response) => {
  try {
    const vendors = await prisma.vendor.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        contactPerson: true,
        phone: true
      },
      orderBy: { name: 'asc' }
    });

    res.json(vendors);
  } catch (error) {
    console.error('獲取活躍供應商列表失敗:', error);
    res.status(500).json({ error: '獲取活躍供應商列表失敗' });
  }
}; 
*/

export default {}; 