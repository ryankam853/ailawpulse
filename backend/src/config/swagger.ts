import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: '律師事務所管理系統 API 文檔',
      version: '1.0.0',
      description: '律師事務所管理系統的 API 文檔，包含用戶管理、案件管理、任務管理等模組',
      contact: {
        name: '開發團隊',
        email: 'dev@example.com'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: '開發環境'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      }
    },
    security: [{
      bearerAuth: []
    }]
  },
  apis: ['./src/routes/*.ts', './src/controllers/*.ts'], // API 路由和控制器文件的路徑
};

export const swaggerSpec = swaggerJsdoc(options); 