// 優化版用戶服務 - 集成緩存和性能監控
import { PrismaClient, User, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { prisma } from '../utils/prisma';
import { logger } from '../utils/logger';
import { createError } from '../middlewares/errorHandler';
import { CreateUserInput, UpdateUserInput, UserQueryParams, UserStats } from '../types/services';
import { ICacheService, InMemoryCacheService, CacheKeyGenerator, CacheInvalidator } from './cacheService';
import { PrismaQueryAnalyzer, analyzeQuery } from '../utils/queryAnalyzer';

// 定義返回類型
type UserModel = {
  id: string;
  username: string;
  name: string;
  email: string | null;
  role: Role;
  isLawyer: boolean;
  lawyerId: string | null;
  createdAt: Date;
  updatedAt: Date;
};

type PaginatedUserResponse = {
  users: UserModel[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

/**
 * DEPRECATED: 請優先使用 userService。
 * 如需保留性能分析或緩存實驗功能，請將差異合併到 userService 並移除此檔。
 */
export class OptimizedUserService {
  private prisma: PrismaClient;
  private cache: ICacheService;
  private queryAnalyzer: PrismaQueryAnalyzer;

  constructor(prismaClient?: PrismaClient, cacheService?: ICacheService) {
    this.prisma = prismaClient || prisma;
    this.cache = cacheService || new InMemoryCacheService();
    this.queryAnalyzer = new PrismaQueryAnalyzer();
  }

  // 創建用戶（優化版）
  async createUser(data: CreateUserInput): Promise<User> {
    return await this.queryAnalyzer.executeAndAnalyze(
      'OptimizedUserService.createUser',
      async () => {
        // 檢查用戶名是否已存在
        const existingUser = await this.prisma.user.findUnique({
          where: { username: data.username }
        });

        if (existingUser) {
          throw createError.businessRuleViolation('用戶名已存在');
        }

        // 檢查郵箱是否已存在（如果提供）
        if (data.email) {
          const existingEmail = await this.prisma.user.findUnique({
            where: { email: data.email }
          });

          if (existingEmail) {
            throw createError.businessRuleViolation('郵箱已被使用');
          }
        }

        // 加密密碼
        const hashedPassword = await bcrypt.hash(data.password, 10);

        // 創建用戶
        const user = await this.prisma.user.create({
          data: {
            username: data.username,
            password: hashedPassword,
            name: data.name,
            email: data.email,
            role: data.role as Role,
            isLawyer: data.isLawyer || false,
            birthDate: data.birthDate,
            contactAddress: data.contactAddress,
            phoneNumbers: data.phoneNumbers || [],
            idNumber: data.idNumber,
            idType: data.idType
          }
        });

        // 清除相關緩存
        await CacheInvalidator.invalidateUser(user.id);

        logger.info('User created successfully', { 
          userId: user.id, 
          username: user.username 
        });

        return user;
      },
      { username: data.username, role: data.role }
    );
  }

  // 獲取用戶（優化版）
  async getUserById(id: string): Promise<User | null> {
    return await this.queryAnalyzer.executeAndAnalyze(
      'OptimizedUserService.getUserById',
      async () => {
        const cacheKey = CacheKeyGenerator.user(id);
        
        // 嘗試從緩存獲取
        const cached = await this.cache.getObject<User>(cacheKey);
        if (cached) {
          return cached;
        }

        // 從數據庫查詢
        const user = await this.prisma.user.findUnique({
          where: { id }
        });

        // 緩存結果
        if (user) {
          await this.cache.setObject(cacheKey, user, 600); // 10分鐘緩存
        }

        return user;
      },
      { userId: id }
    );
  }

  // 更新用戶（優化版）
  async updateUser(id: string, data: UpdateUserInput): Promise<User> {
    return await this.queryAnalyzer.executeAndAnalyze(
      'OptimizedUserService.updateUser',
      async () => {
        // 檢查用戶是否存在
        const existingUser = await this.prisma.user.findUnique({
          where: { id }
        });

        if (!existingUser) {
          throw createError.notFound('用戶不存在');
        }

        // 檢查用戶名重複
        if (data.username && data.username !== existingUser.username) {
          const existingUsername = await this.prisma.user.findUnique({
            where: { username: data.username }
          });

          if (existingUsername) {
            throw createError.businessRuleViolation('用戶名已被其他用戶使用');
          }
        }

        // 檢查郵箱重複
        if (data.email && data.email !== existingUser.email) {
          const existingEmail = await this.prisma.user.findUnique({
            where: { email: data.email }
          });

          if (existingEmail) {
            throw createError.businessRuleViolation('郵箱已被其他用戶使用');
          }
        }

        // 準備更新數據
        const updateData: any = {};
        if (data.username !== undefined) updateData.username = data.username;
        if (data.name !== undefined) updateData.name = data.name;
        if (data.email !== undefined) updateData.email = data.email;
        if (data.role !== undefined) updateData.role = data.role as Role;
        if (data.isLawyer !== undefined) updateData.isLawyer = data.isLawyer;
        if (data.birthDate !== undefined) updateData.birthDate = data.birthDate;
        if (data.contactAddress !== undefined) updateData.contactAddress = data.contactAddress;
        if (data.phoneNumbers !== undefined) updateData.phoneNumbers = data.phoneNumbers;
        if (data.idNumber !== undefined) updateData.idNumber = data.idNumber;
        if (data.idType !== undefined) updateData.idType = data.idType;

        // 更新用戶
        const updatedUser = await this.prisma.user.update({
          where: { id },
          data: updateData
        });

        // 清除相關緩存
        await CacheInvalidator.invalidateUser(id);

        logger.info('User updated successfully', { userId: id });
        return updatedUser;
      },
      { userId: id, updateFields: Object.keys(data) }
    );
  }

  // 獲取所有用戶（優化版，帶分頁和緩存）
  async getAllUsers(params: UserQueryParams = {}): Promise<PaginatedUserResponse> {
    return await this.queryAnalyzer.executeAndAnalyze(
      'OptimizedUserService.getAllUsers',
      async () => {
        const { 
          page = 1, 
          limit = 10, 
          search, 
          role, 
          isLawyer 
        } = params;

        const cacheKey = CacheKeyGenerator.userList(page, limit, search, role);
        
        // 嘗試從緩存獲取
        const cached = await this.cache.getObject<PaginatedUserResponse>(cacheKey);
        if (cached) {
          return cached;
        }

        // 構建查詢條件
        const where: any = {};
        
        if (search) {
          where.OR = [
            { name: { contains: search, mode: 'insensitive' } },
            { username: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } }
          ];
        }
        
        if (role) {
          where.role = role;
        }
        
        // 臨時修復：不處理 isLawyer 過濾條件，顯示所有用戶
        // if (isLawyer !== undefined) {
        //   where.isLawyer = isLawyer;
        // }

        const skip = (page - 1) * limit;

        // 並行查詢總數和數據
        const [users, total] = await Promise.all([
          this.prisma.user.findMany({
            where,
            select: {
              id: true,
              username: true,
              name: true,
              email: true,
              role: true,
              isLawyer: true,
              lawyerId: true,
              createdAt: true,
              updatedAt: true
            },
            skip,
            take: limit,
            orderBy: { createdAt: 'desc' }
          }),
          this.prisma.user.count({ where })
        ]);

        const totalPages = Math.ceil(total / limit);
        
        const result: PaginatedUserResponse = {
          users: users as UserModel[],
          total,
          page,
          limit,
          totalPages
        };

        // 緩存結果（5分鐘）
        await this.cache.setObject(cacheKey, result, 300);

        return result;
      },
      { 
        page: params.page || 1, 
        limit: params.limit || 10, 
        search: params.search, 
        role: params.role, 
        isLawyer: params.isLawyer 
      }
    );
  }

  // 獲取律師列表（優化版）
  async getLawyers(): Promise<UserModel[]> {
    return await this.queryAnalyzer.executeAndAnalyze(
      'OptimizedUserService.getLawyers',
      async () => {
        const cacheKey = CacheKeyGenerator.lawyers();
        
        // 嘗試從緩存獲取
        const cached = await this.cache.getObject<UserModel[]>(cacheKey);
        if (cached) {
          return cached;
        }

        // 從數據庫查詢律師
        const lawyers = await this.prisma.user.findMany({
          where: { isLawyer: true },
          select: {
            id: true,
            username: true,
            name: true,
            email: true,
            role: true,
            isLawyer: true,
            lawyerId: true,
            createdAt: true,
            updatedAt: true
          },
          orderBy: { name: 'asc' }
        });

        const result = lawyers as UserModel[];

        // 緩存結果（15分鐘）
        await this.cache.setObject(cacheKey, result, 900);

        return result;
      }
    );
  }

  // 獲取用戶統計（優化版）
  async getUserStats(): Promise<UserStats> {
    return await this.queryAnalyzer.executeAndAnalyze(
      'OptimizedUserService.getUserStats',
      async () => {
        const cacheKey = CacheKeyGenerator.userStats();
        
        // 嘗試從緩存獲取
        const cached = await this.cache.getObject<UserStats>(cacheKey);
        if (cached) {
          return cached;
        }

        // 並行查詢統計數據
        const [
          total,
          lawyers,
          activeUsers,
          adminCount,
          userCount,
          staffCount
        ] = await Promise.all([
          this.prisma.user.count(),
          this.prisma.user.count({ where: { isLawyer: true } }),
          this.prisma.user.count({ where: { updatedAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } }),
          this.prisma.user.count({ where: { role: 'ADMIN' } }),
          this.prisma.user.count({ where: { role: 'USER' } }),
          this.prisma.user.count({ where: { role: 'STAFF' } })
        ]);

        const stats: UserStats = {
          total,
          admin: adminCount,
          lawyer: lawyers,
          staff: staffCount,
          active: activeUsers,
          inactive: total - activeUsers
        };

        // 緩存結果（10分鐘）
        await this.cache.setObject(cacheKey, stats, 600);

        return stats;
      }
    );
  }

  // 搜索用戶（優化版）
  async searchUsers(query: string, limit: number = 20): Promise<UserModel[]> {
    return await this.queryAnalyzer.executeAndAnalyze(
      'OptimizedUserService.searchUsers',
      async () => {
        if (!query || query.trim().length < 2) {
          return [];
        }

        const searchQuery = query.trim();
        const cacheKey = `user:search:${searchQuery}:${limit}`;
        
        // 嘗試從緩存獲取
        const cached = await this.cache.getObject<UserModel[]>(cacheKey);
        if (cached) {
          return cached;
        }

        // 執行搜索查詢
        const users = await this.prisma.user.findMany({
          where: {
            OR: [
              { name: { contains: searchQuery, mode: 'insensitive' } },
              { username: { contains: searchQuery, mode: 'insensitive' } },
              { email: { contains: searchQuery, mode: 'insensitive' } }
            ]
          },
          select: {
            id: true,
            username: true,
            name: true,
            email: true,
            role: true,
            isLawyer: true,
            lawyerId: true,
            createdAt: true,
            updatedAt: true
          },
          take: limit,
          orderBy: { name: 'asc' }
        });

        const result = users as UserModel[];

        // 緩存搜索結果（3分鐘）
        await this.cache.setObject(cacheKey, result, 180);

        return result;
      },
      { query, limit }
    );
  }

  // 檢查用戶是否存在
  async checkUserExists(username: string, email?: string): Promise<boolean> {
    const where: any = {
      OR: [{ username }]
    };

    if (email) {
      where.OR.push({ email });
    }

    const user = await this.prisma.user.findFirst({ where });
    return !!user;
  }

  // 更新用戶密碼
  async updateUserPassword(id: string, currentPassword: string, newPassword: string): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { id }
    });

    if (!user) {
      throw createError.notFound('用戶不存在');
    }

    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isCurrentPasswordValid) {
      throw createError.validationError('當前密碼錯誤');
    }

    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    await this.prisma.user.update({
      where: { id },
      data: { password: hashedNewPassword }
    });

    // 清除用戶緩存
    await CacheInvalidator.invalidateUser(id);

    logger.info('User password updated successfully', { userId: id });
  }

  // 刪除用戶
  async deleteUser(id: string): Promise<User> {
    return await this.queryAnalyzer.executeAndAnalyze(
      'OptimizedUserService.deleteUser',
      async () => {
        // 檢查是否是最後一個管理員
        const adminCount = await this.prisma.user.count({
          where: { role: 'ADMIN' }
        });

        const userToDelete = await this.prisma.user.findUnique({
          where: { id }
        });

        if (!userToDelete) {
          throw createError.notFound('用戶不存在');
        }

        if (userToDelete.role === 'ADMIN' && adminCount <= 1) {
          throw createError.businessRuleViolation('不能刪除最後一個管理員');
        }

        // 檢查是否有關聯的案件
        const caseCount = await this.prisma.case.count({
          where: { lawyerId: id }
        });

        if (caseCount > 0) {
          throw createError.businessRuleViolation('無法刪除有關聯案件的用戶');
        }

        // 刪除用戶
        const deletedUser = await this.prisma.user.delete({
          where: { id }
        });

        // 清除相關緩存
        await CacheInvalidator.invalidateUser(id);

        logger.info('User deleted successfully', { 
          userId: id, 
          username: deletedUser.username 
        });

        return deletedUser;
      },
      { userId: id }
    );
  }

  // 獲取性能指標
  async getPerformanceMetrics(): Promise<any> {
    return this.queryAnalyzer.exportMetrics();
  }

  // 生成優化報告
  async generateOptimizationReport(): Promise<any> {
    return await this.queryAnalyzer.generateOptimizationReport();
  }

  // 清理舊的緩存和指標
  async cleanup(): Promise<void> {
    await this.cache.clear();
    this.queryAnalyzer.cleanup();
    logger.info('OptimizedUserService cleanup completed');
  }
}

// 創建優化的用戶服務實例
export const optimizedUserService = new OptimizedUserService();
