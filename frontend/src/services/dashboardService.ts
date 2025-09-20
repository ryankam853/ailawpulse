import { axiosInstance } from '../api';

export interface DashboardStats {
  totalCases: number;
  activeCases: number;
  totalClients: number;
  totalInvoices: number;
  pendingInvoices: number;
  totalAppointments: number;
  upcomingAppointments: number;
  totalTasks: number;
  pendingTasks: number;
  totalExpenses: number;
  monthlyExpenses: number;
  trends: {
    activeCasesTrend: number;
    tasksTrend: number;
    appointmentsTrend: number;
    documentsTrend: number;
  };
}

export interface DashboardActivity {
  id: string;
  type: 'CASE' | 'CLIENT' | 'INVOICE' | 'APPOINTMENT' | 'TASK' | 'EXPENSE';
  action: 'CREATED' | 'UPDATED' | 'DELETED';
  description: string;
  timestamp: string;
}

export interface DashboardDeadline {
  id: string;
  type: 'CASE' | 'TASK' | 'INVOICE' | 'APPOINTMENT';
  title: string;
  deadline: string;
  status: string;
}

export interface CaseDistribution {
  byStatus: {
    OPEN: number;
    IN_PROGRESS: number;
    CLOSED: number;
  };
  byType: {
    CIVIL: number;
    CRIMINAL: number;
    CORPORATE: number;
    OTHER: number;
  };
}

export interface FinancialSummary {
  totalRevenue: number;
  totalExpenses: number;
  netIncome: number;
  pendingInvoices: number;
  overdueInvoices: number;
}

export interface TimeManagementStats {
  todaySchedules: number;
  weekMeetings: number;
  overdueTasks: number;
  completionRate: number;
}

export interface HistoricalRevenue {
  month: string;
  revenue: number;
}

export interface ClientSatisfaction {
  satisfaction: number;
  breakdown: {
    caseCompletionRate: number;
    taskCompletionRate: number;
    serviceFrequency: number;
  };
}

export interface SystemStatus {
  database: string;
  fileStorage: string;
  backup: string;
  performance: string;
  responseTime: number;
}

export interface DashboardData {
  stats: DashboardStats;
  activities: DashboardActivity[];
  deadlines: DashboardDeadline[];
  caseDistribution: CaseDistribution;
  financialSummary: FinancialSummary;
  timeManagementStats: TimeManagementStats;
  historicalRevenue: HistoricalRevenue[];
  clientSatisfaction: ClientSatisfaction;
  systemStatus: SystemStatus;
}

// 客戶增長統計相關類型
export interface ClientGrowthData {
  month: string;
  count: number;
}

export interface ClientSourceData {
  source: string;
  sourceLabel?: string; // 客戶來源的中文標籤
  count: number;
}

export interface ClientGrowthStats {
  monthlyData: ClientGrowthData[];
  sourceData: ClientSourceData[];
  totalStats: {
    totalClients: number;
    totalNewClients: number;
    growthRate: number;
  };
  recentClients: {
    id: string;
    name: string;
    source: string;
    sourceLabel?: string; // 客戶來源的中文標籤
    createdAt: string;
    memberNumber: number;
    phone: string;
    email?: string;
  }[];
}

// 獲取儀表板統計數據
export const getDashboardStats = async (): Promise<DashboardStats> => {
  try {
    const response = await axiosInstance.get('/dashboard/stats');
    return response.data;
  } catch (error) {
    console.error('獲取儀表板統計失敗:', error);
    throw error;
  }
};

// 獲取最近活動
export const getRecentActivities = async (limit = 10): Promise<DashboardActivity[]> => {
  try {
    const response = await axiosInstance.get('/dashboard/recent-activities', {
      params: { limit }
    });
    return response.data;
  } catch (error) {
    console.error('獲取最近活動失敗:', error);
    throw error;
  }
};

// 獲取即將到來的截止日期
export const getUpcomingDeadlines = async (days = 7): Promise<DashboardDeadline[]> => {
  try {
    const response = await axiosInstance.get('/dashboard/upcoming-deadlines', {
      params: { days }
    });
    return response.data;
  } catch (error) {
    console.error('獲取截止日期失敗:', error);
    throw error;
  }
};

// 獲取案件分布統計
export const getCaseDistribution = async (): Promise<CaseDistribution> => {
  try {
    const response = await axiosInstance.get('/dashboard/case-distribution');
    return response.data;
  } catch (error) {
    console.error('獲取案件分布失敗:', error);
    throw error;
  }
};

// 獲取財務摘要
export const getFinancialSummary = async (period: 'WEEK' | 'MONTH' | 'QUARTER' | 'YEAR' = 'MONTH'): Promise<FinancialSummary> => {
  try {
    const response = await axiosInstance.get('/dashboard/financial-summary', {
      params: { period }
    });
    return response.data;
  } catch (error) {
    console.error('獲取財務摘要失敗:', error);
    throw error;
  }
};

// 獲取時間管理統計
export const getTimeManagementStats = async (): Promise<TimeManagementStats> => {
  try {
    const response = await axiosInstance.get('/dashboard/time-management-stats');
    return response.data;
  } catch (error) {
    console.error('獲取時間管理統計失敗:', error);
    throw error;
  }
};

// 獲取歷史收入數據
export const getHistoricalRevenue = async (months = 6): Promise<HistoricalRevenue[]> => {
  try {
    const response = await axiosInstance.get('/dashboard/historical-revenue', {
      params: { months }
    });
    return response.data;
  } catch (error) {
    console.error('獲取歷史收入失敗:', error);
    throw error;
  }
};

// 獲取客戶滿意度
export const getClientSatisfaction = async (): Promise<ClientSatisfaction> => {
  try {
    const response = await axiosInstance.get('/dashboard/client-satisfaction');
    return response.data;
  } catch (error) {
    console.error('獲取客戶滿意度失敗:', error);
    throw error;
  }
};

// 獲取系統狀態
export const getSystemStatus = async (): Promise<SystemStatus> => {
  try {
    const response = await axiosInstance.get('/dashboard/system-status');
    return response.data;
  } catch (error) {
    console.error('獲取系統狀態失敗:', error);
    throw error;
  }
};

// 獲取完整的儀表板數據
export const getDashboardData = async (): Promise<DashboardData> => {
  try {
    const [
      stats,
      activities,
      deadlines,
      caseDistribution,
      financialSummary,
      timeManagementStats,
      historicalRevenue,
      clientSatisfaction,
      systemStatus
    ] = await Promise.all([
      getDashboardStats(),
      getRecentActivities(5),
      getUpcomingDeadlines(7),
      getCaseDistribution(),
      getFinancialSummary('MONTH'),
      getTimeManagementStats(),
      getHistoricalRevenue(6),
      getClientSatisfaction(),
      getSystemStatus()
    ]);

    return {
      stats,
      activities,
      deadlines,
      caseDistribution,
      financialSummary,
      timeManagementStats,
      historicalRevenue,
      clientSatisfaction,
      systemStatus
    };
  } catch (error) {
    console.error('獲取儀表板數據失敗:', error);
    throw error;
  }
};

// 獲取客戶增長統計數據
export const getClientGrowthStats = async (period = '12', source?: string): Promise<ClientGrowthStats> => {
  try {
    const params = new URLSearchParams();
    params.append('period', period);
    if (source && source !== 'all') {
      params.append('source', source);
    }

    const response = await axiosInstance.get(`/dashboard/client-growth?${params.toString()}`);
    return response.data;
  } catch (error) {
    console.error('獲取客戶增長統計失敗:', error);
    throw new Error('獲取客戶增長統計失敗');
  }
}; 