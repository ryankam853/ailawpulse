// 移除PrismaClient導入，使用統一的prisma實例
import { enhancedLogger, performanceLogger } from './logger';
import { performanceMonitor } from '../services/performanceService';
import { prisma } from './prisma';

// 查詢分析器接口
export interface QueryAnalyzer {
  executeAndAnalyze<T>(
    queryName: string,
    queryFn: () => Promise<T>,
    metadata?: Record<string, any>
  ): Promise<T>;
  
  analyzeSlowQueries(thresholdMs?: number): Promise<SlowQueryReport[]>;
  generateOptimizationReport(): Promise<OptimizationReport>;
}

// 慢查詢報告
export interface SlowQueryReport {
  query: string;
  averageTime: number;
  executionCount: number;
  maxTime: number;
  minTime: number;
  lastExecuted: Date;
  suggestions: string[];
}

// 優化報告
export interface OptimizationReport {
  totalQueries: number;
  slowQueries: number;
  averageResponseTime: number;
  topSlowQueries: SlowQueryReport[];
  indexSuggestions: IndexSuggestion[];
  cacheOpportunities: CacheOpportunity[];
}

// 索引建議
export interface IndexSuggestion {
  table: string;
  columns: string[];
  reason: string;
  estimatedImprovement: string;
  sql: string;
}

// 緩存機會
export interface CacheOpportunity {
  queryPattern: string;
  frequency: number;
  averageTime: number;
  suggestedTTL: number;
  reason: string;
}

export class PrismaQueryAnalyzer implements QueryAnalyzer {
  private queryMetrics = new Map<string, {
    times: number[];
    count: number;
    lastExecuted: Date;
  }>();

  constructor() {
    // 直接使用統一的 prisma 實例
  }

  async executeAndAnalyze<T>(
    queryName: string,
    queryFn: () => Promise<T>,
    metadata: Record<string, any> = {}
  ): Promise<T> {
    const start = Date.now();
    
    try {
      enhancedLogger.debug(`Executing query: ${queryName}`, metadata);
      
      const result = await queryFn();
      const executionTime = Date.now() - start;
      
      // 記錄查詢指標
      this.recordQueryMetrics(queryName, executionTime);
      
      // 記錄到性能監控系統
      performanceMonitor.recordQuery(
        queryName,
        executionTime,
        [metadata],
        metadata.userId,
        metadata.endpoint
      );
      
      // 如果查詢較慢，記錄警告
      if (executionTime > 1000) {
        enhancedLogger.slowQuery(queryName, executionTime, {
          queryName,
          metadata
        });
      }
      
      enhancedLogger.debug(`Query completed: ${queryName} in ${executionTime}ms`);
      return result;
      
    } catch (error) {
      const executionTime = Date.now() - start;
      
      enhancedLogger.error(`Query failed: ${queryName} after ${executionTime}ms`, error, {
        queryName,
        executionTime,
        metadata
      });
      
      // 記錄失敗的查詢
      performanceMonitor.recordMetric(`${queryName}.error`, executionTime, 'ms', {
        error: error instanceof Error ? error.message : 'Unknown error',
        metadata
      });
      
      throw error;
    }
  }

  private recordQueryMetrics(queryName: string, executionTime: number): void {
    const existing = this.queryMetrics.get(queryName) || {
      times: [],
      count: 0,
      lastExecuted: new Date()
    };

    existing.times.push(executionTime);
    existing.count += 1;
    existing.lastExecuted = new Date();

    // 保持最近 100 次執行的記錄
    if (existing.times.length > 100) {
      existing.times = existing.times.slice(-100);
    }

    this.queryMetrics.set(queryName, existing);
  }

