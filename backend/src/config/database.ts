// 數據庫配置
export const databaseConfig = {
  // 連接池配置
  pool: {
    min: parseInt(process.env.DB_POOL_MIN || '2'),
    max: parseInt(process.env.DB_POOL_MAX || '10'),
    acquireTimeoutMillis: parseInt(process.env.DB_ACQUIRE_TIMEOUT || '30000'),
    createTimeoutMillis: parseInt(process.env.DB_CREATE_TIMEOUT || '30000'),
    destroyTimeoutMillis: parseInt(process.env.DB_DESTROY_TIMEOUT || '5000'),
    idleTimeoutMillis: parseInt(process.env.DB_IDLE_TIMEOUT || '30000'),
    reapIntervalMillis: parseInt(process.env.DB_REAP_INTERVAL || '1000'),
    createRetryIntervalMillis: parseInt(process.env.DB_CREATE_RETRY_INTERVAL || '200'),
  },

  // 查詢配置
  query: {
    timeout: parseInt(process.env.DB_QUERY_TIMEOUT || '30000'),
    maxRetries: parseInt(process.env.DB_MAX_RETRIES || '3'),
  },

  // 日誌配置
  logging: {
    enabled: process.env.DB_LOGGING === 'true',
    level: process.env.DB_LOG_LEVEL || 'warn',
    slowQueryThreshold: parseInt(process.env.DB_SLOW_QUERY_THRESHOLD || '1000'),
  },

  // 遷移配置
  migration: {
    directory: process.env.DB_MIGRATION_DIR || './prisma/migrations',
    lockTimeout: parseInt(process.env.DB_MIGRATION_LOCK_TIMEOUT || '30000'),
  },
};

// 數據庫連接字符串驗證
export const validateDatabaseUrl = (url: string): boolean => {
  try {
    const urlObj = new URL(url);
    return urlObj.protocol === 'postgresql:' || urlObj.protocol === 'postgres:';
  } catch {
    return false;
  }
};

// 數據庫健康檢查配置
export const healthCheckConfig = {
  timeout: parseInt(process.env.DB_HEALTH_CHECK_TIMEOUT || '5000'),
  interval: parseInt(process.env.DB_HEALTH_CHECK_INTERVAL || '30000'),
  retries: parseInt(process.env.DB_HEALTH_CHECK_RETRIES || '3'),
};
