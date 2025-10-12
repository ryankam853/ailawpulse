/**
 * 部門服務層
 * 處理部門相關的業務邏輯
 */

import { prisma } from '../utils/prisma';
import { logger } from '../utils/logger';
import { createError, ErrorCode } from '../middlewares/errorHandler';
import {
  DepartmentModel,
  DepartmentTree,
  CreateDepartmentInput,
  UpdateDepartmentInput,
  DepartmentQueryParams,
  CreateUserDepartmentInput,
  CreateDepartmentManagerInput,
  CreateDepartmentPermissionInput,
  DepartmentStats,
  MoveDepartmentInput,
  BatchAssignUsersToDepartmentInput,
  DepartmentDetail,
} from '../types/department';

/**
 * 部門服務類
 */
class DepartmentService {
  /**
   * 創建新部門
   */
  async createDepartment(input: CreateDepartmentInput, createdById?: string): Promise<DepartmentModel> {
    try {
      // 驗證部門名稱
      if (!input.name || input.name.trim().length === 0) {
        throw createError(ErrorCode.VALIDATION_ERROR, '部門名稱不能為空');
      }

      // 驗證名稱長度
      if (input.name.length > 100) {
        throw createError(ErrorCode.VALIDATION_ERROR, '部門名稱不能超過100個字符');
      }

      // 驗證名稱格式
      const nameRegex = /^[\u4e00-\u9fa5a-zA-Z0-9\s]+$/;
      if (!nameRegex.test(input.name)) {
        throw createError(ErrorCode.VALIDATION_ERROR, '部門名稱只能包含中文、英文、數字和空格');
      }

      // 檢查部門名稱是否已存在（同一父部門下）
      const existingDepartment = await prisma.department.findFirst({
        where: {
          name: input.name,
          parentId: input.parentId || null,
        },
      });

      if (existingDepartment) {
        throw createError(ErrorCode.DUPLICATE_ERROR, '同一層級下已存在相同名稱的部門');
      }

      // 驗證部門代碼
      if (input.code) {
        const codeRegex = /^[A-Z0-9_]{2,20}$/;
        if (!codeRegex.test(input.code)) {
          throw createError(ErrorCode.VALIDATION_ERROR, '部門代碼格式不正確（2-20位大寫字母、數字或下劃線）');
        }

        // 檢查代碼是否已存在
        const existingCode = await prisma.department.findUnique({
          where: { code: input.code },
        });

        if (existingCode) {
          throw createError(ErrorCode.DUPLICATE_ERROR, '部門代碼已存在');
        }
      }

      // 計算部門層級
      let level = 1;
      if (input.parentId) {
        const parentDepartment = await prisma.department.findUnique({
          where: { id: input.parentId },
        });

        if (!parentDepartment) {
          throw createError(ErrorCode.NOT_FOUND, '父部門不存在');
        }

        if (!parentDepartment.isActive) {
          throw createError(ErrorCode.VALIDATION_ERROR, '不能在已停用的部門下創建子部門');
        }

        level = parentDepartment.level + 1;
      }

      // 創建部門
      const department = await prisma.department.create({
        data: {
          name: input.name.trim(),
          code: input.code,
          description: input.description?.trim(),
          parentId: input.parentId,
          level,
          order: input.order || 0,
          createdById,
        },
      });

      logger.info(`部門創建成功: ${department.name} (ID: ${department.id})`);
      return department;
    } catch (error) {
      logger.error('創建部門失敗:', error);
      throw error;
    }
  }

