// 客戶服務實現
// 移除PrismaClient導入，使用統一的prisma實例
import { 
  IClientService, 
  CreateClientInput, 
  UpdateClientInput, 
  ClientQueryParams, 
  ClientStats,
  ClientGrowthData
} from '../types/services';
import { 
  ClientModel, 
  PaginatedResponse 
} from '../types';
import { prisma } from '../utils/prisma';

// 使用單例實例，避免創建多個連接

export class ClientService implements IClientService {
  
  /**
   * 創建新客戶
   */
  async createClient(data: CreateClientInput): Promise<ClientModel> {
    try {
      // 檢查身份證號是否已存在
      const existingClient = await prisma.client.findUnique({
        where: { idNumber: data.idNumber }
      });

      if (existingClient) {
        throw new Error('身份證號已存在');
      }

      // 檢查會員編號是否已存在（如果提供了的話）
      if (data.memberNumber !== undefined) {
        const existingMemberNumber = await prisma.client.findUnique({
          where: { memberNumber: data.memberNumber }
        });

        if (existingMemberNumber) {
          throw new Error('會員編號已存在');
        }
      }

      // 創建客戶 (memberNumber 會自動生成)
      const clientData: any = {
        name: data.name,
        gender: data.gender,
        address: data.address,
        email: data.email,
        phone: data.phone,
        bankAccount: data.bankAccount,
        wechatId: data.wechatId,
        wechatQrCode: data.wechatQrCode,
        idNumber: data.idNumber,
        birthDate: data.birthDate ? new Date(data.birthDate + 'T00:00:00.000Z') : null,
        source: data.source
      };

      // 只有在明確提供 memberNumber 時才設置它（通常不需要）
      if (data.memberNumber !== undefined) {
        clientData.memberNumber = data.memberNumber;
      }

      const client = await prisma.client.create({
        data: clientData
      });

      return client as ClientModel;
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('創建客戶失敗:', { 
        error: error instanceof Error ? error.message : error,
        stack: error instanceof Error ? error.stack : undefined
      });
      throw new Error(`創建客戶失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 根據 ID 獲取客戶
   */
  async getClientById(id: string): Promise<ClientModel | null> {
    try {
      const client = await prisma.client.findUnique({
        where: { id }
      });

      return client as ClientModel | null;
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('獲取客戶失敗:', error);
      throw new Error(`獲取客戶失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 更新客戶信息
   */
  async updateClient(id: string, data: UpdateClientInput): Promise<ClientModel> {
    try {
      // 檢查客戶是否存在
      const existingClient = await prisma.client.findUnique({
        where: { id }
      });

      if (!existingClient) {
        throw new Error('客戶不存在');
      }

      // 檢查身份證號是否已被其他客戶使用
      if (data.idNumber && data.idNumber !== existingClient.idNumber) {
        const idNumberExists = await prisma.client.findUnique({
          where: { idNumber: data.idNumber }
        });

        if (idNumberExists) {
          throw new Error('身份證號已被使用');
        }
      }

      // 檢查會員編號是否已被其他客戶使用
      if (data.memberNumber && data.memberNumber !== existingClient.memberNumber) {
        const memberNumberExists = await prisma.client.findUnique({
          where: { memberNumber: data.memberNumber }
        });

        if (memberNumberExists) {
          throw new Error('會員編號已被使用');
        }
      }

      // 動態構建更新數據
      const updateData: any = {};
      if (data.name !== undefined) updateData.name = data.name;
      if (data.gender !== undefined) updateData.gender = data.gender;
      if (data.address !== undefined) updateData.address = data.address;
      if (data.email !== undefined) updateData.email = data.email;
      if (data.phone !== undefined) updateData.phone = data.phone;
      if (data.bankAccount !== undefined) updateData.bankAccount = data.bankAccount;
      if (data.wechatId !== undefined) updateData.wechatId = data.wechatId;
      if (data.wechatQrCode !== undefined) updateData.wechatQrCode = data.wechatQrCode;
      if (data.idNumber !== undefined) updateData.idNumber = data.idNumber;
      if (data.birthDate !== undefined) updateData.birthDate = data.birthDate ? new Date(data.birthDate + 'T00:00:00.000Z') : null;
      if (data.source !== undefined) updateData.source = data.source;
      if (data.memberNumber !== undefined) updateData.memberNumber = data.memberNumber;

      // 更新客戶
      const updatedClient = await prisma.client.update({
        where: { id },
        data: updateData
      });

      return updatedClient as ClientModel;
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('更新客戶失敗:', error);
      throw new Error(`更新客戶失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 刪除客戶
   */
  async deleteClient(id: string): Promise<ClientModel> {
    try {
      // 檢查客戶是否存在
      const existingClient = await prisma.client.findUnique({
        where: { id }
      });

      if (!existingClient) {
        throw new Error('客戶不存在');
      }

      // 檢查客戶是否有關聯的案件
      const relatedCases = await prisma.case.findMany({
        where: { clientId: id }
      });

      if (relatedCases.length > 0) {
        throw new Error('無法刪除有關聯案件的客戶');
      }

      // 檢查客戶是否有關聯的財務記錄
      const relatedFinancialRecords = await prisma.financialRecord.findMany({
        where: { clientId: id }
      });

      if (relatedFinancialRecords.length > 0) {
        throw new Error('無法刪除有關聯財務記錄的客戶');
      }

      // 刪除客戶
      const deletedClient = await prisma.client.delete({
        where: { id }
      });

      return deletedClient as ClientModel;
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('刪除客戶失敗:', error);
      throw new Error(`刪除客戶失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 獲取所有客戶（分頁）
   */
  async getAllClients(params: ClientQueryParams): Promise<PaginatedResponse<ClientModel>> {
    try {
      const {
        page = 1,
        limit = 10,
        search = '',
        gender,
        source,
        hasActiveCases
      } = params;

      const skip = (page - 1) * limit;

      // 構建查詢條件
      const where: any = {};

      if (search) {
        where.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { phone: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
          { idNumber: { contains: search, mode: 'insensitive' } }
        ];
      }

      if (gender) {
        where.gender = gender;
      }

      if (source) {
        where.source = source;
      }

      if (typeof hasActiveCases === 'boolean') {
        if (hasActiveCases) {
          // 有活躍案件的客戶
          where.cases = {
            some: {
              status: 'ACTIVE'
            }
          };
        } else {
          // 沒有活躍案件的客戶
          where.cases = {
            none: {
              status: 'ACTIVE'
            }
          };
        }
      }

      // 獲取總數
      const total = await prisma.client.count({ where });

      // 獲取客戶列表
      const clients = await prisma.client.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          _count: {
            select: {
              cases: true,
              financialRecords: true
            }
          }
        }
      });

      return {
        data: clients as ClientModel[],
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('獲取客戶列表失敗:', error);
      throw new Error(`獲取客戶列表失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 搜索客戶
   */
  async searchClients(query: string): Promise<ClientModel[]> {
    try {
      const clients = await prisma.client.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { phone: { contains: query, mode: 'insensitive' } },
            { email: { contains: query, mode: 'insensitive' } },
            { idNumber: { contains: query, mode: 'insensitive' } }
          ]
        },
        select: {
          id: true,
          name: true,
          gender: true,
          phone: true,
          email: true,
          source: true,
          memberNumber: true,
          createdAt: true,
          updatedAt: true
        },
        take: 20,
        orderBy: { name: 'asc' }
      });

      return clients as ClientModel[];
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('搜索客戶失敗:', error);
      throw new Error(`搜索客戶失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 根據來源獲取客戶
   */
  async getClientsBySource(source: string): Promise<ClientModel[]> {
    try {
      const clients = await prisma.client.findMany({
        where: { source },
        select: {
          id: true,
          name: true,
          gender: true,
          phone: true,
          email: true,
          source: true,
          memberNumber: true,
          createdAt: true,
          updatedAt: true
        },
        orderBy: { name: 'asc' }
      });

      return clients as ClientModel[];
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('根據來源獲取客戶失敗:', error);
      throw new Error(`根據來源獲取客戶失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 獲取客戶統計信息
   */
  async getClientStats(): Promise<ClientStats> {
    try {
      const [
        total,
        male,
        female,
        activeCases,
        newThisMonth
      ] = await Promise.all([
        prisma.client.count(),
        prisma.client.count({ where: { gender: '男' } }),
        prisma.client.count({ where: { gender: '女' } }),
        prisma.case.count({ where: { status: 'ACTIVE' } }),
        prisma.client.count({
          where: {
            createdAt: {
              gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
            }
          }
        })
      ]);

      // 獲取按來源分組的統計
      const sourceStats = await prisma.client.groupBy({
        by: ['source'],
        _count: {
          source: true
        }
      });

      const bySource: Record<string, number> = {};
      sourceStats.forEach(stat => {
        bySource[stat.source] = stat._count.source;
      });

      return {
        total,
        male,
        female,
        bySource,
        activeCases,
        newThisMonth
      };
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('獲取客戶統計失敗:', error);
      throw new Error(`獲取客戶統計失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }

  /**
   * 獲取客戶增長數據
   */
  async getClientGrowthData(months: number): Promise<ClientGrowthData[]> {
    try {
      const growthData: ClientGrowthData[] = [];
      const currentDate = new Date();

      for (let i = months - 1; i >= 0; i--) {
        const monthDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
        const nextMonthDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - i + 1, 1);

        // 獲取該月新增客戶數量
        const count = await prisma.client.count({
          where: {
            createdAt: {
              gte: monthDate,
              lt: nextMonthDate
            }
          }
        });

        // 獲取該月按來源分組的客戶數量
        const sourceStats = await prisma.client.groupBy({
          by: ['source'],
          where: {
            createdAt: {
              gte: monthDate,
              lt: nextMonthDate
            }
          },
          _count: {
            source: true
          }
        });

        // 為每個來源創建一條記錄
        if (sourceStats.length > 0) {
          sourceStats.forEach(stat => {
            growthData.push({
              month: monthDate.toISOString().slice(0, 7), // YYYY-MM 格式
              count: stat._count.source,
              source: stat.source
            });
          });
        } else {
          // 如果該月沒有客戶，創建一條空記錄
          growthData.push({
            month: monthDate.toISOString().slice(0, 7),
            count: 0,
            source: '未知'
          });
        }
      }

      return growthData;
    } catch (error) {
      const { logger } = await import('../utils/logger');
      logger.error('獲取客戶增長數據失敗:', error);
      throw new Error(`獲取客戶增長數據失敗: ${error instanceof Error ? error.message : '未知錯誤'}`);
    }
  }
}

// 導出服務實例
export const clientService = new ClientService();
