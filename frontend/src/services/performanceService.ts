import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

// 律師業績統計
export interface LawyerPerformance {
  lawyerId: string;
  lawyerName: string;
  activeCases: number;
  completedCases: number;
  totalRevenue: number;
}

// 客戶來源統計
export interface ClientSource {
  source: string;
  sourceName: string;
  clientCount: number;
  conversionRate: number; // 百分比
  totalRevenue: number;
  averageValue: number;
}

// 中介人業績統計
export interface IntermediaryPerformance {
  intermediaryId: string;
  intermediaryName: string;
  clientsReferred: number;
  totalRevenue: number;
  commissionPaid: number;
  conversionRate: number; // 百分比
  activeStatus: boolean;
  lastActivityDate: string;
}

// 業績統計匯總
export interface PerformanceStats {
  lawyers: LawyerPerformance[];
  clientSources: ClientSource[];
  intermediaries: IntermediaryPerformance[];
  periodStart: string;
  periodEnd: string;
}

// 獲取律師業績統計
export const getLawyerPerformance = async (period: 'MONTH' | 'QUARTER' | 'YEAR' = 'MONTH'): Promise<LawyerPerformance[]> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/performance/lawyers`, {
      params: { period },
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`
      }
    });
    return response.data;
  } catch (error) {
    console.error('獲取律師業績失敗:', error);
    // 返回模擬數據作為後備
    return getMockLawyerPerformance();
  }
};

// 獲取客戶來源統計
export const getClientSources = async (period: 'MONTH' | 'QUARTER' | 'YEAR' = 'MONTH'): Promise<ClientSource[]> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/performance/client-sources`, {
      params: { period },
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`
      }
    });
    return response.data;
  } catch (error) {
    console.error('獲取客戶來源統計失敗:', error);
    // 返回模擬數據作為後備
    return getMockClientSources();
  }
};

// 獲取中介人業績統計
export const getIntermediaryPerformance = async (period: 'MONTH' | 'QUARTER' | 'YEAR' = 'MONTH'): Promise<IntermediaryPerformance[]> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/performance/intermediaries`, {
      params: { period },
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`
      }
    });
    return response.data;
  } catch (error) {
    console.error('獲取中介人業績失敗:', error);
    // 返回模擬數據作為後備
    return getMockIntermediaryPerformance();
  }
};

// 獲取完整業績統計
export const getPerformanceStats = async (period: 'MONTH' | 'QUARTER' | 'YEAR' = 'MONTH'): Promise<PerformanceStats> => {
  try {
    const [lawyers, clientSources, intermediaries] = await Promise.all([
      getLawyerPerformance(period),
      getClientSources(period),
      getIntermediaryPerformance(period)
    ]);

    const now = new Date();
    const periodStart = period === 'MONTH' ? 
      new Date(now.getFullYear(), now.getMonth(), 1).toISOString() :
      period === 'QUARTER' ?
      new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1).toISOString() :
      new Date(now.getFullYear(), 0, 1).toISOString();

    return {
      lawyers,
      clientSources,
      intermediaries,
      periodStart,
      periodEnd: now.toISOString()
    };
  } catch (error) {
    console.error('獲取業績統計失敗:', error);
    throw error;
  }
};

// 模擬數據作為後備
const getMockLawyerPerformance = (): LawyerPerformance[] => [
  {
    lawyerId: '1',
    lawyerName: '陳大律師',
    activeCases: 12,
    completedCases: 8,
    totalRevenue: 450000
  },
  {
    lawyerId: '2',
    lawyerName: '李律師',
    activeCases: 10,
    completedCases: 15,
    totalRevenue: 620000
  },
  {
    lawyerId: '3',
    lawyerName: '王律師',
    activeCases: 8,
    completedCases: 12,
    totalRevenue: 380000
  },
  {
    lawyerId: '4',
    lawyerName: '張律師',
    activeCases: 6,
    completedCases: 9,
    totalRevenue: 290000
  }
];

const getMockClientSources = (): ClientSource[] => [
  {
    source: 'REFERRAL',
    sourceName: '轉介',
    clientCount: 25,
    conversionRate: 85,
    totalRevenue: 580000,
    averageValue: 23200
  },
  {
    source: 'WEBSITE',
    sourceName: '網站',
    clientCount: 18,
    conversionRate: 65,
    totalRevenue: 420000,
    averageValue: 23333
  },
  {
    source: 'ADVERTISEMENT',
    sourceName: '廣告',
    clientCount: 12,
    conversionRate: 45,
    totalRevenue: 280000,
    averageValue: 23333
  },
  {
    source: 'WALK_IN',
    sourceName: '直接來訪',
    clientCount: 8,
    conversionRate: 35,
    totalRevenue: 150000,
    averageValue: 18750
  }
];

const getMockIntermediaryPerformance = (): IntermediaryPerformance[] => [
  {
    intermediaryId: '1',
    intermediaryName: '優質中介有限公司',
    clientsReferred: 8,
    totalRevenue: 320000,
    commissionPaid: 32000,
    conversionRate: 80,
    activeStatus: true,
    lastActivityDate: '2024-01-15T10:30:00Z'
  },
  {
    intermediaryId: '2',
    intermediaryName: '專業法律顧問',
    clientsReferred: 5,
    totalRevenue: 200000,
    commissionPaid: 20000,
    conversionRate: 70,
    activeStatus: true,
    lastActivityDate: '2024-01-12T14:20:00Z'
  },
  {
    intermediaryId: '3',
    intermediaryName: '商務諮詢中心',
    clientsReferred: 3,
    totalRevenue: 120000,
    commissionPaid: 12000,
    conversionRate: 60,
    activeStatus: false,
    lastActivityDate: '2023-12-28T09:15:00Z'
  }
];