  /**
   * 獲取部門詳情
   */
  async getDepartmentById(id: string): Promise<DepartmentDetail | null> {
    try {
      const department = await prisma.department.findUnique({
        where: { id },
        include: {
          parent: true,
          children: {
            where: { isActive: true },
            orderBy: { order: 'asc' },
          },
          users: {
            select: {
              id: true,
              username: true,
              name: true,
              email: true,
              role: true,
            },
          },
          userDepartments: {
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  name: true,
                  email: true,
                  role: true,
                },
              },
            },
          },
          managers: {
            where: { isActive: true },
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  name: true,
                },
              },
            },
          },
          permissions: true,
        },
      });

      if (!department) {
        return null;
      }

      // 構建詳細信息
      const detail: DepartmentDetail = {
        ...department,
        users: department.userDepartments.map(ud => ({
          id: ud.user.id,
          username: ud.user.username,
          name: ud.user.name,
          email: ud.user.email,
          role: ud.user.role,
          isPrimary: ud.isPrimary,
          departmentRole: ud.role || undefined,
        })),
        managers: department.managers.map(m => ({
          id: m.id,
          userId: m.userId,
          userName: m.user.name,
          title: m.title || undefined,
          startDate: m.startDate,
          endDate: m.endDate || undefined,
          isActive: m.isActive,
        })),
        stats: {
          userCount: department.userDepartments.length,
          subDepartmentCount: department.children.length,
          managerCount: department.managers.length,
          documentCount: 0, // TODO: 實現文檔統計
        },
      };

      return detail;
    } catch (error) {
      logger.error(`獲取部門詳情失敗 (ID: ${id}):`, error);
      throw error;
    }
  }

  /**
   * 獲取所有部門（平面列表，支持分頁和篩選）
   */
  async getAllDepartments(params: DepartmentQueryParams = {}) {
    try {
      const {
        page = 1,
        limit = 50,
        search,
        parentId,
        isActive,
        level,
      } = params;

      const skip = (page - 1) * limit;

      // 構建查詢條件
      const where: any = {};

      if (search) {
        where.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { code: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ];
      }

      if (parentId !== undefined) {
        where.parentId = parentId === 'null' ? null : parentId;
      }

      if (isActive !== undefined) {
        where.isActive = isActive;
      }

      if (level !== undefined) {
        where.level = level;
      }

      // 查詢總數
      const total = await prisma.department.count({ where });

      // 查詢部門列表
      const departments = await prisma.department.findMany({
        where,
        skip,
        take: limit,
        orderBy: [
          { level: 'asc' },
          { order: 'asc' },
          { name: 'asc' },
        ],
        include: {
          parent: {
            select: {
              id: true,
              name: true,
            },
          },
          _count: {
            select: {
              children: true,
              userDepartments: true,
              managers: true,
            },
          },
        },
      });

      return {
        departments: departments.map(dept => ({
          ...dept,
          userCount: dept._count.userDepartments,
          childrenCount: dept._count.children,
          managerCount: dept._count.managers,
        })),
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (error) {
      logger.error('獲取部門列表失敗:', error);
      throw error;
    }
  }

  /**
   * 獲取部門樹狀結構
   */
  async getDepartmentTree(parentId?: string): Promise<DepartmentTree[]> {
    try {
      // 獲取根級部門或指定父部門的子部門
      const departments = await prisma.department.findMany({
        where: {
          parentId: parentId || null,
          isActive: true,
        },
        orderBy: { order: 'asc' },
        include: {
          _count: {
            select: {
              userDepartments: true,
              managers: true,
            },
          },
        },
      });

      // 遞歸構建樹狀結構
      const tree: DepartmentTree[] = [];
      for (const dept of departments) {
        const node: DepartmentTree = {
          ...dept,
          userCount: dept._count.userDepartments,
          managerCount: dept._count.managers,
          children: await this.getDepartmentTree(dept.id),
        };
        tree.push(node);
      }

      return tree;
    } catch (error) {
      logger.error('獲取部門樹失敗:', error);
      throw error;
    }
  }

  /**
   * 更新部門
   */
  async updateDepartment(id: string, input: UpdateDepartmentInput, updatedById?: string): Promise<DepartmentModel> {
    try {
      // 檢查部門是否存在
      const existingDepartment = await prisma.department.findUnique({
        where: { id },
        include: { children: true },
      });

      if (!existingDepartment) {
        throw createError(ErrorCode.NOT_FOUND, '部門不存在');
      }

      // 驗證名稱
      if (input.name !== undefined) {
        if (!input.name || input.name.trim().length === 0) {
          throw createError(ErrorCode.VALIDATION_ERROR, '部門名稱不能為空');
        }

        const nameRegex = /^[\u4e00-\u9fa5a-zA-Z0-9\s]+$/;
        if (!nameRegex.test(input.name)) {
          throw createError(ErrorCode.VALIDATION_ERROR, '部門名稱只能包含中文、英文、數字和空格');
        }

        // 檢查名稱是否重複
        const duplicateName = await prisma.department.findFirst({
          where: {
            name: input.name,
            parentId: input.parentId !== undefined ? input.parentId : existingDepartment.parentId,
            id: { not: id },
          },
        });

        if (duplicateName) {
          throw createError(ErrorCode.DUPLICATE_ERROR, '同一層級下已存在相同名稱的部門');
        }
      }

      // 驗證代碼
      if (input.code !== undefined && input.code !== existingDepartment.code) {
        const codeRegex = /^[A-Z0-9_]{2,20}$/;
        if (!codeRegex.test(input.code)) {
          throw createError(ErrorCode.VALIDATION_ERROR, '部門代碼格式不正確');
        }

        const duplicateCode = await prisma.department.findUnique({
          where: { code: input.code },
        });

        if (duplicateCode && duplicateCode.id !== id) {
          throw createError(ErrorCode.DUPLICATE_ERROR, '部門代碼已存在');
        }
      }

      // 處理父部門變更
      let newLevel = existingDepartment.level;
      if (input.parentId !== undefined && input.parentId !== existingDepartment.parentId) {
        // 防止循環引用
        if (input.parentId === id) {
          throw createError(ErrorCode.VALIDATION_ERROR, '不能將部門設為自己的子部門');
        }

        // 檢查是否將部門移動到自己的子部門下
        if (input.parentId) {
          const isDescendant = await this.isDescendant(id, input.parentId);
          if (isDescendant) {
            throw createError(ErrorCode.VALIDATION_ERROR, '不能將部門移動到自己的子部門下');
          }

          const newParent = await prisma.department.findUnique({
            where: { id: input.parentId },
          });

          if (!newParent) {
            throw createError(ErrorCode.NOT_FOUND, '新父部門不存在');
          }

          if (!newParent.isActive) {
            throw createError(ErrorCode.VALIDATION_ERROR, '不能移動到已停用的部門下');
          }

          newLevel = newParent.level + 1;
        } else {
          newLevel = 1;
        }
      }

      // 停用部門時，檢查是否有子部門
      if (input.isActive === false && existingDepartment.children.length > 0) {
        const activeChildren = existingDepartment.children.filter(c => c.isActive);
        if (activeChildren.length > 0) {
          throw createError(ErrorCode.VALIDATION_ERROR, '不能停用擁有活動子部門的部門，請先處理子部門');
        }
      }

      // 更新部門
      const updateData: any = {
        ...input,
        level: newLevel,
        updatedById,
      };

      if (input.name !== undefined) {
        updateData.name = input.name.trim();
      }

      if (input.description !== undefined) {
        updateData.description = input.description?.trim();
      }

      const updatedDepartment = await prisma.department.update({
        where: { id },
        data: updateData,
      });

      // 如果層級變更，需要更新所有子部門的層級
      if (newLevel !== existingDepartment.level) {
        await this.updateChildrenLevels(id, newLevel);
      }

      logger.info(`部門更新成功: ${updatedDepartment.name} (ID: ${id})`);
      return updatedDepartment;
    } catch (error) {
      logger.error(`更新部門失敗 (ID: ${id}):`, error);
      throw error;
    }
  }

  /**
   * 刪除部門
   */
  async deleteDepartment(id: string): Promise<DepartmentModel> {
    try {
      // 檢查部門是否存在
      const department = await prisma.department.findUnique({
        where: { id },
        include: {
          children: true,
          userDepartments: true,
        },
      });

      if (!department) {
        throw createError(ErrorCode.NOT_FOUND, '部門不存在');
      }

      // 檢查是否有子部門
      if (department.children.length > 0) {
        throw createError(ErrorCode.VALIDATION_ERROR, '不能刪除擁有子部門的部門，請先刪除或移動子部門');
      }

      // 檢查是否有用戶
      if (department.userDepartments.length > 0) {
        throw createError(ErrorCode.VALIDATION_ERROR, `部門下還有 ${department.userDepartments.length} 個用戶，請先移除用戶`);
      }

      // 刪除部門（級聯刪除相關記錄）
      const deletedDepartment = await prisma.department.delete({
        where: { id },
      });

      logger.info(`部門刪除成功: ${deletedDepartment.name} (ID: ${id})`);
      return deletedDepartment;
    } catch (error) {
      logger.error(`刪除部門失敗 (ID: ${id}):`, error);
      throw error;
    }
  }

  /**
   * 移動部門
   */
  async moveDepartment(input: MoveDepartmentInput): Promise<DepartmentModel> {
    try {
      return await this.updateDepartment(
        input.departmentId,
        {
          parentId: input.newParentId,
          order: input.newOrder,
        }
      );
    } catch (error) {
      logger.error('移動部門失敗:', error);
      throw error;
    }
  }

  /**
   * 將用戶分配到部門
   */
  async assignUserToDepartment(input: CreateUserDepartmentInput): Promise<any> {
    try {
      // 檢查用戶是否存在
      const user = await prisma.user.findUnique({
        where: { id: input.userId },
      });

      if (!user) {
        throw createError(ErrorCode.NOT_FOUND, '用戶不存在');
      }

      // 檢查部門是否存在
      const department = await prisma.department.findUnique({
        where: { id: input.departmentId },
      });

      if (!department) {
        throw createError(ErrorCode.NOT_FOUND, '部門不存在');
      }

      if (!department.isActive) {
        throw createError(ErrorCode.VALIDATION_ERROR, '不能分配用戶到已停用的部門');
      }

      // 檢查是否已存在
      const existing = await prisma.userDepartment.findUnique({
        where: {
          userId_departmentId: {
            userId: input.userId,
            departmentId: input.departmentId,
          },
        },
      });

      if (existing) {
        throw createError(ErrorCode.DUPLICATE_ERROR, '用戶已在該部門中');
      }

      // 如果設置為主要部門，需要取消其他主要部門
      if (input.isPrimary) {
        await prisma.userDepartment.updateMany({
          where: { userId: input.userId, isPrimary: true },
          data: { isPrimary: false },
        });
      }

      // 創建用戶-部門關聯
      const userDepartment = await prisma.userDepartment.create({
        data: {
          userId: input.userId,
          departmentId: input.departmentId,
          role: input.role,
          isPrimary: input.isPrimary || false,
        },
      });

      // 同時更新用戶表的 departmentId（主要部門）
      if (input.isPrimary) {
        await prisma.user.update({
          where: { id: input.userId },
          data: { departmentId: input.departmentId },
        });
      }

      logger.info(`用戶分配到部門成功: 用戶 ${input.userId} -> 部門 ${input.departmentId}`);
      return userDepartment;
    } catch (error) {
      logger.error('分配用戶到部門失敗:', error);
      throw error;
    }
  }

  /**
   * 批量分配用戶到部門
   */
  async batchAssignUsersToDepartment(input: BatchAssignUsersToDepartmentInput): Promise<{ success: number; failed: number; errors: any[] }> {
    const results = {
      success: 0,
      failed: 0,
      errors: [] as any[],
    };

    for (const userId of input.userIds) {
      try {
        await this.assignUserToDepartment({
          userId,
          departmentId: input.departmentId,
          role: input.role,
          isPrimary: input.isPrimary,
        });
        results.success++;
      } catch (error) {
        results.failed++;
        results.errors.push({
          userId,
          error: error instanceof Error ? error.message : '未知錯誤',
        });
      }
    }

    return results;
  }

  /**
   * 從部門移除用戶
   */
  async removeUserFromDepartment(userId: string, departmentId: string): Promise<void> {
    try {
      const userDepartment = await prisma.userDepartment.findUnique({
        where: {
          userId_departmentId: {
            userId,
            departmentId,
          },
        },
      });

      if (!userDepartment) {
        throw createError(ErrorCode.NOT_FOUND, '用戶不在該部門中');
      }

      // 刪除關聯
      await prisma.userDepartment.delete({
        where: {
          userId_departmentId: {
            userId,
            departmentId,
          },
        },
      });

      // 如果是主要部門，清除用戶表的 departmentId
      if (userDepartment.isPrimary) {
        await prisma.user.update({
          where: { id: userId },
          data: { departmentId: null },
        });
      }

      logger.info(`用戶從部門移除成功: 用戶 ${userId} <- 部門 ${departmentId}`);
    } catch (error) {
      logger.error('從部門移除用戶失敗:', error);
      throw error;
    }
  }

  /**
   * 獲取部門下的用戶
   */
  async getDepartmentUsers(departmentId: string, includeSubDepartments: boolean = false) {
    try {
      const where: any = {};

      if (includeSubDepartments) {
        // 獲取所有子部門ID
        const departmentIds = await this.getDescendantIds(departmentId);
        departmentIds.push(departmentId);
        where.departmentId = { in: departmentIds };
      } else {
        where.departmentId = departmentId;
      }

      const userDepartments = await prisma.userDepartment.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              username: true,
              name: true,
              email: true,
              role: true,
              isLawyer: true,
            },
          },
          department: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      return userDepartments.map(ud => ({
        ...ud.user,
        departmentRole: ud.role,
        isPrimary: ud.isPrimary,
        joinedAt: ud.joinedAt,
        department: ud.department,
      }));
    } catch (error) {
      logger.error(`獲取部門用戶失敗 (部門ID: ${departmentId}):`, error);
      throw error;
    }
  }

  /**
   * 設置部門負責人
   */
  async setDepartmentManager(input: CreateDepartmentManagerInput): Promise<any> {
    try {
      // 檢查用戶和部門是否存在
      const user = await prisma.user.findUnique({
        where: { id: input.userId },
      });

      if (!user) {
        throw createError(ErrorCode.NOT_FOUND, '用戶不存在');
      }

      const department = await prisma.department.findUnique({
        where: { id: input.departmentId },
      });

      if (!department) {
        throw createError(ErrorCode.NOT_FOUND, '部門不存在');
      }

      // 檢查用戶是否在該部門
      const userDepartment = await prisma.userDepartment.findUnique({
        where: {
          userId_departmentId: {
            userId: input.userId,
            departmentId: input.departmentId,
          },
        },
      });

      if (!userDepartment) {
        throw createError(ErrorCode.VALIDATION_ERROR, '用戶不在該部門中，請先分配用戶到部門');
      }

      // 創建部門負責人記錄
      const manager = await prisma.departmentManager.create({
        data: {
          userId: input.userId,
          departmentId: input.departmentId,
          title: input.title,
          startDate: input.startDate || new Date(),
        },
      });

      logger.info(`設置部門負責人成功: 用戶 ${input.userId} -> 部門 ${input.departmentId}`);
      return manager;
    } catch (error) {
      logger.error('設置部門負責人失敗:', error);
      throw error;
    }
  }

  /**
   * 移除部門負責人
   */
  async removeDepartmentManager(managerId: string): Promise<void> {
    try {
      await prisma.departmentManager.update({
        where: { id: managerId },
        data: {
          isActive: false,
          endDate: new Date(),
        },
      });

      logger.info(`移除部門負責人成功: ${managerId}`);
    } catch (error) {
      logger.error('移除部門負責人失敗:', error);
      throw error;
    }
  }

  /**
   * 獲取部門統計信息
   */
  async getDepartmentStats(): Promise<DepartmentStats> {
    try {
      const [
        totalDepartments,
        activeDepartments,
        departmentsByLevel,
        totalUsers,
      ] = await Promise.all([
        prisma.department.count(),
        prisma.department.count({ where: { isActive: true } }),
        prisma.department.groupBy({
          by: ['level'],
          _count: { level: true },
          orderBy: { level: 'asc' },
        }),
        prisma.userDepartment.count(),
      ]);

      return {
        totalDepartments,
        activeDepartments,
        inactiveDepartments: totalDepartments - activeDepartments,
        totalUsers,
        departmentsByLevel: departmentsByLevel.map(item => ({
          level: item.level,
          count: item._count.level,
        })),
      };
    } catch (error) {
      logger.error('獲取部門統計失敗:', error);
      throw error;
    }
  }

  /**
   * 檢查部門B是否是部門A的子孫部門
   */
  private async isDescendant(ancestorId: string, descendantId: string): Promise<boolean> {
    const descendant = await prisma.department.findUnique({
      where: { id: descendantId },
    });

    if (!descendant || !descendant.parentId) {
      return false;
    }

    if (descendant.parentId === ancestorId) {
      return true;
    }

    return this.isDescendant(ancestorId, descendant.parentId);
  }

  /**
   * 更新子部門的層級
   */
  private async updateChildrenLevels(parentId: string, parentLevel: number): Promise<void> {
    const children = await prisma.department.findMany({
      where: { parentId },
    });

    for (const child of children) {
      await prisma.department.update({
        where: { id: child.id },
        data: { level: parentLevel + 1 },
      });

      // 遞歸更新子部門的子部門
      await this.updateChildrenLevels(child.id, parentLevel + 1);
    }
  }

  /**
   * 獲取所有子孫部門ID
   */
  private async getDescendantIds(departmentId: string): Promise<string[]> {
    const children = await prisma.department.findMany({
      where: { parentId: departmentId },
      select: { id: true },
    });

    let ids: string[] = [];
    for (const child of children) {
      ids.push(child.id);
      const childIds = await this.getDescendantIds(child.id);
      ids = ids.concat(childIds);
    }

    return ids;
  }

  /**
   * 添加部門權限
   */
  async addDepartmentPermission(input: CreateDepartmentPermissionInput): Promise<any> {
    try {
      const permission = await prisma.departmentPermission.create({
        data: input,
      });

      logger.info(`添加部門權限成功: 部門 ${input.departmentId} - ${input.permission}`);
      return permission;
    } catch (error) {
      logger.error('添加部門權限失敗:', error);
      throw error;
    }
  }

  /**
   * 獲取部門權限
   */
  async getDepartmentPermissions(departmentId: string) {
    try {
      return await prisma.departmentPermission.findMany({
        where: { departmentId },
      });
    } catch (error) {
      logger.error('獲取部門權限失敗:', error);
      throw error;
    }
  }
}

export const departmentService = new DepartmentService();

