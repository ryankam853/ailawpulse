// 應用配置
export const appConfig = {
  // 基本配置
  name: process.env.APP_NAME || '律師事務所管理系統',
  version: process.env.APP_VERSION || '3.4.0',
  environment: process.env.NODE_ENV || 'development',
  
  // 服務器配置
  server: {
    port: parseInt(process.env.PORT || '3000'),
    host: process.env.HOST || 'localhost',
    cors: {
      origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3001'],
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    },
  },

  // 安全配置
  security: {
    jwt: {
      secret: process.env.JWT_SECRET || 'your-secret-key',
      expiresIn: process.env.JWT_EXPIRES_IN || '24h',
      refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    },
    bcrypt: {
      rounds: parseInt(process.env.BCRYPT_ROUNDS || '12'),
    },
    rateLimit: {
      windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes
      max: parseInt(process.env.RATE_LIMIT_MAX || '100'), // limit each IP to 100 requests per windowMs
    },
  },

  // 文件上傳配置
  upload: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760'), // 10MB
    allowedFileTypes: process.env.ALLOWED_FILE_TYPES?.split(',') || [
      'image/jpeg',
      'image/png',
      'image/gif',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
    ],
    uploadDir: process.env.UPLOAD_DIR || './uploads',
    tempDir: process.env.TEMP_DIR || './temp',
  },

  // 日誌配置
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    format: process.env.LOG_FORMAT || 'json',
    file: {
      enabled: process.env.LOG_FILE_ENABLED === 'true',
      filename: process.env.LOG_FILENAME || './logs/app.log',
      maxSize: process.env.LOG_MAX_SIZE || '20m',
      maxFiles: process.env.LOG_MAX_FILES || '14d',
    },
    console: {
      enabled: process.env.LOG_CONSOLE_ENABLED !== 'false',
      colorize: process.env.LOG_COLORIZE === 'true',
    },
  },

  // 緩存配置
  cache: {
    enabled: process.env.CACHE_ENABLED === 'true',
    ttl: parseInt(process.env.CACHE_TTL || '3600'), // 1 hour
    maxKeys: parseInt(process.env.CACHE_MAX_KEYS || '1000'),
  },

  // 郵件配置
  email: {
    enabled: process.env.EMAIL_ENABLED === 'true',
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT || '587'),
    secure: process.env.EMAIL_SECURE === 'true',
    auth: {
      user: process.env.EMAIL_USER || '',
      pass: process.env.EMAIL_PASS || '',
    },
    from: process.env.EMAIL_FROM || 'noreply@lawfirm.com',
  },

  // 短信配置
  sms: {
    enabled: process.env.SMS_ENABLED === 'true',
    provider: process.env.SMS_PROVIDER || 'twilio',
    apiKey: process.env.SMS_API_KEY || '',
    apiSecret: process.env.SMS_API_SECRET || '',
    from: process.env.SMS_FROM || '',
  },

  // 外部服務配置
  external: {
    // 地圖服務
    maps: {
      apiKey: process.env.MAPS_API_KEY || '',
      provider: process.env.MAPS_PROVIDER || 'google',
    },
    // 支付服務
    payment: {
      stripe: {
        secretKey: process.env.STRIPE_SECRET_KEY || '',
        publishableKey: process.env.STRIPE_PUBLISHABLE_KEY || '',
      },
    },
  },

  // 功能開關
  features: {
    userRegistration: process.env.FEATURE_USER_REGISTRATION !== 'false',
    emailVerification: process.env.FEATURE_EMAIL_VERIFICATION === 'true',
    twoFactorAuth: process.env.FEATURE_2FA === 'true',
    auditLogging: process.env.FEATURE_AUDIT_LOGGING !== 'false',
    realTimeNotifications: process.env.FEATURE_REALTIME_NOTIFICATIONS === 'true',
    fileCompression: process.env.FEATURE_FILE_COMPRESSION === 'true',
    dataExport: process.env.FEATURE_DATA_EXPORT !== 'false',
    dataImport: process.env.FEATURE_DATA_IMPORT !== 'false',
  },
};

// 環境檢查
export const validateEnvironment = (): string[] => {
  const errors: string[] = [];
  
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'your-secret-key') {
    errors.push('JWT_SECRET 環境變量未設置或使用默認值');
  }
  
  if (!process.env.DATABASE_URL) {
    errors.push('DATABASE_URL 環境變量未設置');
  }
  
  if (appConfig.security.jwt.secret === 'your-secret-key') {
    errors.push('JWT_SECRET 環境變量未設置，使用默認值存在安全風險');
  }
  
  return errors;
};

// 配置驗證
export const validateConfig = (): boolean => {
  const errors = validateEnvironment();
  
  if (errors.length > 0) {
    console.error('配置驗證失敗:');
    errors.forEach(error => console.error(`- ${error}`));
    return false;
  }
  
  return true;
};

// 獲取配置值
export const getConfig = <T>(key: string, defaultValue?: T): T => {
  const keys = key.split('.');
  let value: any = appConfig;
  
  for (const k of keys) {
    if (value && typeof value === 'object' && k in value) {
      value = value[k];
    } else {
      return defaultValue as T;
    }
  }
  
  return value;
};
