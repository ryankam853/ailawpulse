import { Router } from 'express';
import multer from 'multer';
import { validateRequest, clientValidationSchemas } from '../middlewares/validation';
import {
  createClient,
  getClients,
  getClient,
  updateClient,
  deleteClient,
  checkClientConflict,
  getClientRelatedCases,
  uploadWechatQrCode,
  deleteWechatQrCode
} from '../controllers/clientController';
import { authenticateToken } from '../middlewares/auth';
import { logActivity } from '../middlewares/activityLogMiddleware';
import { LogAction, LogModule } from '@prisma/client';

// 配置 multer 中間件
const upload = multer({
  dest: 'uploads/temp/',
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('只能上傳圖片文件'));
    }
  }
});

const router = Router();

// 所有路由都需要認證
router.use(authenticateToken);

// 客戶管理路由
router.post('/', 
  validateRequest(clientValidationSchemas.create),
  logActivity(LogAction.CREATE, LogModule.CLIENT, '新增客戶'), 
  createClient
);
router.get('/', getClients);
router.get('/search', getClients);
router.get('/check-conflict', checkClientConflict);
router.get('/:id', getClient);
router.put('/:id', 
  validateRequest(clientValidationSchemas.update),
  logActivity(LogAction.UPDATE, LogModule.CLIENT, '更新客戶'), 
  updateClient
);
router.delete('/:id', logActivity(LogAction.DELETE, LogModule.CLIENT, '刪除客戶'), deleteClient);
router.get('/:id/cases', getClientRelatedCases);

// 微信二維碼管理路由
router.post('/:id/wechat-qrcode', upload.single('qrcode'), logActivity(LogAction.UPDATE, LogModule.CLIENT, '上傳微信二維碼'), uploadWechatQrCode);
router.delete('/:id/wechat-qrcode', logActivity(LogAction.UPDATE, LogModule.CLIENT, '刪除微信二維碼'), deleteWechatQrCode);

export const clientRoutes = router; 