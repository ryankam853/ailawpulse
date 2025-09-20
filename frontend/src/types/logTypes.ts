// 日誌相關枚舉類型
export enum LogAction {
  LOGIN = 'LOGIN',
  LOGOUT = 'LOGOUT',
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  UPLOAD = 'UPLOAD',
  DOWNLOAD = 'DOWNLOAD',
  APPROVE = 'APPROVE',
  REJECT = 'REJECT',
  PAYMENT = 'PAYMENT',
  EXPORT = 'EXPORT',
  IMPORT = 'IMPORT',
  RESET_PASSWORD = 'RESET_PASSWORD',
  CHANGE_ROLE = 'CHANGE_ROLE',
  SYSTEM_CONFIG = 'SYSTEM_CONFIG'
}

export enum LogModule {
  AUTH = 'AUTH',
  USER = 'USER',
  CLIENT = 'CLIENT',
  CASE = 'CASE',
  TASK = 'TASK',
  DOCUMENT = 'DOCUMENT',
  MEETING = 'MEETING',
  FINANCIAL = 'FINANCIAL',
  RESERVE = 'RESERVE',
  SCHEDULE = 'SCHEDULE',
  SYSTEM_CONFIG = 'SYSTEM_CONFIG',
  MONTHLY_FUND = 'MONTHLY_FUND',
  HOLIDAY = 'HOLIDAY',
  ANNOUNCEMENT = 'ANNOUNCEMENT',
  NOTIFICATION = 'NOTIFICATION',
  INTERMEDIARY = 'INTERMEDIARY'
}

export enum LogStatus {
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  PENDING = 'PENDING',
  CANCELLED = 'CANCELLED'
}

// 日誌相關接口類型
export interface UserActivityLog {
  id: string;
  userId: string;
  action: LogAction;
  module: LogModule;
  resourceId?: string;
  resourceType?: string;
  description: string;
  ipAddress?: string;
  userAgent?: string;
  status: LogStatus;
  metadata?: any;
  createdAt: string;
  user: {
    id: string;
    name: string;
    username: string;
  };
}

export interface ActivityLogListResponse {
  logs: UserActivityLog[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ActivityLogStats {
  total: number;
  actionStats: Array<{
    action: LogAction;
    _count: {
      action: number;
    };
  }>;
  moduleStats: Array<{
    module: LogModule;
    _count: {
      module: number;
    };
  }>;
  statusStats: Array<{
    status: LogStatus;
    _count: {
      status: number;
    };
  }>;
  userStats: Array<{
    userId: string;
    _count: {
      userId: number;
    };
  }>;
}

export interface ActivityLogFilters {
  userId?: string;
  action?: LogAction;
  module?: LogModule;
  status?: LogStatus;
  startDate?: string;
  endDate?: string;
  search?: string;
} 