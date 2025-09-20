import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../utils/prisma';
import { logger } from '../utils/logger';
import { createActivityLog } from '../services/activityLogService';
import { LogAction, LogModule, LogStatus } from '../types/database';
import { AppError, ErrorCode, createError } from '../middlewares/errorHandler';

// 用戶登入
export const login = async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      throw createError.validationError('用戶名和密碼不能為空');
    }

    // 查找用戶
    const user = await prisma.user.findUnique({
      where: { username }
    });

    if (!user) {
      await createActivityLog({
        action: LogAction.LOGIN,
        module: LogModule.AUTH,
        description: `登入失敗: 用戶名 ${username} 不存在`,
        status: LogStatus.FAILED,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      throw createError.unauthorized('用戶名或密碼錯誤');
    }

    // 驗證密碼
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      await createActivityLog({
        action: LogAction.LOGIN,
        module: LogModule.AUTH,
        description: `登入失敗: 用戶 ${username} 密碼錯誤`,
        status: LogStatus.FAILED,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      throw createError.unauthorized('用戶名或密碼錯誤');
    }

    // 檢查用戶狀態
    // 注意：User 模型目前沒有 isActive 字段，如需要可在未來添加
    // if (!user.isActive) {
    //   await createActivityLog({
    //     action: LogAction.LOGIN,
    //     module: LogModule.AUTH,
    //     description: `登入失敗: 用戶 ${username} 帳號已被停用`,
    //     status: LogStatus.FAILED,
    //     ipAddress: req.ip,
    //     userAgent: req.get('User-Agent')
    //   });
    //   throw createError.forbidden('帳號已被停用');
    // }

    // 生成 JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        username: user.username,
        role: user.role
      },
      process.env.JWT_SECRET!,
      { expiresIn: '24h' }
    );

    // 記錄成功登入
    await createActivityLog({
      action: LogAction.LOGIN,
      module: LogModule.AUTH,
      description: `用戶 ${username} 登入成功`,
      status: LogStatus.SUCCESS,
      userId: user.id,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    // 返回用戶信息和 token
    const userResponse = {
      id: user.id,
      username: user.username,
      name: user.name,
      email: user.email,
      role: user.role,
      isLawyer: user.isLawyer,
      lawyerId: user.lawyerId,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };

    return res.status(200).json({
      success: true,
      data: {
        user: userResponse,
        token
      },
      message: '登入成功',
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    // 記錄活動日誌
    await createActivityLog({
      action: LogAction.LOGIN,
      module: LogModule.AUTH,
      description: '登入過程中發生錯誤',
      status: LogStatus.FAILED,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    // 重新拋出錯誤，讓統一錯誤處理中間件處理
    throw error;
  }
};

// 獲取當前用戶信息
export const getCurrentUser = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      throw createError.unauthorized('未認證');
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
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
      }
    });

    if (!user) {
      throw createError.notFound('用戶不存在');
    }

    return res.status(200).json({
      success: true,
      data: user,
      message: '獲取用戶信息成功',
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    // 重新拋出錯誤，讓統一錯誤處理中間件處理
    throw error;
  }
};
