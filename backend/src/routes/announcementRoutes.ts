// 暫時註釋掉，因為 announcementController 不存在
// import { Router } from 'express';
// import {
//   createAnnouncement,
//   getAnnouncements,
//   getAnnouncementById,
//   updateAnnouncement,
//   deleteAnnouncement,
//   getAnnouncementStats
// } from '../controllers/announcementController';
// import { authenticateToken } from '../middleware/auth';
// import { logActivity } from '../middleware/activityLogMiddleware';
// import { LogAction, LogModule } from '@prisma/client';

// const router = Router();

// router.use(authenticateToken);

// router.post('/', logActivity(LogAction.CREATE, LogModule.ANNOUNCEMENT, '新增公告'), createAnnouncement);
// router.get('/', getAnnouncements);
// router.get('/stats', getAnnouncementStats);
// router.get('/:id', getAnnouncementById);
// router.put('/:id', logActivity(LogAction.UPDATE, LogModule.ANNOUNCEMENT, '更新公告'), updateAnnouncement);
// router.delete('/:id', logActivity(LogAction.DELETE, LogModule.ANNOUNCEMENT, '刪除公告'), deleteAnnouncement);

// export const announcementRoutes = router; 
