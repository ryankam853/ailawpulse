// 用戶服務實現
import { User, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { prisma } from '../utils/prisma';
import { logger } from '../utils/logger';
import { createError, ErrorCode } from '../middlewares/errorHandler';
import { CreateUserInput, UpdateUserInput, UserQueryParams, UserStats } from '../types/services';
import { ICacheService, InMemoryCacheService, CacheKeyGenerator, CacheInvalidator } from './cacheService';
import { PrismaQueryAnalyzer, analyzeQuery } from '../utils/queryAnalyzer';

// 定義用戶選擇類型
type UserSelect = {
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

type LawyerSelect = {
  id: string;
  username: string;
  name: string;
  email: string | null;
  role: Role;
  isLawyer: boolean;
  lawyerId: string | null;
};

type UserSearchSelect = {
  id: string;
  username: string;
  name: string;
  email: string | null;
  role: Role;
  isLawyer: boolean;
};

// 緩存服務接口


// 用戶服務接口
export interface IUserService {
  createUser(data: CreateUserInput): Promise<User>;
  getUserById(id: string): Promise<User | null>;
  updateUser(id: string, data: UpdateUserInput): Promise<User>;
  deleteUser(id: string): Promise<User>;
  getAllUsers(params: UserQueryParams): Promise<{ users: UserSelect[]; total: number; page: number; limit: number; totalPages: number }>;
  getLawyers(): Promise<LawyerSelect[]>;
  checkUserExists(username: string, email?: string): Promise<boolean>;
  searchUsers(query: string): Promise<UserSearchSelect[]>;
  getUsersByRole(role: Role): Promise<UserSearchSelect[]>;
  updateUserPassword(id: string, currentPassword: string, newPassword: string): Promise<void>;
  getUserStats(): Promise<UserStats>;
  clearUserCache(userId?: string): void;
}

const CACHE_TTL = 300000; // 5分鐘

export class UserService implements IUserService {
  private cache: ICacheService;
  private queryAnalyzer: PrismaQueryAnalyzer;

  constructor(cacheService?: ICacheService) {
    this.cache = cacheService || new InMemoryCacheService();
    this.queryAnalyzer = new PrismaQueryAnalyzer();
  }

  async createUser(data: CreateUserInput): Promise<User> {
    try {
      // 檢查用戶名是否已存在
      const existingUser = await prisma.user.findUnique({
        where: { username: data.username }
      });

      if (existingUser) {
        throw createError.businessRuleViolation('用戶名已存在');
      }

      // 檢查郵箱是否已存在（如果提供）
      if (data.email) {
        const existingEmail = await prisma.user.findUnique({
          where: { email: data.email }
        });

        if (existingEmail) {
          throw createError.businessRuleViolation('郵箱已被使用');
        }
      }

      // 加密密碼
      const hashedPassword = await bcrypt.hash(data.password, 12);

      // 創建用戶
      const user = await prisma.user.create({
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
      // await CacheInvalidator.invalidateUser(user.id);

      logger.info('User created successfully', { userId: user.id, username: user.username });
      return user;
    } catch (error) {
      logger.error('Failed to create user:', error);
      throw error;
    }
  }

  async getUserById(id: string): Promise<User | null> {
          // 簡化實現，暫時移除緩存
      const user = await prisma.user.findUnique({
        where: { id }
      });

      return user;
  }

  async updateUser(id: string, data: UpdateUserInput): Promise<User> {
    try {
      // 檢查用戶是否存在
      const existingUser = await prisma.user.findUnique({
        where: { id }
      });

      if (!existingUser) {
        throw createError.notFound('用戶不存在');
      }

      // 檢查用戶名是否已被其他用戶使用（如果更新用戶名）
      if (data.username && data.username !== existingUser.username) {
        const existingUsername = await prisma.user.findUnique({
          where: { username: data.username }
        });

        if (existingUsername) {
          throw createError.businessRuleViolation('用戶名已被其他用戶使用');
        }
      }

      // 檢查郵箱是否已被其他用戶使用（如果更新郵箱）
      if (data.email && data.email !== existingUser.email) {
        const existingEmail = await prisma.user.findUnique({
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
      const updatedUser = await prisma.user.update({
        where: { id },
        data: updateData
      });

      // 清除相關緩存
      this.cache.delete(`user:${id}`);
      this.cache.clearByPrefix('users:');

      logger.info('User updated successfully', { userId: id });
      return updatedUser;
    } catch (error) {
      logger.error('Failed to update user:', error);
      throw error;
    }
  }

  async deleteUser(id: string): Promise<User> {
    try {
      // 檢查用戶是否存在
      const existingUser = await prisma.user.findUnique({
        where: { id }
      });

      if (!existingUser) {
        throw createError.notFound('用戶不存在');
      }

      // 檢查是否為最後一個管理員
      if (existingUser.role === 'ADMIN') {
        const adminCount = await prisma.user.count({
          where: { role: 'ADMIN' }
        });

        if (adminCount <= 1) {
          throw createError.businessRuleViolation('不能刪除最後一個管理員');
        }
      }

      // 刪除用戶
      const deletedUser = await prisma.user.delete({
        where: { id }
      });

      // 清除相關緩存
      this.cache.delete(`user:${id}`);
      this.cache.clearByPrefix('users:');

      logger.info('User deleted successfully', { userId: id, username: deletedUser.username });
      return deletedUser;
    } catch (error) {
      logger.error('Failed to delete user:', error);
      throw error;
    }
  }

  async getAllUsers(params: UserQueryParams = {}): Promise<{ users: UserSelect[]; total: number; page: number; limit: number; totalPages: number }> {
    try {
      const { page = 1, limit = 10, search, role, isLawyer } = params;
      const skip = (page - 1) * limit;

      // 構建緩存鍵（不包含 isLawyer 參數，避免緩存問題）
      const cacheKey = `users:${JSON.stringify({ page, limit, search, role })}`;
      const cached = await this.cache.getObject<{ users: UserSelect[]; total: number; page: number; limit: number; totalPages: number }>(cacheKey);
      
      if (cached) {
        return cached;
      }

      // 構建查詢條件
      const where: any = {};
      
      if (search) {
        where.OR = [
          { username: { contains: search, mode: 'insensitive' as any } },
          { name: { contains: search, mode: 'insensitive' as any } },
          { email: { contains: search, mode: 'insensitive' as any } }
        ];
      }

      if (role) {
        where.role = role;
      }

      // 臨時修復：不處理 isLawyer 過濾條件
      // if (isLawyer !== undefined) {
      //   where.isLawyer = isLawyer;
      // }

      // 並行執行查詢和計數
      const [users, total] = await Promise.all([
        prisma.user.findMany({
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
        prisma.user.count({ where })
      ]);

      const result = {
        users: users as UserSelect[],
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      };

      // 設置緩存
      this.cache.setObject(cacheKey, result, CACHE_TTL);

      return result;
    } catch (error) {
      logger.error('Failed to get all users:', error);
      throw error;
    }
  }

  async getLawyers(): Promise<LawyerSelect[]> {
    try {
      const cacheKey = 'users:lawyers';
      const cached = await this.cache.getObject<LawyerSelect[]>(cacheKey);
      
      if (cached) {
        return cached;
      }

      const lawyers = await prisma.user.findMany({
        where: { isLawyer: true },
        select: {
          id: true,
          username: true,
          name: true,
          email: true,
          role: true,
          isLawyer: true,
          lawyerId: true
        },
        orderBy: { name: 'asc' }
      });

      const result = lawyers as LawyerSelect[];
      await this.cache.setObject(cacheKey, result, CACHE_TTL);
      return result;
    } catch (error) {
      logger.error('Failed to get lawyers:', error);
      throw error;
    }
  }

  async checkUserExists(username: string, email?: string): Promise<boolean> {
    try {
      const where: any = { username };
      
      if (email) {
        where.OR = [{ username }, { email }];
      }

      const count = await prisma.user.count({ where });
      return count > 0;
    } catch (error) {
      logger.error('Failed to check user existence:', error);
      throw error;
    }
  }

  async searchUsers(query: string): Promise<UserSearchSelect[]> {
    try {
      // 限制查詢長度防止 DoS 攻擊
      if (query.length > 100) {
        throw createError.validationError('查詢字符串過長');
      }

      const users = await prisma.user.findMany({
        where: {
          OR: [
            { username: { contains: query, mode: 'insensitive' as any } },
            { name: { contains: query, mode: 'insensitive' as any } },
            { email: { contains: query, mode: 'insensitive' as any } }
          ]
        },
        select: {
          id: true,
          username: true,
          name: true,
          email: true,
          role: true,
          isLawyer: true
        },
        take: 50, // 限制結果數量
        orderBy: { name: 'asc' }
      });

      return users as UserSearchSelect[];
    } catch (error) {
      logger.error('Failed to search users:', error);
      throw error;
    }
  }

  async getUsersByRole(role: Role): Promise<UserSearchSelect[]> {
    try {
    const cacheKey = `users:role:${role}`;
    const cached = await this.cache.getObject<UserSearchSelect[]>(cacheKey);
    
    if (cached) {
      return cached;
    }

      const users = await prisma.user.findMany({
        where: { role },
        select: {
          id: true,
          username: true,
          name: true,
          email: true,
          role: true,
          isLawyer: true
        },
        orderBy: { name: 'asc' }
      });

      const result = users as UserSearchSelect[];
      await this.cache.setObject(cacheKey, result, CACHE_TTL);
      return result;
    } catch (error) {
      logger.error('Failed to get users by role:', error);
      throw error;
    }
  }

  async updateUserPassword(id: string, currentPassword: string, newPassword: string): Promise<void> {
    try {
      const user = await prisma.user.findUnique({
        where: { id }
      });

      if (!user) {
        throw createError.notFound('用戶不存在');
      }

      // 驗證當前密碼
      const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
      if (!isPasswordValid) {
        throw createError.validationError('當前密碼錯誤');
      }

      // 加密新密碼
      const hashedPassword = await bcrypt.hash(newPassword, 12);

      // 更新密碼
      await prisma.user.update({
        where: { id },
        data: { password: hashedPassword }
      });

      // 清除相關緩存
      this.cache.delete(`user:${id}`);

      logger.info('User password updated successfully', { userId: id });
    } catch (error) {
      logger.error('Failed to update user password:', error);
      throw error;
    }
  }

  async getUserStats(): Promise<UserStats> {
    try {
    const cacheKey = 'users:stats';
    const cached = await this.cache.getObject<UserStats>(cacheKey);
    
    if (cached) {
      return cached;
    }

      const [totalUsers, adminCount, lawyerCount, staffCount] = await Promise.all([
        prisma.user.count(),
        prisma.user.count({ where: { role: 'ADMIN' } }),
        prisma.user.count({ where: { isLawyer: true } }),
        prisma.user.count({ where: { role: 'STAFF' } })
      ]);

      const stats: UserStats = {
        total: totalUsers,
        admin: adminCount,
        lawyer: lawyerCount,
        staff: staffCount,
        active: totalUsers, // 簡化統計，實際可能需要更複雜的邏輯
        inactive: 0
      };

      await this.cache.setObject(cacheKey, stats, CACHE_TTL);
      return stats;
    } catch (error) {
      logger.error('Failed to get user stats:', error);
      throw error;
    }
  }

  // 清除用戶相關緩存
  clearUserCache(userId?: string): void {
    if (userId) {
      this.cache.delete(`user:${userId}`);
    }
    this.cache.clearByPrefix('users:');
  }
}

// 導出服務實例
export const userService = new UserService();
