// 配置索引文件
// 導出所有配置，方便其他模組使用

export * from './app';
export * from './database';
export * from './swagger';

// 統一配置對象
import { appConfig } from './app';
import { databaseConfig } from './database';

export const config = {
  app: appConfig,
  database: databaseConfig,
};

// 配置驗證
export const validateAllConfigs = (): boolean => {
  const appValid = appConfig.features.auditLogging;
  const dbValid = databaseConfig.pool.max > 0;
  
  return appValid && dbValid;
};

// 環境變量檢查
export const checkRequiredEnvVars = (): string[] => {
  const required = [
    'DATABASE_URL',
    'JWT_SECRET',
    'NODE_ENV',
  ];
  
  const missing: string[] = [];
  
  required.forEach(varName => {
    if (!process.env[varName]) {
      missing.push(varName);
    }
  });
  
  return missing;
};

// 配置摘要
export const getConfigSummary = () => {
  return {
    environment: appConfig.environment,
    version: appConfig.version,
    port: appConfig.server.port,
    database: {
      poolSize: databaseConfig.pool.max,
      logging: databaseConfig.logging.enabled,
    },
    features: {
      userRegistration: appConfig.features.userRegistration,
      auditLogging: appConfig.features.auditLogging,
      realTimeNotifications: appConfig.features.realTimeNotifications,
    },
  };
};
