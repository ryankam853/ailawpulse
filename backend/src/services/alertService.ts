import { enhancedLogger, systemLogger, securityLogger } from '../utils/logger';
import { performanceMonitor } from './performanceService';

// 警報等級
export enum AlertLevel {
  INFO = 'info',
  WARNING = 'warning',
  CRITICAL = 'critical',
  EMERGENCY = 'emergency'
}

// 警報類型
export enum AlertType {
  PERFORMANCE = 'performance',
  SYSTEM = 'system',
  SECURITY = 'security',
  DATABASE = 'database',
  API = 'api'
}

// 警報接口
export interface Alert {
  id: string;
  type: AlertType;
  level: AlertLevel;
  title: string;
  message: string;
  metadata?: Record<string, any>;
  timestamp: Date;
  resolved: boolean;
  resolvedAt?: Date;
  count: number; // 相同警報的計數
}

// 警報規則接口
export interface AlertRule {
  id: string;
  name: string;
  type: AlertType;
  level: AlertLevel;
  condition: (metrics: any) => boolean;
  message: (metrics: any) => string;
  cooldown: number; // 冷卻時間（毫秒）
  enabled: boolean;
}

export class AlertService {
  private static instance: AlertService;
  private activeAlerts = new Map<string, Alert>();
  private alertRules: AlertRule[] = [];
  private lastAlertTimes = new Map<string, number>();

  private constructor() {
    this.initializeDefaultRules();
    this.startMonitoring();
  }

  public static getInstance(): AlertService {
    if (!AlertService.instance) {
      AlertService.instance = new AlertService();
    }
    return AlertService.instance;
  }

  // 初始化默認警報規則
  private initializeDefaultRules(): void {
    this.alertRules = [
      // API響應時間警報
      {
        id: 'api-slow-response',
        name: 'API響應時間過慢',
        type: AlertType.API,
        level: AlertLevel.WARNING,
        condition: (metrics) => metrics.averageResponseTime > 2000,
        message: (metrics) => `API平均響應時間過慢：${metrics.averageResponseTime}ms`,
        cooldown: 300000, // 5分鐘
        enabled: true
      },

      // 慢查詢警報
      {
        id: 'database-slow-queries',
        name: '數據庫慢查詢過多',
        type: AlertType.DATABASE,
        level: AlertLevel.WARNING,
        condition: (metrics) => metrics.slowRequestCount > 10,
        message: (metrics) => `檢測到過多慢查詢：${metrics.slowRequestCount}個`,
        cooldown: 600000, // 10分鐘
        enabled: true
      },

      // 內存使用率警報
      {
        id: 'system-high-memory',
        name: '系統內存使用率過高',
        type: AlertType.SYSTEM,
        level: AlertLevel.CRITICAL,
        condition: (metrics) => {
          const memoryUsage = process.memoryUsage();
          const heapUsedPercent = (memoryUsage.heapUsed / memoryUsage.heapTotal) * 100;
          return heapUsedPercent > 85;
        },
        message: (metrics) => {
          const memoryUsage = process.memoryUsage();
          const heapUsedPercent = Math.round((memoryUsage.heapUsed / memoryUsage.heapTotal) * 100);
          return `系統內存使用率達到 ${heapUsedPercent}%`;
        },
        cooldown: 300000, // 5分鐘
        enabled: true
      },

      // 錯誤率警報
      {
        id: 'api-error-rate',
        name: 'API錯誤率過高',
        type: AlertType.API,
        level: AlertLevel.CRITICAL,
        condition: (metrics) => {
          const errorRate = (metrics.errorCount / Math.max(metrics.requestCount, 1)) * 100;
          return errorRate > 10; // 錯誤率超過10%
        },
        message: (metrics) => {
          const errorRate = Math.round((metrics.errorCount / Math.max(metrics.requestCount, 1)) * 100);
          return `API錯誤率過高：${errorRate}%`;
        },
        cooldown: 180000, // 3分鐘
        enabled: true
      },

      // 系統負載警報
      {
        id: 'system-high-load',
        name: '系統負載過高',
        type: AlertType.SYSTEM,
        level: AlertLevel.WARNING,
        condition: (metrics) => metrics.requestCount > 1000, // 最近一小時超過1000個請求
        message: (metrics) => `系統負載較高，最近一小時處理了 ${metrics.requestCount} 個請求`,
        cooldown: 1800000, // 30分鐘
        enabled: true
      },

      // 數據庫連接警報
      {
        id: 'database-connection-issue',
        name: '數據庫連接問題',
        type: AlertType.DATABASE,
        level: AlertLevel.EMERGENCY,
        condition: (metrics) => metrics.databaseStatus === 'down',
        message: () => '數據庫連接失敗，系統可能無法正常運作',
        cooldown: 60000, // 1分鐘
        enabled: true
      }
    ];

    enhancedLogger.info('Alert rules initialized', { rulesCount: this.alertRules.length });
  }

