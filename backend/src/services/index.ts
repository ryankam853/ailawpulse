// 服務層索引文件
// 導出所有服務實例，方便其他模組使用

// 核心服務
export { userService } from './userService';
export { clientService } from './clientService';
export { caseService } from './caseService';
export { documentService } from './documentService';
export { financialRecordService } from './financialRecordService';

// 知識管理服務
export { knowledgeTagService } from './knowledgeService';

// 服務類型
export type { UserService } from './userService';
export type { ClientService } from './clientService';
export type { CaseService } from './caseService';
export type { DocumentService } from './documentService';
export type { FinancialRecordService } from './financialRecordService';

// 統一服務管理器
export class ServiceManager {
  private static instance: ServiceManager;
  
  private constructor() {}
  
  public static getInstance(): ServiceManager {
    if (!ServiceManager.instance) {
      ServiceManager.instance = new ServiceManager();
    }
    return ServiceManager.instance;
  }
  
  // 獲取所有服務的健康狀態
  public async getServicesHealth(): Promise<Record<string, boolean>> {
    try {
      // 這裡可以實現服務健康檢查邏輯
      return {
        userService: true,
        clientService: true,
        caseService: true,
        documentService: true,
        financialRecordService: true,
        knowledgeService: true
      };
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('服務健康檢查失敗:', { error: error instanceof Error ? error.message : error });
      return {
        userService: false,
        clientService: false,
        caseService: false,
        documentService: false,
        financialRecordService: false,
        knowledgeService: false
      };
    }
  }
  
  // 獲取服務統計信息
  public async getServicesStats(): Promise<Record<string, any>> {
    try {
      const stats = {
        userService: {
          name: '用戶服務',
          status: 'active',
          methods: 12
        },
        clientService: {
          name: '客戶服務',
          status: 'active',
          methods: 8
        },
        caseService: {
          name: '案件服務',
          status: 'active',
          methods: 10
        },
        documentService: {
          name: '文檔服務',
          status: 'active',
          methods: 9
        },
        financialRecordService: {
          name: '財務記錄服務',
          status: 'active',
          methods: 8
        },
        knowledgeService: {
          name: '知識管理服務',
          status: 'active',
          methods: 6
        }
      };
      
      return stats;
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('獲取服務統計失敗:', { error: error instanceof Error ? error.message : error });
      return {};
    }
  }
}

// 導出服務管理器實例
export const serviceManager = ServiceManager.getInstance();
