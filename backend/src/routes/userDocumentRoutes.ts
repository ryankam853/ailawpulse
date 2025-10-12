// 用戶文件管理路由
import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import {
  uploadUserDocument,
  getUserDocuments,
  getUserDocumentById,
  downloadUserDocument,
  updateUserDocument,
  deleteUserDocument,
  previewUserDocument
} from '../controllers/userDocumentController';
import { authenticateToken } from '../middlewares/auth';
import { logActivity } from '../middlewares/activityLogMiddleware';
import { LogAction, LogModule } from '@prisma/client';

const router = Router();

// 配置用戶文件上傳存儲
const userDocumentStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const userId = req.body.userId;
    if (!userId) {
      return cb(new Error('用戶ID不能為空'), '');
    }
    
    // 用戶文件存儲在獨立目錄
    const uploadDir = path.join(process.env.UPLOAD_DIR || 'uploads', 'user-documents', userId);
    
    // 確保目錄存在
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // 簡化檔名處理，避免編碼問題
    console.log('用戶文件原始檔名:', file.originalname);
    console.log('MIME 類型:', file.mimetype);
    
    // 從 MIME 類型推斷副檔名
    const mimeToExt: { [key: string]: string } = {
      'application/pdf': '.pdf',
      'application/msword': '.doc',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
      'application/vnd.ms-excel': '.xls',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
      'text/plain': '.txt',
      'image/jpeg': '.jpg',
      'image/png': '.png',
      'image/gif': '.gif'
    };
    
    const ext = mimeToExt[file.mimetype] || path.extname(file.originalname) || '.bin';
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    
    // 使用安全的檔名格式：用戶文件-時間戳-隨機數-副檔名
    const finalName = `user-doc-${uniqueSuffix}${ext}`;
    console.log('用戶文件生成檔名:', finalName);
    cb(null, finalName);
  }
});

const userDocumentUpload = multer({
  storage: userDocumentStorage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760') // 10MB
  },
  fileFilter: (req, file, cb) => {
    console.log('用戶文件原始檔名:', file.originalname);
    console.log('MIME 類型:', file.mimetype);
    
    // 允許常見的文件類型
    const allowedMimes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/plain',
      'image/jpeg',
      'image/png',
      'image/gif'
    ];
    
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`不支援的文件類型: ${file.mimetype}`));
    }
  }
});

// 所有用戶文件相關路由都需要認證
router.use(authenticateToken);

// 用戶文件路由
router.post('/', 
  userDocumentUpload.single('file'),
  logActivity(LogAction.UPLOAD, LogModule.DOCUMENT, '上傳用戶文件'), 
  uploadUserDocument
);

router.get('/', getUserDocuments);

router.get('/:id', getUserDocumentById);

router.get('/:id/download', 
  logActivity(LogAction.DOWNLOAD, LogModule.DOCUMENT, '下載用戶文件'),
  downloadUserDocument
);

router.get('/:id/preview', 
  logActivity(LogAction.CREATE, LogModule.DOCUMENT, '預覽用戶文件'),
  previewUserDocument
);

router.put('/:id', 
  logActivity(LogAction.UPDATE, LogModule.DOCUMENT, '更新用戶文件'), 
  updateUserDocument
);

router.delete('/:id', 
  logActivity(LogAction.DELETE, LogModule.DOCUMENT, '刪除用戶文件'), 
  deleteUserDocument
);

export const userDocumentRoutes = router;
