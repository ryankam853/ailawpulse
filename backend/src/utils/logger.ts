import winston from 'winston';
import * as fs from 'fs';
import * as path from 'path';

// 確保日誌目錄存在
const logDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

// 自定義格式化器
const customFormat = winston.format.combine(
  winston.format.timestamp({
    format: 'YYYY-MM-DD HH:mm:ss'
  }),
  winston.format.errors({ stack: true }),
  winston.format.json(),
  winston.format.prettyPrint()
);

// Console格式化器
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({
    format: 'HH:mm:ss'
  }),
  winston.format.printf(({ level, message, timestamp, ...metadata }) => {
    let msg = `${timestamp} [${level}] ${message}`;
    if (Object.keys(metadata).length > 0) {
      msg += `\n${JSON.stringify(metadata, null, 2)}`;
    }
    return msg;
  })
);

// 創建logger實例
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: customFormat,
  defaultMeta: { service: 'lawfirm-backend' },
  transports: [
    // 錯誤日誌檔案
    new winston.transports.File({
      filename: path.join(logDir, 'error.log'),
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
      )
    }),
    
    // 綜合日誌檔案
    new winston.transports.File({
      filename: path.join(logDir, 'combined.log'),
      maxsize: 5242880, // 5MB
      maxFiles: 10,
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
      )
    }),
    
    // 性能監控專用日誌
    new winston.transports.File({
      filename: path.join(logDir, 'performance.log'),
      level: 'info',
      maxsize: 10485760, // 10MB
      maxFiles: 3,
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json(),
        winston.format.label({ label: 'PERFORMANCE' })
      )
    }),
    
    // 慢查詢專用日誌
    new winston.transports.File({
      filename: path.join(logDir, 'slow-queries.log'),
      level: 'warn',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json(),
        winston.format.label({ label: 'SLOW_QUERY' })
      )
    }),

    // 安全事件日誌
    new winston.transports.File({
      filename: path.join(logDir, 'security.log'),
      level: 'warn',
      maxsize: 5242880, // 5MB
      maxFiles: 10,
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json(),
        winston.format.label({ label: 'SECURITY' })
      )
    })
  ]
});

// 開發環境添加console輸出
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: consoleFormat,
    level: 'debug'
  }));
}

// 性能專用logger
export const performanceLogger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.label({ label: 'PERFORMANCE' }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({
      filename: path.join(logDir, 'performance.log'),
      maxsize: 10485760, // 10MB
      maxFiles: 5
    })
  ]
});

// 慢查詢專用logger  
export const slowQueryLogger = winston.createLogger({
  level: 'warn',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.label({ label: 'SLOW_QUERY' }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({
      filename: path.join(logDir, 'slow-queries.log'),
      maxsize: 5242880, // 5MB
      maxFiles: 5
    })
  ]
});

// 安全事件專用logger
export const securityLogger = winston.createLogger({
  level: 'warn',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.label({ label: 'SECURITY' }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({
      filename: path.join(logDir, 'security.log'),
      maxsize: 5242880, // 5MB
      maxFiles: 10
    })
  ]
});

// 系統監控logger
export const systemLogger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.label({ label: 'SYSTEM' }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({
      filename: path.join(logDir, 'system.log'),
      maxsize: 5242880, // 5MB
      maxFiles: 5
    })
  ]
});

// 增強的日誌方法
export const enhancedLogger = {
  // 基本日誌方法
  info: (message: string, metadata?: any) => logger.info(message, metadata),
  warn: (message: string, metadata?: any) => logger.warn(message, metadata),
  error: (message: string, error?: Error | any, metadata?: any) => {
    if (error instanceof Error) {
      logger.error(message, { error: error.message, stack: error.stack, ...metadata });
    } else {
      logger.error(message, { error, ...metadata });
    }
  },
  debug: (message: string, metadata?: any) => logger.debug(message, metadata),

  // 專門的性能日誌方法
  performance: (message: string, metrics: {
    duration?: number;
    endpoint?: string;
    method?: string;
    statusCode?: number;
    userId?: string;
    [key: string]: any;
  }) => {
    performanceLogger.info(message, {
      type: 'performance',
      ...metrics,
      timestamp: new Date().toISOString()
    });
  },

  // 慢查詢日誌
  slowQuery: (query: string, duration: number, metadata?: any) => {
    slowQueryLogger.warn('Slow query detected', {
      type: 'slow_query',
      query: query.substring(0, 500), // 限制查詢長度
      duration,
      threshold: 1000,
      ...metadata,
      timestamp: new Date().toISOString()
    });
  },

  // 安全事件日誌  
  security: (event: string, metadata?: any) => {
    securityLogger.warn(event, {
      type: 'security_event',
      ...metadata,
      timestamp: new Date().toISOString(),
      severity: metadata?.severity || 'medium'
    });
  },

  // 系統監控日誌
  system: (message: string, metrics?: any) => {
    systemLogger.info(message, {
      type: 'system_metrics',
      ...metrics,
      timestamp: new Date().toISOString()
    });
  },

  // API請求日誌
  apiRequest: (req: any, res: any, duration: number) => {
    const logData = {
      type: 'api_request',
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      duration,
      ip: req.ip || req.connection?.remoteAddress,
      userAgent: req.get('User-Agent'),
      userId: req.user?.id,
      timestamp: new Date().toISOString()
    };

    if (duration > 2000 || res.statusCode >= 400) {
      logger.warn('API request issue', logData);
    } else {
      logger.info('API request', logData);
    }
  }
};

export { logger };
export default enhancedLogger;