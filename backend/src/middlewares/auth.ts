import { Request, Response, NextFunction } from 'express';
import * as jwt from 'jsonwebtoken';
import { Role } from '@prisma/client';
import { prisma } from '../utils/prisma';

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is not set');
}

interface JwtPayload {
  userId: string;
  role: string;
  iat: number;
  exp: number;
}

// 擴展 Request 類型以包含用戶信息
declare global {
  namespace Express {
    interface Request {
      user?: {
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
    }
  }
}

// 導出 AuthenticatedRequest 接口
export interface AuthenticatedRequest extends Request {
  user?: {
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
}

export const authenticateToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers['authorization'];
    
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ 
        success: false,
        error: {
          code: 'AUTHENTICATION_ERROR',
          message: '未提供認證令牌',
          timestamp: new Date().toISOString()
        },
        timestamp: new Date().toISOString()
      });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error('JWT_SECRET is not defined');
    }

    const decoded = jwt.verify(token, secret) as JwtPayload;

    if (!decoded || !decoded.userId) {
      throw new Error('Invalid token payload');
    }
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId }
    });

    if (!user) {
      return res.status(401).json({ 
        success: false,
        error: {
          code: 'AUTHENTICATION_ERROR',
          message: '用戶不存在',
          timestamp: new Date().toISOString()
        },
        timestamp: new Date().toISOString()
      });
    }
    
    // 將完整的用戶信息添加到請求對象中
    req.user = {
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
    
    next();
  } catch (error) {
    return res.status(401).json({ 
      success: false,
      error: {
        code: 'AUTHENTICATION_ERROR',
        message: '無效的認證令牌',
        timestamp: new Date().toISOString()
      },
      timestamp: new Date().toISOString()
    });
  }
}; 

// 檢查管理員權限的中間件
export const requireAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: '未認證' });
    }

    if (req.user.role !== Role.ADMIN) {
      return res.status(403).json({ message: '需要管理員權限' });
    }

    next();
  } catch (error) {
    console.error('權限檢查失敗:', error);
    return res.status(500).json({ message: '權限檢查失敗' });
  }
};


