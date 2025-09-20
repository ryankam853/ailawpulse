import { prisma } from '../utils/prisma';
import { enhancedLogger, slowQueryLogger } from '../utils/logger';
import { alertService, AlertType, AlertLevel } from './alertService';

// 慢查詢記錄接口
export interface SlowQueryRecord {
  id: string;
  query: string;
  duration: number;
  timestamp: Date;
  parameters?: any[];
  stackTrace?: string;
  endpoint?: string;
  userId?: string;
  executionCount: number;
  avgDuration: number;
  maxDuration: number;
  minDuration: number;
}

// 數據庫連接統計
export interface DatabaseStats {
  totalQueries: number;
  slowQueries: number;
  averageDuration: number;
  connectionsActive: number;
  connectionsIdle: number;
  tableStats: TableStats[];
  indexUsage: IndexUsageStats[];
  lockWaits: number;
  deadlocks: number;
}

// 表格統計
export interface TableStats {
  tableName: string;
  rowCount: number;
  dataSize: number;
  indexSize: number;
  lastAnalyzed?: Date;
  mostAccessedColumns: string[];
}

// 索引使用統計
export interface IndexUsageStats {
  tableName: string;
  indexName: string;
  usageCount: number;
  scanRatio: number; // 掃描與查找的比例
  isUnique: boolean;
  recommendation: string;
}

// 查詢性能建議
export interface QueryOptimizationSuggestion {
  type: 'index' | 'query_rewrite' | 'schema_change' | 'caching';
  priority: 'high' | 'medium' | 'low';
  description: string;
  impact: string;
  implementation: string;
  estimatedImprovement: string;
}

export class DatabaseMonitorService {
  private static instance: DatabaseMonitorService;
  private slowQueryRecords = new Map<string, SlowQueryRecord>();
  private slowQueryThreshold = 1000; // 1秒
  private queryPatternCache = new Map<string, string>();

  private constructor() {
    this.startPeriodicAnalysis();
  }

  public static getInstance(): DatabaseMonitorService {
    if (!DatabaseMonitorService.instance) {
      DatabaseMonitorService.instance = new DatabaseMonitorService();
    }
    return DatabaseMonitorService.instance;
  }

  // 記錄查詢執行
  public recordQuery(
    query: string,
    duration: number,
    parameters?: any[],
    endpoint?: string,
    userId?: string
  ): void {
    const queryPattern = this.extractQueryPattern(query);
    const queryKey = this.generateQueryKey(queryPattern);

    // 如果是慢查詢，記錄詳細信息
    if (duration > this.slowQueryThreshold) {
      this.recordSlowQuery(queryPattern, duration, parameters, endpoint, userId);
    }

    // 記錄所有查詢的基本統計
    this.updateQueryStats(queryKey, duration);
  }

  // 記錄慢查詢
  private recordSlowQuery(
    query: string,
    duration: number,
    parameters?: any[],
    endpoint?: string,
    userId?: string
  ): void {
    const queryKey = this.generateQueryKey(query);
    const existingRecord = this.slowQueryRecords.get(queryKey);

    if (existingRecord) {
      // 更新現有記錄
      existingRecord.executionCount++;
      existingRecord.avgDuration = (existingRecord.avgDuration * (existingRecord.executionCount - 1) + duration) / existingRecord.executionCount;
      existingRecord.maxDuration = Math.max(existingRecord.maxDuration, duration);
      existingRecord.minDuration = Math.min(existingRecord.minDuration, duration);
      existingRecord.timestamp = new Date();
    } else {
      // 創建新記錄
      const record: SlowQueryRecord = {
        id: this.generateRecordId(),
        query,
        duration,
        timestamp: new Date(),
        parameters: this.sanitizeParameters(parameters),
        stackTrace: new Error().stack,
        endpoint,
        userId,
        executionCount: 1,
        avgDuration: duration,
        maxDuration: duration,
        minDuration: duration
      };

      this.slowQueryRecords.set(queryKey, record);
    }

    // 記錄到專用日誌
    slowQueryLogger.warn('Slow query detected', {
      query: query.substring(0, 500),
      duration,
      endpoint,
      userId,
      threshold: this.slowQueryThreshold
    });

    // 觸發警報（如果查詢非常慢）
    if (duration > 5000) { // 5秒以上
      alertService.triggerManualAlert(
        AlertType.DATABASE,
        AlertLevel.CRITICAL,
        '檢測到極慢查詢',
        `數據庫查詢執行時間達到 ${duration}ms，需要立即優化`,
        {
          query: query.substring(0, 200),
          duration,
          endpoint,
          userId
        }
      );
    }
  }