  async analyzeSlowQueries(thresholdMs: number = 1000): Promise<SlowQueryReport[]> {
    const reports: SlowQueryReport[] = [];

    for (const [queryName, metrics] of Array.from(this.queryMetrics.entries())) {
      const { times, count, lastExecuted } = metrics;
      
      if (times.length === 0) continue;

      const averageTime = times.reduce((sum, time) => sum + time, 0) / times.length;
      const maxTime = Math.max(...times);
      const minTime = Math.min(...times);

      if (averageTime >= thresholdMs) {
        const suggestions = this.generateQuerySuggestions(queryName, averageTime, maxTime);
        
        reports.push({
          query: queryName,
          averageTime,
          executionCount: count,
          maxTime,
          minTime,
          lastExecuted,
          suggestions
        });
      }
    }

    return reports.sort((a, b) => b.averageTime - a.averageTime);
  }

  private generateQuerySuggestions(queryName: string, avgTime: number, maxTime: number): string[] {
    const suggestions: string[] = [];

    if (avgTime > 5000) {
      suggestions.push('考慮添加數據庫索引以優化查詢性能');
    }

    if (avgTime > 2000) {
      suggestions.push('建議實施查詢結果緩存');
    }

    if (maxTime > avgTime * 3) {
      suggestions.push('查詢時間波動較大，檢查是否有鎖定或資源競爭');
    }

    if (queryName.includes('findMany') && avgTime > 1000) {
      suggestions.push('考慮使用分頁或限制返回結果數量');
    }

    if (queryName.includes('search') && avgTime > 500) {
      suggestions.push('考慮使用全文搜索引擎（如 Elasticsearch）');
    }

    return suggestions;
  }

  async generateOptimizationReport(): Promise<OptimizationReport> {
    const slowQueries = await this.analyzeSlowQueries();
    const allQueries = Array.from(this.queryMetrics.values());
    
    const totalQueries = allQueries.reduce((sum, metrics) => sum + metrics.count, 0);
    const allTimes = allQueries.flatMap(metrics => metrics.times);
    const averageResponseTime = allTimes.length > 0 
      ? allTimes.reduce((sum, time) => sum + time, 0) / allTimes.length 
      : 0;

    const indexSuggestions = this.generateIndexSuggestions();
    const cacheOpportunities = this.identifyCacheOpportunities();

    return {
      totalQueries,
      slowQueries: slowQueries.length,
      averageResponseTime,
      topSlowQueries: slowQueries.slice(0, 10),
      indexSuggestions,
      cacheOpportunities
    };
  }

  private generateIndexSuggestions(): IndexSuggestion[] {
    const suggestions: IndexSuggestion[] = [];

    // 基於常見查詢模式生成索引建議
    const commonPatterns = [
      {
        table: 'Case',
        columns: ['lawyerId', 'status'],
        reason: '律師案件狀態查詢頻繁',
        estimatedImprovement: '60-80%',
        sql: 'CREATE INDEX "Case_lawyerId_status_idx" ON "Case" ("lawyerId", "status");'
      },
      {
        table: 'Task',
        columns: ['assignedToId', 'status', 'dueDate'],
        reason: '用戶任務查詢是核心功能',
        estimatedImprovement: '70-90%',
        sql: 'CREATE INDEX "Task_assignedToId_status_dueDate_idx" ON "Task" ("assignedToId", "status", "dueDate");'
      },
      {
        table: 'Document',
        columns: ['caseId', 'createdAt'],
        reason: '案件文檔按時間排序查詢',
        estimatedImprovement: '50-70%',
        sql: 'CREATE INDEX "Document_caseId_createdAt_idx" ON "Document" ("caseId", "createdAt" DESC);'
      }
    ];

    return commonPatterns;
  }

