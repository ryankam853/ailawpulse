# TypeScript 錯誤修復腳本
Write-Host "=== 修復 TypeScript 錯誤 ===" -ForegroundColor Green

# 1. 修復 activityLogController.ts
Write-Host "修復 activityLogController.ts..." -ForegroundColor Yellow

$activityLogContent = @'
import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthenticatedRequest } from '../middleware/auth';
import { createActivityLog, getActivityLogs } from '../services/activityLogService';
import { LogAction, LogModule, LogStatus } from '@prisma/client';

const prisma = new PrismaClient();

// 獲取活動日誌列表
export const getActivityLogsController = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { page = 1, limit = 10, module, action, status, userId, startDate, endDate } = req.query;
    
    const result = await getActivityLogs({
      page: Number(page),
      limit: Number(limit),
      module: module as LogModule,
      action: action as LogAction,
      status: status as LogStatus,
      userId: userId as string,
      startDate: startDate as string,
      endDate: endDate as string
    });

    res.json(result);
  } catch (error) {
    console.error('獲取活動日誌失敗:', error);
    res.status(500).json({ message: '獲取活動日誌失敗' });
  }
};

// 創建活動日誌
export const createActivityLogController = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { module, action, description, status = 'SUCCESS', targetId, targetType, metadata } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: '用戶未認證' });
    }

    const log = await createActivityLog({
      userId,
      module,
      action,
      description,
      status,
      targetId,
      targetType,
      metadata
    });

    res.status(201).json(log);
  } catch (error) {
    console.error('創建活動日誌失敗:', error);
    res.status(500).json({ message: '創建活動日誌失敗' });
  }
};

// 獲取特定日誌詳情
export const getActivityLogByIdController = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    
    const log = await prisma.userActivityLog.findUnique({
      where: { id },
      include: {
        user: true
      }
    });

    if (!log) {
      return res.status(404).json({ message: '日誌不存在' });
    }

    res.json(log);
  } catch (error) {
    console.error('獲取日誌詳情失敗:', error);
    res.status(500).json({ message: '獲取日誌詳情失敗' });
  }
};

// 刪除活動日誌
export const deleteActivityLogController = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: '用戶未認證' });
    }

    // 檢查用戶權限
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user || user.role !== 'ADMIN') {
      return res.status(403).json({ message: '權限不足' });
    }

    await prisma.userActivityLog.delete({
      where: { id }
    });

    res.json({ message: '日誌刪除成功' });
  } catch (error) {
    console.error('刪除日誌失敗:', error);
    res.status(500).json({ message: '刪除日誌失敗' });
  }
};
'@

$activityLogContent | Out-File -FilePath "backend/src/controllers/activityLogController.ts" -Encoding UTF8

# 2. 修復其他控制器文件
Write-Host "修復其他控制器文件..." -ForegroundColor Yellow

$controllers = @(
    "backend/src/controllers/caseController.ts",
    "backend/src/controllers/clientController.ts", 
    "backend/src/controllers/intermediaryController.ts",
    "backend/src/controllers/monthlyFundController.ts",
    "backend/src/controllers/operationalFundExpenseController.ts",
    "backend/src/controllers/workLogController.ts"
)

foreach ($controller in $controllers) {
    if (Test-Path $controller) {
        Write-Host "修復 $controller..." -ForegroundColor Yellow
        
        # 讀取文件內容
        $content = Get-Content $controller -Raw
        
        # 替換導入語句
        $content = $content -replace "import.*Request.*from.*'express';", "import { Response } from 'express';`nimport { AuthenticatedRequest } from '../middleware/auth';"
        
        # 替換類型聲明
        $content = $content -replace "Request,", "AuthenticatedRequest,"
        $content = $content -replace ": Request", ": AuthenticatedRequest"
        
        # 寫回文件
        $content | Out-File -FilePath $controller -Encoding UTF8
    }
}

# 3. 修復路由文件
Write-Host "修復路由文件..." -ForegroundColor Yellow

$routes = @(
    "backend/src/routes/announcementRoutes.ts"
)

foreach ($route in $routes) {
    if (Test-Path $route) {
        Write-Host "修復 $route..." -ForegroundColor Yellow
        
        $content = Get-Content $route -Raw
        $content = $content -replace "import.*Request.*from.*'express';", "import { Response } from 'express';`nimport { AuthenticatedRequest } from '../middleware/auth';"
        $content = $content -replace "Request,", "AuthenticatedRequest,"
        $content = $content -replace ": Request", ": AuthenticatedRequest"
        $content | Out-File -FilePath $route -Encoding UTF8
    }
}

Write-Host "=== TypeScript 錯誤修復完成 ===" -ForegroundColor Green
Write-Host "現在請嘗試重新構建後端..." -ForegroundColor Cyan