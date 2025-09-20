import { Request, Response } from 'express';
import { enhancedLogger } from '../utils/logger';
import { performanceMonitor } from '../services/performanceService';
import { alertService } from '../services/alertService';
import { databaseMonitor } from '../services/databaseMonitorService';
import { PrismaQueryAnalyzer, createQueryAnalyzer } from '../utils/queryAnalyzer';
import { prisma } from '../utils/prisma';
import { createError } from '../middlewares/errorHandler';

// 創建查詢分析器實例
const queryAnalyzer = createQueryAnalyzer();

// 創建響應函數
const createSuccessResponse = (data: any, message: string = 'Success') => ({
  success: true,
  message,
  data,
  timestamp: new Date()
});

// 移除自定義錯誤響應函數，使用統一錯誤處理機制

/**
 * 獲取實時性能指標
 */
export const getRealTimeMetrics = async (req: Request, res: Response) => {
  try {
    const stats = performanceMonitor.getPerformanceStats();
    
    // 獲取系統資源使用情況
    const memoryUsage = process.memoryUsage();
    const cpuUsage = process.cpuUsage();
    
    const realTimeMetrics = {
      ...stats,
      system: {
        uptime: Math.floor(process.uptime()),
        nodeVersion: process.version,
        platform: process.platform,
        memory: {
          used: Math.round(memoryUsage.heapUsed / 1024 / 1024), // MB
          total: Math.round(memoryUsage.heapTotal / 1024 / 1024), // MB
          external: Math.round(memoryUsage.external / 1024 / 1024), // MB
          rss: Math.round(memoryUsage.rss / 1024 / 1024) // MB
        },
        cpu: {
          user: cpuUsage.user,
          system: cpuUsage.system
        }
      },
      timestamp: new Date()
    };
    
    enhancedLogger.performance('Real-time performance metrics retrieved', { 
      avgResponseTime: stats.averageResponseTime,
      requestCount: stats.requestCount,
      endpoint: req.originalUrl
    });
    
    res.status(200).json(createSuccessResponse(realTimeMetrics, '實時性能指標獲取成功'));
    
  } catch (error) {
    enhancedLogger.error('Failed to get real-time metrics:', error);
    throw createError.internalError('無法獲取實時性能指標');
  }
};

/**
 * 獲取慢查詢分析報告
 */
export const getSlowQueryReport = async (req: Request, res: Response) => {
  try {
    const { threshold = 1000 } = req.query;
    const thresholdMs = parseInt(threshold as string, 10);
    
    const slowQueries = await queryAnalyzer.analyzeSlowQueries(thresholdMs);
    const optimizationReport = await queryAnalyzer.generateOptimizationReport();
    
    const report = {
      threshold: thresholdMs,
      slowQueriesCount: slowQueries.length,
      slowQueries: slowQueries.slice(0, 20), // 只返回前20個最慢的查詢
      optimization: optimizationReport,
      recommendations: generateOptimizationRecommendations(slowQueries, optimizationReport),
      generatedAt: new Date()
    };
    
    enhancedLogger.performance('Slow query report generated', {
      threshold: thresholdMs,
      slowQueriesCount: slowQueries.length,
      totalQueries: optimizationReport.totalQueries,
      endpoint: req.originalUrl
    });
    
    res.status(200).json(createSuccessResponse(report, '慢查詢分析報告生成成功'));
    
  } catch (error) {
    enhancedLogger.error('Failed to generate slow query report:', error);
    throw createError.internalError('無法生成慢查詢報告');
  }
};

/**
 * 獲取詳細的性能分析
 */
export const getPerformanceAnalysis = async (req: Request, res: Response) => {
  try {
    const { timeRange = '1h' } = req.query;
    
    const stats = performanceMonitor.getPerformanceStats();
    const queryMetrics = queryAnalyzer.exportMetrics();
    
    // 分析API端點性能
    const endpointAnalysis = analyzeEndpointPerformance(stats);
    
    // 分析數據庫性能
    const databaseAnalysis = analyzeDatabasePerformance(queryMetrics);
    
    // 生成性能健康評分
    const healthScore = calculatePerformanceHealthScore(stats, queryMetrics);
    
    const analysis = {
      timeRange,
      healthScore,
      summary: {
        totalRequests: stats.requestCount,
        avgResponseTime: stats.averageResponseTime,
        slowRequests: stats.slowRequestCount,
        errorRate: (stats.errorCount / Math.max(stats.requestCount, 1)) * 100
      },
      endpoints: endpointAnalysis,
      database: databaseAnalysis,
      recommendations: generatePerformanceRecommendations(healthScore, endpointAnalysis, databaseAnalysis),
      generatedAt: new Date()
    };
    
    enhancedLogger.performance('Performance analysis completed', {
      healthScore,
      totalRequests: stats.requestCount,
      avgResponseTime: stats.averageResponseTime,
      endpoint: req.originalUrl
    });
    
    res.status(200).json(createSuccessResponse(analysis, '性能分析報告生成成功'));
    
  } catch (error) {
    enhancedLogger.error('Failed to generate performance analysis:', error);
    throw createError.internalError('無法生成性能分析報告');
  }
};