  // 開始監控
  private startMonitoring(): void {
    // 每30秒檢查一次警報條件
    setInterval(() => {
      this.checkAlerts();
    }, 30000);

    // 每小時清理已解決的舊警報
    setInterval(() => {
      this.cleanupResolvedAlerts();
    }, 3600000);

    enhancedLogger.info('Alert monitoring started');
  }

  // 檢查警報條件
  private async checkAlerts(): Promise<void> {
    try {
      // 獲取系統指標
      const performanceStats = performanceMonitor.getPerformanceStats();
      const healthStatus = await performanceMonitor.getHealthStatus();

      const metrics = {
        ...performanceStats,
        databaseStatus: healthStatus.services.database,
        cacheStatus: healthStatus.services.cache
      };

      // 檢查每個警報規則
      for (const rule of this.alertRules) {
        if (!rule.enabled) continue;

        try {
          const shouldTrigger = rule.condition(metrics);
          const alertKey = rule.id;

          if (shouldTrigger) {
            this.triggerAlert(rule, metrics);
          } else {
            // 如果條件不滿足，嘗試解決現有警報
            this.resolveAlert(alertKey);
          }
        } catch (error) {
          enhancedLogger.error(`Error checking alert rule ${rule.id}:`, error);
        }
      }
    } catch (error) {
      enhancedLogger.error('Error in alert checking process:', error);
    }
  }

  // 觸發警報
  private triggerAlert(rule: AlertRule, metrics: any): void {
    const now = Date.now();
    const lastAlertTime = this.lastAlertTimes.get(rule.id) || 0;

    // 檢查冷卻時間
    if (now - lastAlertTime < rule.cooldown) {
      return;
    }

    const alertKey = rule.id;
    let alert = this.activeAlerts.get(alertKey);

    if (alert) {
      // 更新現有警報計數
      alert.count++;
      alert.timestamp = new Date();
    } else {
      // 創建新警報
      alert = {
        id: this.generateAlertId(),
        type: rule.type,
        level: rule.level,
        title: rule.name,
        message: rule.message(metrics),
        metadata: {
          ruleId: rule.id,
          metrics: this.sanitizeMetrics(metrics),
          triggerTime: new Date().toISOString()
        },
        timestamp: new Date(),
        resolved: false,
        count: 1
      };

      this.activeAlerts.set(alertKey, alert);
    }

    // 記錄警報
    this.logAlert(alert);
    
    // 更新最後警報時間
    this.lastAlertTimes.set(rule.id, now);
  }

  // 解決警報
  private resolveAlert(alertKey: string): void {
    const alert = this.activeAlerts.get(alertKey);
    if (alert && !alert.resolved) {
      alert.resolved = true;
      alert.resolvedAt = new Date();
      
      enhancedLogger.info('Alert resolved', {
        alertId: alert.id,
        type: alert.type,
        duration: alert.resolvedAt.getTime() - alert.timestamp.getTime()
      });
    }
  }

  // 記錄警報
  private logAlert(alert: Alert): void {
    const logData = {
      alertId: alert.id,
      type: alert.type,
      level: alert.level,
      title: alert.title,
      message: alert.message,
      count: alert.count,
      metadata: alert.metadata
    };

    switch (alert.level) {
      case AlertLevel.INFO:
        enhancedLogger.info(`Alert: ${alert.title}`, logData);
        break;
      case AlertLevel.WARNING:
        enhancedLogger.warn(`Alert: ${alert.title}`, logData);
        break;
      case AlertLevel.CRITICAL:
        enhancedLogger.error(`Critical Alert: ${alert.title}`, logData);
        break;
      case AlertLevel.EMERGENCY:
        enhancedLogger.error(`EMERGENCY Alert: ${alert.title}`, logData);
        securityLogger.error(`EMERGENCY Alert: ${alert.title}`, logData);
        break;
    }

    // 系統監控日誌
    systemLogger.info('System alert triggered', logData);
  }

