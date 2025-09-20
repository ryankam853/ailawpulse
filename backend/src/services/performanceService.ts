import { enhancedLogger, performanceLogger } from '../utils/logger';
import { cacheService } from './cacheService';
import { databaseMonitor } from './databaseMonitorService';

// 性能指標接口
export interface PerformanceMetric {
  name: string;
  value: number;
  unit: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}

// 查詢性能記錄
export interface QueryPerformanceRecord {
  query: string;
  duration: number;
  timestamp: Date;
  parameters?: any[];
  stackTrace?: string;
  userId?: string;
  endpoint?: string;
}

// 系統健康狀態
export interface HealthStatus {
  status: 'healthy' | 'unhealthy' | 'degraded';
  timestamp: Date;
  services: {
    database: 'up' | 'down' | 'slow';
    cache: 'up' | 'down';
    memory: 'normal' | 'high' | 'critical';
    cpu: 'normal' | 'high' | 'critical';
  };
  metrics: {
    responseTime: number;
    memoryUsage: number;
    cpuUsage: number;
    activeConnections: number;
  };
}

export class PerformanceMonitoringService {
  private static instance: PerformanceMonitoringService;
  private metrics: PerformanceMetric[] = [];
  private slowQueries: QueryPerformanceRecord[] = [];
  private slowQueryThreshold = 1000; // 1 秒
  private maxMetricsHistory = 1000;
  private maxSlowQueriesHistory = 500;
  private endpointMetrics = new Map<string, {
    requestCount: number;
    totalTime: number;
    avgTime: number;
    minTime: number;
    maxTime: number;
    errors: number;
  }>();
  
  private constructor() {}
  
  public static getInstance(): PerformanceMonitoringService {
    if (!PerformanceMonitoringService.instance) {
      PerformanceMonitoringService.instance = new PerformanceMonitoringService();
    }
    return PerformanceMonitoringService.instance;
  }
  
  // 記錄性能指標
  public recordMetric(name: string, value: number, unit: string, metadata?: Record<string, any>): void {
    const metric: PerformanceMetric = {
      name,
      value,
      unit,
      timestamp: new Date(),
      metadata
    };
    
    this.metrics.push(metric);
    
    // 保持歷史記錄在限制內
    if (this.metrics.length > this.maxMetricsHistory) {
      this.metrics = this.metrics.slice(-this.maxMetricsHistory);
    }
    
    // 記錄關鍵性能指標到日誌
    if (this.isSlowMetric(name, value)) {
      enhancedLogger.warn(`Slow performance detected: ${name} = ${value}${unit}`, { metadata });
    }
    
    // 記錄到性能專用日誌
    performanceLogger.info('Performance metric recorded', {
      name,
      value,
      unit,
      metadata
    });
  }
  
  // 記錄查詢性能
  public recordQuery(query: string, duration: number, parameters?: any[], userId?: string, endpoint?: string): void {
    const record: QueryPerformanceRecord = {
      query,
      duration,
      timestamp: new Date(),
      parameters,
      userId,
      endpoint
    };
    
    // 如果是慢查詢，記錄堆棧跟蹤
    if (duration > this.slowQueryThreshold) {
      record.stackTrace = new Error().stack;
      this.slowQueries.push(record);
      
      // 保持慢查詢歷史在限制內
      if (this.slowQueries.length > this.maxSlowQueriesHistory) {
        this.slowQueries = this.slowQueries.slice(-this.maxSlowQueriesHistory);
      }
      
      enhancedLogger.slowQuery(query, duration, {
        userId,
        endpoint,
        stackTrace: record.stackTrace
      });
    }
    
    // 記錄所有查詢指標
    this.recordMetric('database.query.duration', duration, 'ms', {
      query: query.substring(0, 100),
      endpoint,
      userId
    });
    
    // 記錄到數據庫監控服務
    databaseMonitor.recordQuery(query, duration, undefined, endpoint, userId);
  }
  
