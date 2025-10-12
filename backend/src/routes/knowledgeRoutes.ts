// 暫時禁用知識管理功能 - 需要額外的 schema 修改
// 待核心模組修復完成後再啟用

/*
import express from 'express';
import multer from 'multer';
import path from 'path';
import {
  // 分類管理
  knowledgeCategoryController,
  // 文檔管理
  knowledgeDocumentController,
  // 模板管理
  knowledgeTemplateController,
  // 案例管理
  knowledgeCaseController,
  // 標籤管理
  knowledgeTagController,
  // 搜索功能
  knowledgeSearchController,
  // 統計功能
  knowledgeStatsController
} from '../controllers/knowledgeController';
import { authenticateToken } from '../middlewares/auth';
import { logActivity } from '../middlewares/activityLogMiddleware';
import { LogAction, LogModule } from '@prisma/client';

const router = express.Router();

// 配置文件上傳
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = process.env.UPLOAD_DIR || 'uploads';
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname) || '.bin';
    const finalName = `knowledge-${uniqueSuffix}${ext}`;
    cb(null, finalName);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760') // 10MB
  },
  fileFilter: (req, file, cb) => {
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

// 所有知識管理路由都需要認證
router.use(authenticateToken);

// ==================== 知識分類管理 ====================
router.get('/categories', knowledgeCategoryController.getAllCategories);
router.get('/categories/:id', knowledgeCategoryController.getCategoryById);
router.get('/categories/:id/children', knowledgeCategoryController.getCategoryChildren);
router.post('/categories', 
  logActivity(LogAction.CREATE, LogModule.KNOWLEDGE, '創建知識分類'), 
  knowledgeCategoryController.createCategory
);
router.put('/categories/:id', 
  logActivity(LogAction.UPDATE, LogModule.KNOWLEDGE, '更新知識分類'), 
  knowledgeCategoryController.updateCategory
);
router.delete('/categories/:id', 
  logActivity(LogAction.DELETE, LogModule.KNOWLEDGE, '刪除知識分類'), 
  knowledgeCategoryController.deleteCategory
);

// ==================== 知識文檔管理 ====================
router.get('/documents', knowledgeDocumentController.getAllDocuments);
router.get('/documents/:id', knowledgeDocumentController.getDocumentById);
router.post('/documents', 
  upload.single('file'),
  logActivity(LogAction.CREATE, LogModule.KNOWLEDGE, '創建知識文檔'), 
  knowledgeDocumentController.createDocument
);
router.put('/documents/:id', 
  logActivity(LogAction.UPDATE, LogModule.KNOWLEDGE, '更新知識文檔'), 
  knowledgeDocumentController.updateDocument
);
router.delete('/documents/:id', 
  logActivity(LogAction.DELETE, LogModule.KNOWLEDGE, '刪除知識文檔'), 
  knowledgeDocumentController.deleteDocument
);
router.put('/documents/:id/publish', 
  logActivity(LogAction.UPDATE, LogModule.KNOWLEDGE, '發布知識文檔'), 
  knowledgeDocumentController.publishDocument
);
router.put('/documents/:id/archive', 
  logActivity(LogAction.UPDATE, LogModule.KNOWLEDGE, '歸檔知識文檔'), 
  knowledgeDocumentController.archiveDocument
);

// ==================== 文檔模板管理 ====================
router.get('/templates', knowledgeTemplateController.getAllTemplates);
router.get('/templates/:id', knowledgeTemplateController.getTemplateById);
router.post('/templates', 
  logActivity(LogAction.CREATE, LogModule.KNOWLEDGE, '創建文檔模板'), 
  knowledgeTemplateController.createTemplate
);
router.put('/templates/:id', 
  logActivity(LogAction.UPDATE, LogModule.KNOWLEDGE, '更新文檔模板'), 
  knowledgeTemplateController.updateTemplate
);
router.delete('/templates/:id', 
  logActivity(LogAction.DELETE, LogModule.KNOWLEDGE, '刪除文檔模板'), 
  knowledgeTemplateController.deleteTemplate
);
router.put('/templates/:id/use', 
  logActivity(LogAction.UPDATE, LogModule.KNOWLEDGE, '使用文檔模板'), 
  knowledgeTemplateController.useTemplate
);

// ==================== 案例庫管理 ====================
router.get('/cases', knowledgeCaseController.getAllCases);
router.get('/cases/:id', knowledgeCaseController.getCaseById);
router.post('/cases', 
  logActivity(LogAction.CREATE, LogModule.KNOWLEDGE, '創建案例'), 
  knowledgeCaseController.createCase
);
router.put('/cases/:id', 
  logActivity(LogAction.UPDATE, LogModule.KNOWLEDGE, '更新案例'), 
  knowledgeCaseController.updateCase
);
router.delete('/cases/:id', 
  logActivity(LogAction.DELETE, LogModule.KNOWLEDGE, '刪除案例'), 
  knowledgeCaseController.deleteCase
);
router.put('/cases/:id/public', 
  logActivity(LogAction.UPDATE, LogModule.KNOWLEDGE, '設置案例公開狀態'), 
  knowledgeCaseController.setCasePublic
);

// ==================== 標籤管理 ====================
router.get('/tags', knowledgeTagController.getAllTags);
router.get('/tags/:id', knowledgeTagController.getTagById);
router.post('/tags', 
  logActivity(LogAction.CREATE, LogModule.KNOWLEDGE, '創建標籤'), 
  knowledgeTagController.createTag
);
router.put('/tags/:id', 
  logActivity(LogAction.UPDATE, LogModule.KNOWLEDGE, '更新標籤'), 
  knowledgeTagController.updateTag
);
router.delete('/tags/:id', 
  logActivity(LogAction.DELETE, LogModule.KNOWLEDGE, '刪除標籤'), 
  knowledgeTagController.deleteTag
);

// ==================== 搜索功能 ====================
router.get('/search', knowledgeSearchController.searchKnowledge);
router.get('/search/documents', knowledgeSearchController.searchDocuments);
router.get('/search/templates', knowledgeSearchController.searchTemplates);
router.get('/search/cases', knowledgeSearchController.searchCases);
router.get('/search/advanced', knowledgeSearchController.advancedSearch);

// ==================== 統計功能 ====================
router.get('/stats/overview', knowledgeStatsController.getOverviewStats);
router.get('/stats/popular', knowledgeStatsController.getPopularContent);
router.get('/stats/usage', knowledgeStatsController.getUsageStats);
router.get('/stats/category', knowledgeStatsController.getCategoryStats);

export const knowledgeRoutes = router;
*/

// 創建一個空的 router 以避免導入錯誤
const router = {} as any;
export default router;