  // 清理已解決的舊警報
  private cleanupResolvedAlerts(): void {
    const oneHourAgo = Date.now() - 3600000;
    let cleanedCount = 0;

    for (const [key, alert] of this.activeAlerts.entries()) {
      if (alert.resolved && alert.resolvedAt && alert.resolvedAt.getTime() < oneHourAgo) {
        this.activeAlerts.delete(key);
        cleanedCount++;
      }
    }

    if (cleanedCount > 0) {
      enhancedLogger.info(`Cleaned up ${cleanedCount} resolved alerts`);
    }
  }

  // 獲取活躍警報
  public getActiveAlerts(): Alert[] {
    return Array.from(this.activeAlerts.values()).filter(alert => !alert.resolved);
  }

  // 獲取所有警報
  public getAllAlerts(): Alert[] {
    return Array.from(this.activeAlerts.values());
  }

  // 獲取警報統計
  public getAlertStats(): {
    total: number;
    active: number;
    resolved: number;
    byLevel: Record<AlertLevel, number>;
    byType: Record<AlertType, number>;
  } {
    const alerts = this.getAllAlerts();
    const active = alerts.filter(a => !a.resolved);
    const resolved = alerts.filter(a => a.resolved);

    const byLevel = {
      [AlertLevel.INFO]: 0,
      [AlertLevel.WARNING]: 0,
      [AlertLevel.CRITICAL]: 0,
      [AlertLevel.EMERGENCY]: 0
    };

    const byType = {
      [AlertType.PERFORMANCE]: 0,
      [AlertType.SYSTEM]: 0,
      [AlertType.SECURITY]: 0,
      [AlertType.DATABASE]: 0,
      [AlertType.API]: 0
    };

    alerts.forEach(alert => {
      byLevel[alert.level]++;
      byType[alert.type]++;
    });

    return {
      total: alerts.length,
      active: active.length,
      resolved: resolved.length,
      byLevel,
      byType
    };
  }

  // 手動觸發警報
  public triggerManualAlert(
    type: AlertType,
    level: AlertLevel,
    title: string,
    message: string,
    metadata?: Record<string, any>
  ): Alert {
    const alert: Alert = {
      id: this.generateAlertId(),
      type,
      level,
      title,
      message,
      metadata: {
        ...metadata,
        manual: true,
        triggerTime: new Date().toISOString()
      },
      timestamp: new Date(),
      resolved: false,
      count: 1
    };

    this.activeAlerts.set(`manual-${alert.id}`, alert);
    this.logAlert(alert);

    return alert;
  }

  // 生成警報ID
  private generateAlertId(): string {
    return `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  // 清理敏感的指標數據
  private sanitizeMetrics(metrics: any): any {
    const sanitized = { ...metrics };
    
    // 移除敏感或過大的數據
    if (sanitized.endpointMetrics) {
      delete sanitized.endpointMetrics;
    }
    
    if (sanitized.recentMetrics && Array.isArray(sanitized.recentMetrics)) {
      sanitized.recentMetrics = sanitized.recentMetrics.slice(0, 5); // 只保留前5個
    }

    if (sanitized.slowQueries && Array.isArray(sanitized.slowQueries)) {
      sanitized.slowQueries = sanitized.slowQueries.slice(0, 3); // 只保留前3個
    }

    return sanitized;
  }

  // 添加自定義警報規則
  public addAlertRule(rule: AlertRule): void {
    this.alertRules.push(rule);
    enhancedLogger.info('Custom alert rule added', { ruleId: rule.id, name: rule.name });
  }

  // 啟用/禁用警報規則
  public toggleAlertRule(ruleId: string, enabled: boolean): boolean {
    const rule = this.alertRules.find(r => r.id === ruleId);
    if (rule) {
      rule.enabled = enabled;
      enhancedLogger.info(`Alert rule ${enabled ? 'enabled' : 'disabled'}`, { ruleId });
      return true;
    }
    return false;
  }

  // 獲取警報規則
  public getAlertRules(): AlertRule[] {
    return [...this.alertRules];
  }
}

// 導出單例實例
export const alertService = AlertService.getInstance();