  // 獲取增強的性能統計（舊版本保持兼容）
  public getPerformanceStats(): {
    averageResponseTime: number;
    requestCount: number;
    errorCount: number;
    slowRequestCount: number;
    endpointMetrics: Record<string, any>;
    recentMetrics: PerformanceMetric[];
    slowQueries: QueryPerformanceRecord[];
  } {
    const now = Date.now();
    const oneHourAgo = now - (60 * 60 * 1000);
    
    // 過濾最近一小時的指標
    const recentMetrics = this.metrics.filter(m => m.timestamp.getTime() > oneHourAgo);
    const queryDurationMetrics = recentMetrics.filter(m => m.name === 'database.query.duration');
    
    // 計算平均響應時間
    const avgResponseTime = queryDurationMetrics.length > 0
      ? queryDurationMetrics.reduce((sum, m) => sum + m.value, 0) / queryDurationMetrics.length
      : 0;
    
    // 獲取最近慢查詢
    const recentSlowQueries = this.slowQueries
      .filter(q => q.timestamp.getTime() > oneHourAgo)
      .slice(-20); // 最近 20 個慢查詢
    
    // 計算最慢的端點
    const endpointStats = new Map<string, { totalDuration: number; count: number }>();
    queryDurationMetrics.forEach(m => {
      const endpoint = m.metadata?.endpoint || 'unknown';
      const stats = endpointStats.get(endpoint) || { totalDuration: 0, count: 0 };
      stats.totalDuration += m.value;
      stats.count += 1;
      endpointStats.set(endpoint, stats);
    });
    
    const topSlowEndpoints = Array.from(endpointStats.entries())
      .map(([endpoint, stats]) => ({
        endpoint,
        avgDuration: stats.totalDuration / stats.count,
        count: stats.count
      }))
      .sort((a, b) => b.avgDuration - a.avgDuration)
      .slice(0, 10);
    
    return {
      averageResponseTime: Math.round(avgResponseTime),
      requestCount: queryDurationMetrics.length,
      errorCount: 0, // 暫時設為0
      slowRequestCount: recentSlowQueries.length,
      endpointMetrics: {},
      recentMetrics: recentMetrics.slice(-50),
      slowQueries: recentSlowQueries
    };
  }
  
  // 獲取系統健康狀態
  public async getHealthStatus(): Promise<HealthStatus> {
    const memoryUsage = process.memoryUsage();
    const memoryUsagePercent = (memoryUsage.heapUsed / memoryUsage.heapTotal) * 100;
    
    // 測試數據庫連接
    let databaseStatus: 'up' | 'down' | 'slow' = 'up';
    const dbTestStart = Date.now();
    
    try {
      // 這裡可以添加數據庫連接測試
      // await prisma.$queryRaw`SELECT 1`;
      const dbTestDuration = Date.now() - dbTestStart;
      if (dbTestDuration > 500) {
        databaseStatus = 'slow';
      }
    } catch (error) {
      databaseStatus = 'down';
      enhancedLogger.error('Database health check failed:', error);
    }
    
    // 測試緩存連接
    let cacheStatus: 'up' | 'down' = 'up';
    try {
      await cacheService.set('health-check', 'ok', 10);
      await cacheService.delete('health-check');
    } catch (error) {
      cacheStatus = 'down';
      enhancedLogger.error('Cache health check failed:', error);
    }
    
    // 評估系統狀態
    const stats = this.getPerformanceStats();
    const avgResponseTime = stats.averageResponseTime;
    
    let overallStatus: 'healthy' | 'unhealthy' | 'degraded' = 'healthy';
    
    if (databaseStatus === 'down' || cacheStatus === 'down') {
      overallStatus = 'unhealthy';
    } else if (
      databaseStatus === 'slow' ||
      memoryUsagePercent > 85 ||
      avgResponseTime > 2000 ||
      stats.slowRequestCount > 10
    ) {
      overallStatus = 'degraded';
    }
    
    return {
      status: overallStatus,
      timestamp: new Date(),
      services: {
        database: databaseStatus,
        cache: cacheStatus,
        memory: memoryUsagePercent > 90 ? 'critical' : memoryUsagePercent > 70 ? 'high' : 'normal',
        cpu: 'normal' // 簡化實現，可以添加 CPU 監控
      },
      metrics: {
        responseTime: avgResponseTime,
        memoryUsage: memoryUsagePercent,
        cpuUsage: 0, // 簡化實現
        activeConnections: 0 // 簡化實現
      }
    };
  }
  
