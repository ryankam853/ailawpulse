import dotenv from 'dotenv';
import { prisma } from './utils/prisma';

// 加載環境變量
dotenv.config();

// 檢查必要的環境變量
const requiredEnvVars = [
  'NODE_ENV',
  'PORT',
  'DATABASE_URL',
  'JWT_SECRET',
  'JWT_EXPIRES_IN'
];

const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  console.error('❌ 缺少必要的環境變量：', missingEnvVars);
  process.exit(1);
}

// 檢查數據庫連接
async function checkDatabaseConnection() {
  try {
    await prisma.$connect();
    console.log('✅ 數據庫連接成功！');
  } catch (error) {
    console.error('❌ 數據庫連接失敗：', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// 檢查 JWT 配置
function checkJWTConfig() {
  const jwtSecret = process.env.JWT_SECRET;
  if (jwtSecret === 'your-super-secret-key-change-this-in-production') {
    console.warn('⚠️ 警告：JWT_SECRET 使用的是默認值，建議在生產環境中更改');
  }
  console.log('✅ JWT 配置檢查完成');
}

// 檢查端口配置
function checkPortConfig() {
  const port = parseInt(process.env.PORT || '3000');
  if (isNaN(port) || port < 1 || port > 65535) {
    console.error('❌ PORT 配置無效：', process.env.PORT);
    process.exit(1);
  }
  console.log('✅ 端口配置正確：', port);
}

// 執行所有檢查
async function runChecks() {
  console.log('開始檢查環境變量配置...\n');

  // 檢查基本環境變量
  console.log('基本環境變量：');
  console.log('NODE_ENV:', process.env.NODE_ENV);
  console.log('PORT:', process.env.PORT);
  console.log('JWT_EXPIRES_IN:', process.env.JWT_EXPIRES_IN);
  console.log('LOG_LEVEL:', process.env.LOG_LEVEL || 'debug');
  console.log('UPLOAD_DIR:', process.env.UPLOAD_DIR || 'uploads');
  console.log('MAX_FILE_SIZE:', process.env.MAX_FILE_SIZE || '5242880');
  console.log();

  // 檢查數據庫連接
  console.log('檢查數據庫連接...');
  await checkDatabaseConnection();
  console.log();

  // 檢查 JWT 配置
  console.log('檢查 JWT 配置...');
  checkJWTConfig();
  console.log();

  // 檢查端口配置
  console.log('檢查端口配置...');
  checkPortConfig();
  console.log();

  console.log('✅ 所有檢查完成！環境變量配置正確。');
}

// 運行檢查
runChecks().catch(error => {
  console.error('❌ 檢查過程中發生錯誤：', error);
  process.exit(1);
}); 