  private identifyCacheOpportunities(): CacheOpportunity[] {
    const opportunities: CacheOpportunity[] = [];

    for (const [queryName, metrics] of Array.from(this.queryMetrics.entries())) {
      const { times, count } = metrics;
      
      if (times.length === 0) continue;

      const averageTime = times.reduce((sum, time) => sum + time, 0) / times.length;
      const frequency = count;

      // 識別適合緩存的查詢模式
      if (frequency > 10 && averageTime > 200) {
        let suggestedTTL = 300; // 默認 5 分鐘
        let reason = '查詢頻率高且響應時間較慢';

        if (queryName.includes('getUser') || queryName.includes('getLawyers')) {
          suggestedTTL = 600; // 用戶數據緩存 10 分鐘
          reason = '用戶數據相對穩定，適合緩存';
        } else if (queryName.includes('getStats') || queryName.includes('getCounts')) {
          suggestedTTL = 900; // 統計數據緩存 15 分鐘
          reason = '統計數據計算複雜，適合較長時間緩存';
        } else if (queryName.includes('search')) {
          suggestedTTL = 180; // 搜索結果緩存 3 分鐘
          reason = '搜索結果可能變化較快，適合短時間緩存';
        }

        opportunities.push({
          queryPattern: queryName,
          frequency,
          averageTime,
          suggestedTTL,
          reason
        });
      }
    }

    return opportunities.sort((a, b) => b.frequency * b.averageTime - a.frequency * a.averageTime);
  }

  // 清理舊的指標數據
  cleanup(): void {
    const cutoffTime = Date.now() - (24 * 60 * 60 * 1000); // 24 小時前
    
    for (const [queryName, metrics] of Array.from(this.queryMetrics.entries())) {
      if (metrics.lastExecuted.getTime() < cutoffTime) {
        this.queryMetrics.delete(queryName);
      }
    }

    // 只在非測試環境下記錄日誌
    if (process.env.NODE_ENV !== 'test') {
      console.log('Query analyzer metrics cleaned up', {
        remainingQueries: this.queryMetrics.size
      });
    }
  }

  // 導出查詢指標（用於調試）
  exportMetrics(): Record<string, any> {
    const metrics: Record<string, any> = {};
    
    for (const [queryName, data] of Array.from(this.queryMetrics.entries())) {
      const { times, count, lastExecuted } = data;
      const averageTime = times.length > 0 
        ? times.reduce((sum, time) => sum + time, 0) / times.length 
        : 0;

      metrics[queryName] = {
        count,
        averageTime: Math.round(averageTime),
        maxTime: times.length > 0 ? Math.max(...times) : 0,
        minTime: times.length > 0 ? Math.min(...times) : 0,
        lastExecuted
      };
    }

    return metrics;
  }
}

// 創建全局查詢分析器實例
export const createQueryAnalyzer = (): PrismaQueryAnalyzer => {
  return new PrismaQueryAnalyzer();
};

// 查詢裝飾器，自動進行性能分析
export function analyzeQuery(queryName?: string) {
  return function (target: any, propertyName: string, descriptor?: PropertyDescriptor) {
    // 確保 descriptor 存在
    if (!descriptor) {
      descriptor = Object.getOwnPropertyDescriptor(target, propertyName) || {
        value: target[propertyName],
        writable: true,
        enumerable: true,
        configurable: true
      };
    }

    const method = descriptor.value;
    if (typeof method !== 'function') {
      return descriptor;
    }

    const finalQueryName = queryName || `${target.constructor?.name || 'Unknown'}.${propertyName}`;
    
    descriptor.value = async function (this: any, ...args: any[]) {
      try {
        // 假設服務實例中有 queryAnalyzer 屬性
        if (this.queryAnalyzer && typeof this.queryAnalyzer.executeAndAnalyze === 'function') {
          return await this.queryAnalyzer.executeAndAnalyze(
            finalQueryName,
            () => method.apply(this, args),
            {
              args: args.map((arg, index) => ({ [`arg${index}`]: arg })),
              timestamp: new Date()
            }
          );
        } else {
          // 如果沒有查詢分析器，直接執行原方法
          return await method.apply(this, args);
        }
      } catch (error) {
        // 如果裝飾器出錯，至少要執行原方法
        console.warn(`Query analyzer decorator failed for ${finalQueryName}:`, error);
        return await method.apply(this, args);
      }
    };

    return descriptor;
  };
}

// 定期清理任務
if (process.env.NODE_ENV !== 'test') {
  setInterval(() => {
    // 這裡需要訪問全局的查詢分析器實例進行清理
    // 具體實現會在服務中設置
  }, 60 * 60 * 1000); // 每小時清理一次
}