  // 清理舊數據
  public cleanup(): void {
    const cutoffTime = Date.now() - (24 * 60 * 60 * 1000); // 24 小時前
    
    this.metrics = this.metrics.filter(m => m.timestamp.getTime() > cutoffTime);
    this.slowQueries = this.slowQueries.filter(q => q.timestamp.getTime() > cutoffTime);
    
    enhancedLogger.system('Performance monitoring data cleanup completed', {
      metricsCount: this.metrics.length,
      slowQueriesCount: this.slowQueries.length
    });
  }
  
  // 判斷是否為慢指標
  private isSlowMetric(name: string, value: number): boolean {
    const thresholds: Record<string, number> = {
      'database.query.duration': 1000, // 1 秒
      'api.response.time': 2000, // 2 秒
      'cache.operation.duration': 100 // 100 毫秒
    };
    
    return thresholds[name] ? value > thresholds[name] : false;
  }
}

// 性能監控裝飾器
export function monitorPerformance(
  metricName?: string,
  recordQuery: boolean = false
) {
  return function (target: any, propertyName: string, descriptor: PropertyDescriptor) {
    const method = descriptor.value;
    const finalMetricName = metricName || `${target.constructor.name}.${propertyName}`;
    
    descriptor.value = async function (...args: any[]) {
      const start = Date.now();
      const monitor = PerformanceMonitoringService.getInstance();
      
      try {
        const result = await method.apply(this, args);
        const duration = Date.now() - start;
        
        monitor.recordMetric(finalMetricName, duration, 'ms');
        
        if (recordQuery && typeof args[0] === 'string') {
          monitor.recordQuery(args[0], duration);
        }
        
        return result;
      } catch (error) {
        const duration = Date.now() - start;
        monitor.recordMetric(`${finalMetricName}.error`, duration, 'ms');
        throw error;
      }
    };
  };
}

// HTTP 請求性能監控中間件
export const performanceMonitoringMiddleware = (req: any, res: any, next: any) => {
  const start = Date.now();
  const monitor = PerformanceMonitoringService.getInstance();
  
  // 記錄請求開始
  req.performanceStart = start;
  
  // 重寫 res.end 以記錄響應時間
  const originalEnd = res.end;
  res.end = function (...args: any[]) {
    const duration = Date.now() - start;
    const endpoint = `${req.method} ${req.route?.path || req.path}`;
    
    // 記錄API響應時間指標
    monitor.recordMetric('api.response.time', duration, 'ms', {
      endpoint,
      statusCode: res.statusCode,
      method: req.method,
      userId: req.user?.id,
      userAgent: req.get('User-Agent'),
      ip: req.ip || req.connection.remoteAddress
    });

    // 記錄端點性能 (暫時註釋以避免編譯錯誤)
    // monitor.recordEndpoint(endpoint, duration, res.statusCode);
    
    // 記錄慢請求
    if (duration > 2000) {
      enhancedLogger.warn('Slow API request detected', {
        endpoint,
        duration: `${duration}ms`,
        statusCode: res.statusCode,
        userId: req.user?.id,
        method: req.method,
        ip: req.ip || req.connection.remoteAddress
      });
    }

    // 記錄錯誤請求
    if (res.statusCode >= 400) {
      enhancedLogger.warn('API error response', {
        endpoint,
        duration: `${duration}ms`,
        statusCode: res.statusCode,
        userId: req.user?.id,
        method: req.method
      });
    }
    
    return originalEnd.apply(this, args);
  };
  
  next();
};

// 導出單例實例
export const performanceMonitor = PerformanceMonitoringService.getInstance();

// 定期清理任務（可以在應用啟動時設置）
if (process.env.NODE_ENV !== 'test') {
  setInterval(() => {
    performanceMonitor.cleanup();
  }, 60 * 60 * 1000); // 每小時清理一次
}