/**
 * 清理性能數據
 */
export const clearPerformanceData = async (req: Request, res: Response) => {
  try {
    const { confirm } = req.body;
    
    if (confirm !== 'CLEAR_ALL_PERFORMANCE_DATA') {
      throw createError.validationError('請提供正確的確認碼');
    }
    
    // 清理性能監控數據
    performanceMonitor.cleanup();
    
    enhancedLogger.system('Performance data cleared by admin', { 
      userId: req.user?.id,
      timestamp: new Date()
    });
    
    res.status(200).json(createSuccessResponse({}, '性能數據已清理'));
    
  } catch (error) {
    enhancedLogger.error('Failed to clear performance data:', error);
    throw createError.internalError('無法清理性能數據');
  }
};

// === 輔助函數 ===

/**
 * 生成優化建議
 */
function generateOptimizationRecommendations(slowQueries: any[], optimizationReport: any): string[] {
  const recommendations: string[] = [];
  
  if (slowQueries.length > 0) {
    recommendations.push(`發現 ${slowQueries.length} 個慢查詢，建議優化查詢邏輯或添加索引`);
  }
  
  if (optimizationReport.averageResponseTime > 500) {
    recommendations.push('平均響應時間較慢，建議檢查數據庫連接池配置');
  }
  
  if (optimizationReport.indexSuggestions?.length > 0) {
    recommendations.push(`建議添加 ${optimizationReport.indexSuggestions.length} 個數據庫索引以提升查詢性能`);
  }
  
  if (optimizationReport.cacheOpportunities?.length > 0) {
    recommendations.push(`發現 ${optimizationReport.cacheOpportunities.length} 個緩存優化機會`);
  }
  
  return recommendations;
}

/**
 * 分析端點性能
 */
function analyzeEndpointPerformance(stats: any) {
  return {
    totalEndpoints: Object.keys(stats.endpointMetrics || {}).length,
    slowEndpoints: Object.entries(stats.endpointMetrics || {})
      .filter(([_, metrics]: [string, any]) => metrics.avgTime > 2000)
      .map(([endpoint, metrics]: [string, any]) => ({ endpoint, ...metrics })),
    topEndpoints: Object.entries(stats.endpointMetrics || {})
      .sort(([, a]: [string, any], [, b]: [string, any]) => b.requestCount - a.requestCount)
      .slice(0, 10)
      .map(([endpoint, metrics]: [string, any]) => ({ endpoint, ...metrics }))
  };
}

/**
 * 分析數據庫性能
 */
function analyzeDatabasePerformance(queryMetrics: any) {
  return {
    totalQueries: queryMetrics.totalQueries || 0,
    averageQueryTime: queryMetrics.averageTime || 0,
    slowestQueries: queryMetrics.slowestQueries || [],
    mostFrequentQueries: queryMetrics.mostFrequentQueries || []
  };
}

/**
 * 計算性能健康評分 (0-100)
 */
function calculatePerformanceHealthScore(stats: any, queryMetrics: any): number {
  let score = 100;
  
  // 響應時間評分 (40分)
  const avgResponseTime = stats.averageResponseTime || 0;
  if (avgResponseTime > 2000) score -= 30;
  else if (avgResponseTime > 1000) score -= 20;
  else if (avgResponseTime > 500) score -= 10;
  
  // 錯誤率評分 (30分)
  const errorRate = stats.requestCount > 0 ? (stats.errorCount / stats.requestCount) * 100 : 0;
  if (errorRate > 5) score -= 25;
  else if (errorRate > 2) score -= 15;
  else if (errorRate > 1) score -= 10;
  
  // 查詢性能評分 (30分)
  const avgQueryTime = queryMetrics.averageTime || 0;
  if (avgQueryTime > 1000) score -= 25;
  else if (avgQueryTime > 500) score -= 15;
  else if (avgQueryTime > 200) score -= 10;
  
  return Math.max(0, Math.min(100, score));
}

/**
 * 生成性能優化建議
 */
function generatePerformanceRecommendations(healthScore: number, endpointAnalysis: any, databaseAnalysis: any): string[] {
  const recommendations: string[] = [];
  
  if (healthScore < 70) {
    recommendations.push('系統性能需要緊急優化，建議立即檢查慢查詢和高負載端點');
  } else if (healthScore < 85) {
    recommendations.push('系統性能良好但仍有優化空間');
  }
  
  if (endpointAnalysis.slowEndpoints?.length > 0) {
    recommendations.push(`${endpointAnalysis.slowEndpoints.length} 個端點響應時間超過2秒，需要優化`);
  }
  
  if (databaseAnalysis.averageQueryTime > 500) {
    recommendations.push('數據庫平均查詢時間較慢，建議檢查索引和查詢優化');
  }
  
  return recommendations;
}

