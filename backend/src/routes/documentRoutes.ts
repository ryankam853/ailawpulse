import { Router } from 'express';
import multer from 'multer';
import { validateRequest, documentValidationSchemas, validateFileUpload } from '../middlewares/validation';
import path from 'path';
import {
  createDocument,
  getDocuments,
  getDocumentById,
  downloadDocument,
  updateDocument,
  deleteDocument,
  getDocumentTypeStats,
  getDocumentStats
} from '../controllers/documentController';
import { authenticateToken } from '../middlewares/auth';
import { logActivity } from '../middlewares/activityLogMiddleware';
import { LogAction, LogModule } from '@prisma/client';

const router = Router();

// 配置文件上傳
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = process.env.UPLOAD_DIR || 'uploads';
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // 簡化檔名處理，避免編碼問題
    console.log('原始檔名:', file.originalname);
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
    
    // 使用安全的檔名格式：時間戳-隨機數-副檔名
    const finalName = `file-${uniqueSuffix}${ext}`;
    console.log('生成檔名:', finalName);
    cb(null, finalName);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760') // 增加到 10MB
  },
  fileFilter: (req, file, cb) => {
    // 簡化檔名處理，避免編碼問題
    console.log('原始檔名:', file.originalname);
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

// 所有文檔相關路由都需要認證
router.use(authenticateToken);

// 文檔路由
router.post('/', 
  upload.single('file'),
  validateFileUpload(['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain', 'image/jpeg', 'image/png'], 10 * 1024 * 1024),
  validateRequest(documentValidationSchemas.create),
  logActivity(LogAction.UPLOAD, LogModule.DOCUMENT, '上傳文件'), 
  createDocument
);
router.get('/', getDocuments);
router.get('/:id', getDocumentById);
router.get('/:id/download', downloadDocument);
router.put('/:id', 
  validateRequest(documentValidationSchemas.update),
  logActivity(LogAction.UPDATE, LogModule.DOCUMENT, '更新文件'), 
  updateDocument
);
router.delete('/:id', logActivity(LogAction.DELETE, LogModule.DOCUMENT, '刪除文件'), deleteDocument);
router.get('/stats/type', getDocumentTypeStats);
router.get('/stats', logActivity(LogAction.CREATE, LogModule.DOCUMENT, '查詢文件統計'), getDocumentStats);

export const documentRoutes = router; 