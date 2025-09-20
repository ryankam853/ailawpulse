import { z } from 'zod';
import dotenv from 'dotenv';
import { logger } from '../utils/logger';

// 載入環境變數
dotenv.config();

// 定義環境變數驗證 schema
const envSchema = z.object({
  // 資料庫
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  
  // JWT 配置
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters long'),
  JWT_EXPIRES_IN: z.string().default('24h'),
  
  // 服務器配置
  PORT: z.string().default('3000').transform(Number).pipe(z.number().int().min(1).max(65535)),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  
  // 日誌配置
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  
  // 安全配置
  ALLOWED_ORIGINS: z.string().default('http://localhost:3001'),
  SESSION_SECRET: z.string().optional(),
  
  // 文件上傳配置
  MAX_FILE_SIZE: z.string().default('10').transform(Number).pipe(z.number().positive()),
  UPLOAD_PATH: z.string().default('./uploads'),
  
  // API 配置
  RATE_LIMIT_REQUESTS_PER_MINUTE: z.string().default('100').transform(Number).pipe(z.number().positive()),
  API_TIMEOUT: z.string().default('30000').transform(Number).pipe(z.number().positive()),
  
  // 可選配置
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.string().transform(Number).pipe(z.number().int().min(1).max(65535)).optional(),
  SMTP_USER: z.string().email().optional(),
  SMTP_PASS: z.string().optional(),
  
  REDIS_HOST: z.string().default('localhost'),
  REDIS_PORT: z.string().default('6379').transform(Number).pipe(z.number().int().min(1).max(65535)),
  REDIS_PASSWORD: z.string().optional(),
});

// 驗證環境變數
function validateEnv() {
  try {
    const validatedEnv = envSchema.parse(process.env);
    logger.info('✅ 環境變數驗證成功');
    return validatedEnv;
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorMessages = error.issues.map((err: any) => 
        `${err.path.join('.')}: ${err.message}`
      );
      
      logger.error('❌ 環境變數驗證失敗:');
      errorMessages.forEach((msg: string) => logger.error(`  - ${msg}`));
      
      logger.error('\n💡 請檢查以下事項:');
      logger.error('  1. 確保 .env 文件存在並包含所有必要的環境變數');
      logger.error('  2. 參考 .env.example 文件了解所需的配置');
      logger.error('  3. 確保所有環境變數的格式正確');
      
      process.exit(1);
    }
    
    throw error;
  }
}

// 導出已驗證的環境變數
export const env = validateEnv();

// 環境檢查輔助函數
export const isDevelopment = () => env.NODE_ENV === 'development';
export const isProduction = () => env.NODE_ENV === 'production';
export const isTest = () => env.NODE_ENV === 'test';

// 資料庫 URL 解析和驗證
export function validateDatabaseUrl(url: string): boolean {
  try {
    const dbUrl = new URL(url);
    return dbUrl.protocol === 'postgresql:' && !!dbUrl.hostname && !!dbUrl.pathname;
  } catch {
    return false;
  }
}

// JWT 密鑰強度檢查
export function validateJwtSecret(secret: string): {
  isValid: boolean;
  strength: 'weak' | 'medium' | 'strong';
  recommendations: string[];
} {
  const recommendations: string[] = [];
  let strength: 'weak' | 'medium' | 'strong' = 'weak';
  
  if (secret.length < 32) {
    recommendations.push('使用至少32個字符');
  }
  
  if (!/[A-Z]/.test(secret)) {
    recommendations.push('包含大寫字母');
  }
  
  if (!/[a-z]/.test(secret)) {
    recommendations.push('包含小寫字母');
  }
  
  if (!/[0-9]/.test(secret)) {
    recommendations.push('包含數字');
  }
  
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(secret)) {
    recommendations.push('包含特殊字符');
  }
  
  // 檢查是否使用了示例密鑰
  if (secret.includes('example') || secret.includes('change-this') || secret.includes('your-secret')) {
    recommendations.push('不要使用示例密鑰，請生成唯一的密鑰');
  }
  
  if (recommendations.length === 0) {
    strength = 'strong';
  } else if (recommendations.length <= 2) {
    strength = 'medium';
  }
  
  return {
    isValid: secret.length >= 32 && recommendations.length <= 2,
    strength,
    recommendations
  };
}

// 環境配置摘要日誌
export function logEnvironmentSummary() {
  logger.info('🔧 環境配置摘要:');
  logger.info(`  - 環境: ${env.NODE_ENV}`);
  logger.info(`  - 端口: ${env.PORT}`);
  logger.info(`  - 日誌級別: ${env.LOG_LEVEL}`);
  logger.info(`  - 允許來源: ${env.ALLOWED_ORIGINS}`);
  logger.info(`  - 最大文件大小: ${env.MAX_FILE_SIZE}MB`);
  logger.info(`  - 上傳路徑: ${env.UPLOAD_PATH}`);
  
  // 檢查資料庫 URL
  if (validateDatabaseUrl(env.DATABASE_URL)) {
    logger.info('  - 資料庫: ✅ 連接配置有效');
  } else {
    logger.warn('  - 資料庫: ⚠️  連接配置可能有問題');
  }
  
  // 檢查 JWT 密鑰
  const jwtValidation = validateJwtSecret(env.JWT_SECRET);
  logger.info(`  - JWT密鑰強度: ${jwtValidation.strength === 'strong' ? '✅' : jwtValidation.strength === 'medium' ? '⚠️' : '❌'} ${jwtValidation.strength}`);
  
  if (jwtValidation.recommendations.length > 0) {
    logger.warn('    建議改善: ' + jwtValidation.recommendations.join(', '));
  }
}

// 生產環境安全檢查
export function performSecurityCheck() {
  if (!isProduction()) return;
  
  const warnings: string[] = [];
  
  // 檢查JWT密鑰
  const jwtValidation = validateJwtSecret(env.JWT_SECRET);
  if (jwtValidation.strength !== 'strong') {
    warnings.push('JWT密鑰強度不足');
  }
  
  // 檢查是否使用預設值
  if (env.DATABASE_URL.includes('your_password')) {
    warnings.push('使用了預設的資料庫密碼');
  }
  
  if (warnings.length > 0) {
    logger.error('🚨 生產環境安全警告:');
    warnings.forEach(warning => logger.error(`  - ${warning}`));
    logger.error('請在部署前修復這些安全問題！');
  } else {
    logger.info('✅ 生產環境安全檢查通過');
  }
}
