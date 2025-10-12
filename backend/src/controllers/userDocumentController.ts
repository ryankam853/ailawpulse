// 用戶文件管理控制器
import { Request, Response } from 'express';
import fs from 'fs/promises';
import { userDocumentService } from '../services/userDocumentService';

// 上傳用戶文件
export const uploadUserDocument = async (req: Request, res: Response) => {
  try {
    console.log('開始處理用戶文件上傳請求');
    console.log('請求體:', req.body);
    console.log('文件信息:', req.file);

    const {
      title,
      description,
      type,
      userId,
      uploadedById
    } = req.body;

    const file = req.file;
    if (!file) {
      console.log('錯誤: 沒有上傳文件');
      return res.status(400).json({ 
        success: false,
        error: { message: '請上傳文件' }
      });
    }

    // 檢查權限：只有用戶本人或管理員可以上傳
    const currentUser = (req as any).user;
    if (currentUser.id !== userId && currentUser.role !== 'ADMIN') {
      console.log('錯誤: 無權限上傳此用戶的文件');
      // 刪除已上傳的文件
      try {
        await fs.unlink(file.path);
      } catch (unlinkError) {
        console.log('刪除文件時出錯:', unlinkError);
      }
      return res.status(403).json({ 
        success: false,
        error: { message: '無權限上傳此用戶的文件' }
      });
    }

    const userDocument = await userDocumentService.uploadUserDocument(
      { title, description, type, userId, uploadedById },
      file
    );

    console.log('用戶文件創建成功:', userDocument.id);
    res.status(201).json({
      success: true,
      data: userDocument
    });
  } catch (error) {
    console.error('創建用戶文件失敗:', error);
    
    // 如果有文件，嘗試刪除
    if (req.file) {
      try {
        await fs.unlink(req.file.path);
        console.log('已清理上傳的文件');
      } catch (unlinkError) {
        console.error('清理文件時出錯:', unlinkError);
      }
    }
    
    res.status(500).json({ 
      success: false,
      error: {
        message: '創建用戶文件失敗',
        details: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined
      }
    });
  }
};

// 獲取用戶文件列表
export const getUserDocuments = async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10, search, type, userId, sortBy, sortOrder } = req.query;
    const currentUser = (req as any).user;

    // 檢查權限：只有用戶本人或管理員可以查看
    if (userId && currentUser.id !== userId && currentUser.role !== 'ADMIN') {
      return res.status(403).json({ 
        success: false,
        error: { message: '無權限查看此用戶的文件' }
      });
    }

    const result = await userDocumentService.getUserDocuments({
      page: Number(page),
      limit: Number(limit),
      search: search as string,
      type: type as string,
      userId: userId as string,
      sortBy: sortBy as string,
      sortOrder: sortOrder as 'asc' | 'desc'
    });

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('獲取用戶文件列表失敗:', error);
    res.status(500).json({ 
      success: false,
      error: { message: '獲取用戶文件列表失敗' }
    });
  }
};

// 獲取用戶文件詳情
export const getUserDocumentById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const currentUser = (req as any).user;

    const document = await userDocumentService.getUserDocumentById(id);

    if (!document) {
      return res.status(404).json({ 
        success: false,
        error: { message: '用戶文件不存在' }
      });
    }

    // 檢查權限：只有用戶本人或管理員可以查看
    if (currentUser.id !== document.userId && currentUser.role !== 'ADMIN') {
      return res.status(403).json({ 
        success: false,
        error: { message: '無權限查看此文件' }
      });
    }

    res.json({
      success: true,
      data: document
    });
  } catch (error) {
    console.error('獲取用戶文件詳情失敗:', error);
    res.status(500).json({ 
      success: false,
      error: { message: '獲取用戶文件詳情失敗' }
    });
  }
};

// 下載用戶文件
export const downloadUserDocument = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const currentUser = (req as any).user;

    const document = await userDocumentService.getUserDocumentById(id);

    if (!document) {
      return res.status(404).json({ 
        success: false,
        error: { message: '用戶文件不存在' }
      });
    }

    // 檢查權限：只有用戶本人或管理員可以下載
    if (currentUser.id !== document.userId && currentUser.role !== 'ADMIN') {
      return res.status(403).json({ 
        success: false,
        error: { message: '無權限下載此文件' }
      });
    }

    const fileBuffer = await userDocumentService.downloadUserDocument(id);
    
    // 處理中文檔名
    const encodedFileName = encodeURIComponent(document.fileName);
    
    // 設置正確的響應標頭
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodedFileName}`);
    res.setHeader('Content-Length', fileBuffer.length);
    
    res.send(fileBuffer);
  } catch (error) {
    console.error('下載用戶文件失敗:', error);
    res.status(500).json({ 
      success: false,
      error: { message: '下載用戶文件失敗' }
    });
  }
};

// 更新用戶文件信息
export const updateUserDocument = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, description, type } = req.body;
    const currentUser = (req as any).user;

    const document = await userDocumentService.getUserDocumentById(id);

    if (!document) {
      return res.status(404).json({ 
        success: false,
        error: { message: '用戶文件不存在' }
      });
    }

    // 檢查權限：只有用戶本人或管理員可以更新
    if (currentUser.id !== document.userId && currentUser.role !== 'ADMIN') {
      return res.status(403).json({ 
        success: false,
        error: { message: '無權限更新此文件' }
      });
    }

    const updatedDocument = await userDocumentService.updateUserDocument(id, {
      title,
      description,
      type
    });

    res.json({
      success: true,
      data: updatedDocument
    });
  } catch (error) {
    console.error('更新用戶文件失敗:', error);
    res.status(500).json({ 
      success: false,
      error: { message: '更新用戶文件失敗' }
    });
  }
};

// 刪除用戶文件
export const deleteUserDocument = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const currentUser = (req as any).user;

    const document = await userDocumentService.getUserDocumentById(id);

    if (!document) {
      return res.status(404).json({ 
        success: false,
        error: { message: '用戶文件不存在' }
      });
    }

    // 檢查權限：只有用戶本人或管理員可以刪除
    if (currentUser.id !== document.userId && currentUser.role !== 'ADMIN') {
      return res.status(403).json({ 
        success: false,
        error: { message: '無權限刪除此文件' }
      });
    }

    await userDocumentService.deleteUserDocument(id);

    res.json({
      success: true,
      data: { message: '用戶文件刪除成功' }
    });
  } catch (error) {
    console.error('刪除用戶文件失敗:', error);
    res.status(500).json({ 
      success: false,
      error: { message: '刪除用戶文件失敗' }
    });
  }
};

// 預覽用戶文件
export const previewUserDocument = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const currentUser = (req as any).user;

    const document = await userDocumentService.getUserDocumentById(id);

    if (!document) {
      return res.status(404).json({ 
        success: false,
        error: { message: '用戶文件不存在' }
      });
    }

    // 檢查權限：只有用戶本人或管理員可以預覽
    if (currentUser.id !== document.userId && currentUser.role !== 'ADMIN') {
      return res.status(403).json({ 
        success: false,
        error: { message: '無權限預覽此文件' }
      });
    }

    const fileBuffer = await userDocumentService.downloadUserDocument(id);
    
    // 設置正確的響應標頭用於預覽
    res.setHeader('Content-Type', document.fileType);
    res.setHeader('Content-Length', fileBuffer.length);
    
    res.send(fileBuffer);
  } catch (error) {
    console.error('預覽用戶文件失敗:', error);
    res.status(500).json({ 
      success: false,
      error: { message: '預覽用戶文件失敗' }
    });
  }
};