  // 獲取數據庫統計信息
  public async getDatabaseStats(): Promise<DatabaseStats> {
    try {
      // 基本查詢統計
      const totalQueries = this.getTotalQueriesCount();
      const slowQueries = this.slowQueryRecords.size;
      const averageDuration = this.getAverageDuration();

      // PostgreSQL特定統計
      const pgStats = await this.getPostgreSQLStats();
      
      return {
        totalQueries,
        slowQueries,
        averageDuration,
        connectionsActive: pgStats.connectionsActive || 0,
        connectionsIdle: pgStats.connectionsIdle || 0,
        tableStats: await this.getTableStats(),
        indexUsage: await this.getIndexUsageStats(),
        lockWaits: pgStats.lockWaits || 0,
        deadlocks: pgStats.deadlocks || 0
      };
    } catch (error) {
      enhancedLogger.error('Failed to get database stats:', error);
      throw error;
    }
  }

  // 獲取PostgreSQL統計信息
  private async getPostgreSQLStats(): Promise<any> {
    try {
      // 連接統計
      const connectionStats = await prisma.$queryRaw`
        SELECT 
          count(*) as total_connections,
          count(*) FILTER (WHERE state = 'active') as active_connections,
          count(*) FILTER (WHERE state = 'idle') as idle_connections
        FROM pg_stat_activity 
        WHERE datname = current_database()
      `;

      // 鎖等待統計
      const lockStats = await prisma.$queryRaw`
        SELECT 
          count(*) as waiting_queries
        FROM pg_stat_activity 
        WHERE wait_event_type IS NOT NULL
      `;

      return {
        connectionsActive: Number((connectionStats as any)[0]?.active_connections) || 0,
        connectionsIdle: Number((connectionStats as any)[0]?.idle_connections) || 0,
        lockWaits: Number((lockStats as any)[0]?.waiting_queries) || 0,
        deadlocks: 0 // 簡化實現
      };
    } catch (error) {
      enhancedLogger.warn('Could not fetch PostgreSQL stats:', error);
      return {};
    }
  }

  // 獲取表格統計
  private async getTableStats(): Promise<TableStats[]> {
    try {
      const tableStatsQuery = await prisma.$queryRaw`
        SELECT 
          schemaname,
          tablename as table_name,
          n_tup_ins + n_tup_upd + n_tup_del as total_operations,
          n_live_tup as row_count,
          pg_total_relation_size(schemaname||'.'||tablename) as total_size,
          pg_relation_size(schemaname||'.'||tablename) as data_size,
          pg_total_relation_size(schemaname||'.'||tablename) - pg_relation_size(schemaname||'.'||tablename) as index_size,
          last_analyze,
          last_autoanalyze
        FROM pg_stat_user_tables 
        ORDER BY total_operations DESC 
        LIMIT 10
      `;

      return (tableStatsQuery as any[]).map(row => ({
        tableName: row.table_name,
        rowCount: Number(row.row_count) || 0,
        dataSize: Number(row.data_size) || 0,
        indexSize: Number(row.index_size) || 0,
        lastAnalyzed: row.last_analyze || row.last_autoanalyze,
        mostAccessedColumns: [] // 簡化實現
      }));
    } catch (error) {
      enhancedLogger.warn('Could not fetch table stats:', error);
      return [];
    }
  }

  // 獲取索引使用統計
  private async getIndexUsageStats(): Promise<IndexUsageStats[]> {
    try {
      const indexStatsQuery = await prisma.$queryRaw`
        SELECT 
          schemaname,
          tablename as table_name,
          indexname as index_name,
          idx_scan as usage_count,
          idx_tup_read,
          idx_tup_fetch,
          indisunique as is_unique
        FROM pg_stat_user_indexes psi
        JOIN pg_index pi ON psi.indexrelid = pi.indexrelid
        WHERE idx_scan > 0
        ORDER BY idx_scan DESC
        LIMIT 20
      `;

      return (indexStatsQuery as any[]).map(row => ({
        tableName: row.table_name,
        indexName: row.index_name,
        usageCount: Number(row.usage_count) || 0,
        scanRatio: this.calculateScanRatio(row.idx_tup_read, row.idx_tup_fetch),
        isUnique: Boolean(row.is_unique),
        recommendation: this.generateIndexRecommendation(row)
      }));
    } catch (error) {
      enhancedLogger.warn('Could not fetch index usage stats:', error);
      return [];
    }
  }