/**
 * 獲取系統警報
 */
export const getSystemAlerts = async (req: Request, res: Response) => {
  try {
    const { status = 'all' } = req.query;
    
    const alerts = status === 'active' 
      ? alertService.getActiveAlerts()
      : alertService.getAllAlerts();
      
    const alertStats = alertService.getAlertStats();
    
    const response = {
      alerts: alerts.slice(0, 50), // 限制返回數量
      stats: alertStats,
      totalCount: alerts.length
    };
    
    enhancedLogger.performance('System alerts retrieved', {
      alertCount: alerts.length,
      activeAlerts: alertStats.active,
      endpoint: req.originalUrl
    });
    
    res.status(200).json(createSuccessResponse(response, '系統警報獲取成功'));
    
  } catch (error) {
    enhancedLogger.error('Failed to get system alerts:', error);
    throw createError.internalError('無法獲取系統警報');
  }
};

/**
 * 獲取數據庫監控統計
 */
export const getDatabaseStats = async (req: Request, res: Response) => {
  try {
    const stats = await databaseMonitor.getDatabaseStats();
    
    enhancedLogger.performance('Database stats retrieved', {
      totalQueries: stats.totalQueries,
      slowQueries: stats.slowQueries,
      averageDuration: stats.averageDuration,
      endpoint: req.originalUrl
    });
    
    res.status(200).json(createSuccessResponse(stats, '數據庫統計獲取成功'));
    
  } catch (error) {
    enhancedLogger.error('Failed to get database stats:', error);
    throw createError.internalError('無法獲取數據庫統計');
  }
};

/**
 * 獲取增強的慢查詢報告
 */
export const getEnhancedSlowQueryReport = async (req: Request, res: Response) => {
  try {
    const { threshold = 1000 } = req.query;
    const thresholdMs = parseInt(threshold as string, 10) || 1000;
    
    const report = databaseMonitor.getSlowQueryReport(thresholdMs);
    
    enhancedLogger.performance('Enhanced slow query report generated', {
      threshold: thresholdMs,
      slowQueriesCount: report.totalSlowQueries,
      suggestions: report.optimizationSuggestions.length,
      endpoint: req.originalUrl
    });
    
    res.status(200).json(createSuccessResponse(report, '增強慢查詢報告生成成功'));
    
  } catch (error) {
    enhancedLogger.error('Failed to generate enhanced slow query report:', error);
    throw createError.internalError('無法生成增強慢查詢報告');
  }
};

/**
 * 觸發手動警報
 */
export const triggerManualAlert = async (req: Request, res: Response) => {
  try {
    const { type, level, title, message, metadata } = req.body;
    
    const alert = alertService.triggerManualAlert(type, level, title, message, {
      ...metadata,
      triggeredBy: req.user?.id,
      triggeredAt: new Date().toISOString()
    });
    
    enhancedLogger.security('Manual alert triggered', {
      alertId: alert.id,
      type: alert.type,
      level: alert.level,
      triggeredBy: req.user?.id
    });
    
    res.status(200).json(createSuccessResponse(alert, '手動警報觸發成功'));
    
  } catch (error) {
    enhancedLogger.error('Failed to trigger manual alert:', error);
    throw createError.internalError('無法觸發手動警報');
  }
};

/**
 * 獲取系統健康狀況
 */
export const getSystemHealth = async (req: Request, res: Response) => {
  try {
    const healthStatus = await performanceMonitor.getHealthStatus();
    const alertStats = alertService.getAlertStats();
    const dbStats = await databaseMonitor.getDatabaseStats();
    
    const systemHealth = {
      ...healthStatus,
      alerts: {
        active: alertStats.active,
        critical: alertStats.byLevel.critical,
        emergency: alertStats.byLevel.emergency
      },
      database: {
        averageQueryTime: dbStats.averageDuration,
        slowQueries: dbStats.slowQueries,
        connectionsActive: dbStats.connectionsActive
      }
    };
    
    enhancedLogger.system('System health check completed', {
      status: healthStatus.status,
      activeAlerts: alertStats.active,
      avgQueryTime: dbStats.averageDuration
    });
    
    res.status(200).json(createSuccessResponse(systemHealth, '系統健康狀況獲取成功'));
    
  } catch (error) {
    enhancedLogger.error('Failed to get system health:', error);
    throw createError.internalError('無法獲取系統健康狀況');
  }
};
