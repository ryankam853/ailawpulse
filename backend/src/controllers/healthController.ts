import { Request, Response } from 'express';
import { logger } from '../utils/logger';
import { performanceMonitor } from '../services/performanceService';
import { prisma } from '../utils/prisma';
import { cacheService } from '../services/cacheService';
import { createSuccessResponse, createErrorResponse } from '../types/api';

// 基本健康檢查
export const basicHealth = async (req: Request, res: Response) => {
  try {
    res.status(200).json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version || '1.0.0',
      environment: process.env.NODE_ENV || 'development'
    });
  } catch (error) {
    logger.error('Basic health check failed:', error);
    res.status(500).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

// 詳細健康檢查
export const detailedHealth = async (req: Request, res: Response) => {
  try {
    const healthStatus = await performanceMonitor.getHealthStatus();
    
    if (healthStatus.status === 'healthy') {
      return res.status(200).json(
        createSuccessResponse(healthStatus, '系統健康狀態正常')
      );
    } else if (healthStatus.status === 'degraded') {
      return res.status(200).json(
        createSuccessResponse(healthStatus, '系統性能降級但可用')
      );
    } else {
      return res.status(503).json(
        createErrorResponse('SYSTEM_UNHEALTHY', '系統不健康', healthStatus)
      );
    }
  } catch (error) {
    logger.error('Detailed health check failed:', error);
    
    return res.status(500).json(
      createErrorResponse('HEALTH_CHECK_FAILED', '健康檢查失敗')
    );
  }
};

// 數據庫連接檢查
export const databaseHealth = async (req: Request, res: Response) => {
  try {
    const start = Date.now();
    
    // 執行簡單查詢測試數據庫連接
    await prisma.$queryRaw`SELECT 1 as health_check`;
    
    const duration = Date.now() - start;
    const status = duration > 1000 ? 'slow' : 'healthy';
    
    res.status(200).json(
      createSuccessResponse({
        status,
        responseTime: duration,
        timestamp: new Date().toISOString()
      }, '數據庫連接檢查完成')
    );
    
  } catch (error) {
    logger.error('Database health check failed:', error);
    
    res.status(503).json(
      createErrorResponse('DATABASE_UNHEALTHY', '數據庫連接失敗', {
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    );
  }
};

// 緩存服務檢查
export const cacheHealth = async (req: Request, res: Response) => {
  try {
    const start = Date.now();
    const testKey = `health-check-${Date.now()}`;
    const testValue = 'test-value';
    
    // 測試緩存寫入
    await cacheService.set(testKey, testValue, 10);
    
    // 測試緩存讀取
    const retrievedValue = await cacheService.get(testKey);
    
    // 清理測試數據
    await cacheService.delete(testKey);
    
    const duration = Date.now() - start;
    const isWorking = retrievedValue === testValue;
    
    if (isWorking) {
      res.status(200).json(
        createSuccessResponse({
          status: duration > 100 ? 'slow' : 'healthy',
          responseTime: duration,
          timestamp: new Date().toISOString()
        }, '緩存服務檢查完成')
      );
    } else {
      throw new Error('Cache read/write test failed');
    }
    
  } catch (error) {
    logger.error('Cache health check failed:', error);
    
    res.status(503).json(
      createErrorResponse('CACHE_UNHEALTHY', '緩存服務檢查失敗', {
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    );
  }
};

// 性能指標檢查
export const performanceMetrics = async (req: Request, res: Response) => {
  try {
    const stats = performanceMonitor.getPerformanceStats();
    
    res.status(200).json(
      createSuccessResponse({
        ...stats,
        systemInfo: {
          nodeVersion: process.version,
          platform: process.platform,
          architecture: process.arch,
          uptime: process.uptime(),
          memoryUsage: process.memoryUsage(),
          cpuUsage: process.cpuUsage()
        }
      }, '性能指標獲取成功')
    );
    
  } catch (error) {
    logger.error('Performance metrics check failed:', error);
    
    res.status(500).json(
      createErrorResponse('METRICS_FAILED', '性能指標獲取失敗', {
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    );
  }
};

// 依賴服務檢查
export const dependenciesHealth = async (req: Request, res: Response) => {
  try {
    const results = await Promise.allSettled([
      // 數據庫檢查
      (async () => {
        const start = Date.now();
        await prisma.$queryRaw`SELECT 1`;
        return { service: 'database', status: 'up', responseTime: Date.now() - start };
      })(),
      
      // 緩存檢查
      (async () => {
        const start = Date.now();
        const testKey = `deps-check-${Date.now()}`;
        await cacheService.set(testKey, 'test', 5);
        await cacheService.get(testKey);
        await cacheService.delete(testKey);
        return { service: 'cache', status: 'up', responseTime: Date.now() - start };
      })()
    ]);
    
    const dependencies = results.map((result, index) => {
      if (result.status === 'fulfilled') {
        return result.value;
      } else {
        const services = ['database', 'cache'];
        return {
          service: services[index],
          status: 'down',
          error: result.reason instanceof Error ? result.reason.message : 'Unknown error'
        };
      }
    });
    
    const allHealthy = dependencies.every(dep => dep.status === 'up');
    const responseStatus = allHealthy ? 200 : 503;
    
    res.status(responseStatus).json(
      createSuccessResponse({
        overallStatus: allHealthy ? 'healthy' : 'unhealthy',
        dependencies,
        timestamp: new Date().toISOString()
      }, '依賴服務檢查完成')
    );
    
  } catch (error) {
    logger.error('Dependencies health check failed:', error);
    
    res.status(500).json(
      createErrorResponse('DEPENDENCIES_CHECK_FAILED', '依賴服務檢查失敗', {
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    );
  }
};

// 系統資源檢查
export const systemResources = async (req: Request, res: Response) => {
  try {
    const memoryUsage = process.memoryUsage();
    const cpuUsage = process.cpuUsage();
    
    // 計算內存使用百分比（近似）
    const memoryUsagePercent = (memoryUsage.heapUsed / memoryUsage.heapTotal) * 100;
    
    const resourceStatus = {
      memory: {
        usage: memoryUsage,
        usagePercent: memoryUsagePercent,
        status: memoryUsagePercent > 90 ? 'critical' : memoryUsagePercent > 70 ? 'warning' : 'normal'
      },
      cpu: {
        usage: cpuUsage,
        status: 'normal' // 簡化實現，可以添加 CPU 監控邏輯
      },
      uptime: {
        seconds: process.uptime(),
        formatted: formatUptime(process.uptime())
      },
      loadAverage: process.platform !== 'win32' ? require('os').loadavg() : [0, 0, 0],
      timestamp: new Date().toISOString()
    };
    
    const isHealthy = resourceStatus.memory.status !== 'critical';
    const responseStatus = isHealthy ? 200 : 503;
    
    res.status(responseStatus).json(
      createSuccessResponse(resourceStatus, '系統資源檢查完成')
    );
    
  } catch (error) {
    logger.error('System resources check failed:', error);
    
    res.status(500).json(
      createErrorResponse('SYSTEM_RESOURCES_CHECK_FAILED', '系統資源檢查失敗', {
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    );
  }
};

// 輔助函數：格式化運行時間
function formatUptime(seconds: number): string {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  
  const parts = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  if (secs > 0) parts.push(`${secs}s`);
  
  return parts.join(' ') || '0s';
}