  // 生成查詢優化建議
  public generateOptimizationSuggestions(): QueryOptimizationSuggestion[] {
    const suggestions: QueryOptimizationSuggestion[] = [];

    // 分析慢查詢模式
    for (const [_, record] of this.slowQueryRecords) {
      const queryAnalysis = this.analyzeQuery(record.query);
      
      if (queryAnalysis.needsIndex) {
        suggestions.push({
          type: 'index',
          priority: 'high',
          description: `為表 ${queryAnalysis.tableName} 的列 ${queryAnalysis.columns.join(', ')} 添加索引`,
          impact: `可能提升查詢性能 60-90%`,
          implementation: `CREATE INDEX idx_${queryAnalysis.tableName}_${queryAnalysis.columns.join('_')} ON ${queryAnalysis.tableName} (${queryAnalysis.columns.join(', ')});`,
          estimatedImprovement: `從 ${record.avgDuration}ms 降至 ${Math.round(record.avgDuration * 0.2)}ms`
        });
      }

      if (queryAnalysis.hasSelectAll) {
        suggestions.push({
          type: 'query_rewrite',
          priority: 'medium',
          description: '避免使用 SELECT *，只選擇需要的列',
          impact: '減少網絡傳輸和內存使用',
          implementation: '明確指定需要的列名',
          estimatedImprovement: '性能提升 10-30%'
        });
      }

      if (queryAnalysis.hasSubquery) {
        suggestions.push({
          type: 'query_rewrite',
          priority: 'medium',
          description: '考慮將子查詢重寫為 JOIN',
          impact: '可能顯著提升查詢性能',
          implementation: '使用 INNER/LEFT JOIN 替代子查詢',
          estimatedImprovement: '性能提升 20-50%'
        });
      }
    }

    // 添加緩存建議
    if (this.getFrequentlyAccessedQueries().length > 0) {
      suggestions.push({
        type: 'caching',
        priority: 'medium',
        description: '對頻繁查詢的結果實施緩存策略',
        impact: '減少數據庫負載，提升響應速度',
        implementation: '使用 Redis 或內存緩存存儲查詢結果',
        estimatedImprovement: '響應時間減少 70-95%'
      });
    }

    return suggestions.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }

  // 獲取慢查詢報告
  public getSlowQueryReport(threshold?: number): {
    threshold: number;
    totalSlowQueries: number;
    slowQueries: SlowQueryRecord[];
    topSlowQueries: SlowQueryRecord[];
    optimizationSuggestions: QueryOptimizationSuggestion[];
  } {
    const effectiveThreshold = threshold || this.slowQueryThreshold;
    const slowQueries = Array.from(this.slowQueryRecords.values())
      .filter(record => record.avgDuration >= effectiveThreshold)
      .sort((a, b) => b.avgDuration - a.avgDuration);

    return {
      threshold: effectiveThreshold,
      totalSlowQueries: slowQueries.length,
      slowQueries: slowQueries.slice(0, 50), // 最多返回50個
      topSlowQueries: slowQueries.slice(0, 10), // 前10個最慢的
      optimizationSuggestions: this.generateOptimizationSuggestions()
    };
  }

  // 定期分析
  private startPeriodicAnalysis(): void {
    // 每10分鐘清理舊數據
    setInterval(() => {
      this.cleanupOldRecords();
    }, 600000);

    // 每小時生成性能報告
    setInterval(() => {
      this.generatePerformanceReport();
    }, 3600000);

    enhancedLogger.info('Database monitoring periodic analysis started');
  }

  // 清理舊記錄
  private cleanupOldRecords(): void {
    const oneHourAgo = Date.now() - 3600000; // 1小時前
    let cleanedCount = 0;

    for (const [key, record] of this.slowQueryRecords.entries()) {
      if (record.timestamp.getTime() < oneHourAgo && record.executionCount === 1) {
        this.slowQueryRecords.delete(key);
        cleanedCount++;
      }
    }

    if (cleanedCount > 0) {
      enhancedLogger.info(`Cleaned up ${cleanedCount} old slow query records`);
    }
  }

