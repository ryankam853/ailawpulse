import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { env, logEnvironmentSummary, performSecurityCheck } from './config/env';
// 移除PrismaClient導入，使用統一的prisma實例
import { userRoutes } from './routes/userRoutes';
import { clientRoutes } from './routes/clientRoutes';
import { caseRoutes } from './routes/caseRoutes';
import { taskRoutes } from './routes/taskRoutes';
import { documentRoutes } from './routes/documentRoutes';
import { userDocumentRoutes } from './routes/userDocumentRoutes';
import { meetingRoutes } from './routes/meetingRoutes';
import { expenseRoutes } from './routes/expenseRoutes';
import { financialRoutes } from './routes/financialRoutes';
import { intermediaryRoutes } from './routes/intermediaryRoutes';
import reserveRoutes from './routes/reserveRoutes';
import { authRoutes } from './routes/authRoutes';
import { errorHandler } from './middlewares/errorHandler';
import { logger } from './utils/logger';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger';
import { workLogRoutes } from './routes/workLogRoutes';
import { scheduleRoutes } from './routes/scheduleRoutes';
import macauHolidayRoutes from './routes/macauHolidayRoutes';
import judicialVacationRoutes from './routes/judicialVacationRoutes';
import { dashboardRoutes } from './routes/dashboardRoutes';
import monthlyFundRoutes from './routes/monthlyFundRoutes';
import operationalFundExpenseRoutes from './routes/operationalFundExpenseRoutes';
import { paymentInstallmentRoutes } from './routes/paymentInstallmentRoutes';
import systemConfigRoutes from './routes/systemConfigRoutes';
import activityLogRoutes from './routes/activityLogRoutes';
import letterRegistrationRoutes from './routes/letterRegistrationRoutes';
import legalConsultationRoutes from './routes/legalConsultationRoutes';
import businessCardRoutes from './routes/businessCardRoutes';
import industryRoutes from './routes/industryRoutes';
import contactHistoryRoutes from './routes/contactHistoryRoutes';
// import vendorRoutes from './routes/vendorRoutes';
import fixedExpenseRoutes from './routes/fixedExpenseRoutes';
import equipmentPurchaseRoutes from './routes/equipmentPurchaseRoutes';
import softwareRenewalRoutes from './routes/softwareRenewalRoutes';
import roomRoutes from './routes/roomRoutes';
import roomBookingRoutes from './routes/roomBookingRoutes';
import roomMaintenanceRoutes from './routes/roomMaintenanceRoutes';
import leaveRoutes from './routes/leaveRoutes';
import performanceRoutes from './routes/performanceRoutes';
import messageRoutes from './routes/messageRoutes';
import notificationRoutes from './routes/notificationRoutes';
import knowledgeRoutes from './routes/knowledgeRoutes';
import healthRoutes from './routes/healthRoutes';
import systemPerformanceRoutes from './routes/systemPerformanceRoutes';
import { departmentRoutes } from './routes/departmentRoutes';
import { performanceMonitoringMiddleware } from './services/performanceService';
import { prisma } from './utils/prisma';

// 載入和驗證環境變數
dotenv.config();

// 記錄環境配置和執行安全檢查
logEnvironmentSummary();
performSecurityCheck();

// 創建Express應用
const app = express();

// 中間件配置
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 設置默認字符編碼為 UTF-8
app.use((req, res, next) => {
  res.charset = 'utf-8';
  next();
});

// 性能監控中間件
app.use(performanceMonitoringMiddleware);

// 請求日誌中間件
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.originalUrl}`);
  next();
});

// 創建上傳目錄
const uploadDir = path.join(__dirname, '../uploads');
if (!require('fs').existsSync(uploadDir)) {
  require('fs').mkdirSync(uploadDir, { recursive: true });
}

// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
// 提供 JSON 規格，供 openapi-typescript 生成型別
app.get('/api-docs.json', (req, res) => {
  res.json(swaggerSpec);
});

// 靜態文件服務 - uploads 目錄（必須在路由配置之前）
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// 靜態文件服務 - public 目錄（性能監控儀表板等）
app.use('/public', express.static(path.join(__dirname, 'public')));

// 路由配置
app.use('/api/health', healthRoutes);
app.use('/api/system-performance', systemPerformanceRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/cases', caseRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/user-documents', userDocumentRoutes);
app.use('/api/meetings', meetingRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/financial', financialRoutes);
app.use('/api/intermediaries', intermediaryRoutes);
app.use('/api/reserves', reserveRoutes);
app.use('/api/work-logs', workLogRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/macau-holidays', macauHolidayRoutes);
app.use('/api/judicial-vacations', judicialVacationRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/monthly-funds', monthlyFundRoutes);
app.use('/api/operational-fund-expenses', operationalFundExpenseRoutes);
app.use('/api/payment-installments', paymentInstallmentRoutes);
app.use('/api/system-configs', systemConfigRoutes);
app.use('/api/activity-logs', activityLogRoutes);
// app.use('/api/letter-registrations', letterRegistrationRoutes);
// app.use('/api/legal-consultations', legalConsultationRoutes);
// app.use('/api/business-cards', businessCardRoutes);
// app.use('/api/industries', industryRoutes);
// app.use('/api/business-cards', contactHistoryRoutes);
// app.use('/api/vendors', vendorRoutes);
// app.use('/api/fixed-expenses', fixedExpenseRoutes);
// app.use('/api/equipment-purchases', equipmentPurchaseRoutes);
// app.use('/api/software-renewals', softwareRenewalRoutes);
// app.use('/api/rooms', roomRoutes);
// app.use('/api/room-bookings', roomBookingRoutes);
// app.use('/api/room-maintenance', roomMaintenanceRoutes);
// app.use('/api/leave-requests', leaveRoutes);
// app.use('/api/performance', performanceRoutes);
// app.use('/api/messages', messageRoutes);
// app.use('/api/notifications', notificationRoutes);
// app.use('/api/knowledge', knowledgeRoutes);

// 根據環境提供不同的服務
if (process.env.NODE_ENV === 'production') {
  // 生產環境：後端提供前端靜態文件服務
  app.use(express.static(path.join(__dirname, '../../frontend/build')));
  
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(__dirname, '../../frontend/build/index.html'));
  });
} else {
  // 開發環境：只提供 API 服務，不提供前端靜態文件
  console.log('開發環境：後端僅提供 API 服務，前端請使用端口 3001');
}

// 基本路由
app.get('/', (req, res) => {
  res.json({ 
    message: 'Welcome to Law Firm API',
    environment: process.env.NODE_ENV || 'development',
    note: process.env.NODE_ENV === 'production' ? '提供完整服務' : '僅提供 API 服務'
  });
});

// 錯誤處理中間件
app.use(errorHandler);

// 啟動服務器
if (env.NODE_ENV !== 'test') {
  app.listen(env.PORT, () => {
    logger.info(`🚀 服務器已啟動在端口 ${env.PORT}`);
    logger.info(`📖 API文檔: http://localhost:${env.PORT}/api-docs`);
  });
}

export default app; 