  // 生成性能報告
  private async generatePerformanceReport(): Promise<void> {
    try {
      const stats = await this.getDatabaseStats();
      const report = this.getSlowQueryReport();

      enhancedLogger.system('Database performance report', {
        totalQueries: stats.totalQueries,
        slowQueries: stats.slowQueries,
        averageDuration: stats.averageDuration,
        activeConnections: stats.connectionsActive,
        topSlowQueries: report.topSlowQueries.slice(0, 3).map(q => ({
          query: q.query.substring(0, 100),
          avgDuration: q.avgDuration,
          executionCount: q.executionCount
        }))
      });
    } catch (error) {
      enhancedLogger.error('Failed to generate database performance report:', error);
    }
  }

  // 輔助方法
  private extractQueryPattern(query: string): string {
    // 簡化查詢模式提取
    return query
      .replace(/\$\d+/g, '$?') // 參數化查詢佔位符
      .replace(/'[^']*'/g, "'?'") // 字符串字面值
      .replace(/\d+/g, '?') // 數字字面值
      .replace(/\s+/g, ' ') // 標準化空白
      .trim();
  }

  private generateQueryKey(query: string): string {
    return Buffer.from(query).toString('base64').substring(0, 32);
  }

  private generateRecordId(): string {
    return `slow-query-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private sanitizeParameters(parameters?: any[]): any[] {
    if (!parameters) return [];
    
    return parameters.map(param => {
      if (typeof param === 'string' && param.length > 100) {
        return param.substring(0, 100) + '...';
      }
      return param;
    });
  }

  private updateQueryStats(queryKey: string, duration: number): void {
    // 簡化實現，後續可以添加更詳細的統計
  }

  private getTotalQueriesCount(): number {
    // 簡化實現
    return Array.from(this.slowQueryRecords.values())
      .reduce((sum, record) => sum + record.executionCount, 0);
  }

  private getAverageDuration(): number {
    const records = Array.from(this.slowQueryRecords.values());
    if (records.length === 0) return 0;
    
    const totalDuration = records.reduce((sum, record) => sum + record.avgDuration * record.executionCount, 0);
    const totalExecutions = records.reduce((sum, record) => sum + record.executionCount, 0);
    
    return totalExecutions > 0 ? totalDuration / totalExecutions : 0;
  }

  private calculateScanRatio(tupRead: number, tupFetch: number): number {
    if (!tupRead || tupRead === 0) return 0;
    return tupFetch / tupRead;
  }

  private generateIndexRecommendation(indexData: any): string {
    const scanRatio = this.calculateScanRatio(indexData.idx_tup_read, indexData.idx_tup_fetch);
    
    if (scanRatio < 0.1) {
      return '考慮刪除此索引，使用率過低';
    } else if (scanRatio > 0.9) {
      return '索引使用良好';
    } else {
      return '索引使用率中等，監控使用情況';
    }
  }

  private analyzeQuery(query: string): {
    needsIndex: boolean;
    hasSelectAll: boolean;
    hasSubquery: boolean;
    tableName: string;
    columns: string[];
  } {
    const needsIndex = query.includes('WHERE') && !query.includes('INDEX');
    const hasSelectAll = query.includes('SELECT *');
    const hasSubquery = query.includes('SELECT') && query.split('SELECT').length > 2;
    
    // 簡化的表名和列提取
    const tableMatch = query.match(/FROM\s+(\w+)/i);
    const tableName = tableMatch ? tableMatch[1] : 'unknown';
    
    const whereMatch = query.match(/WHERE\s+(\w+)/i);
    const columns = whereMatch ? [whereMatch[1]] : [];

    return {
      needsIndex,
      hasSelectAll,
      hasSubquery,
      tableName,
      columns
    };
  }

  private getFrequentlyAccessedQueries(): SlowQueryRecord[] {
    return Array.from(this.slowQueryRecords.values())
      .filter(record => record.executionCount > 10)
      .sort((a, b) => b.executionCount - a.executionCount)
      .slice(0, 5);
  }
}

// 導出單例實例
export const databaseMonitor = DatabaseMonitorService.getInstance();
