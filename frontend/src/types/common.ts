// 通用基礎類型
export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

// API 響應類型
export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// 分頁類型
export interface PaginationParams {
  page: number;
  limit: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// 用戶相關類型
export interface User extends BaseEntity {
  username: string;
  name: string;
  email: string | null;
  role: UserRole;
  isLawyer: boolean;
  lawyerId: string | null;
  memberNumber?: string;
}

export enum UserRole {
  ADMIN = 'ADMIN',
  LAWYER = 'LAWYER',
  STAFF = 'STAFF'
}

// 客戶相關類型
export interface Client extends BaseEntity {
  name: string;
  idNumber: string;
  phone: string;
  email: string | null;
  address: string | null;
  birthDate: string | null;
  gender: string | null;
  source: string | null;
  wechatQrCode: string | null;
  notes: string | null;
}

// 案件相關類型
export interface Case extends BaseEntity {
  caseNumber: string;
  title: string;
  description: string | null;
  status: string;
  type: string;
  priority: string;
  startDate: string;
  expectedEndDate: string | null;
  actualEndDate: string | null;
  clientId: string;
  lawyerId: string | null;
  coLawyers: string[];
  externalLawyers: string[];
  opposingClient: string | null;
  isOpposingPartyExistingClient: boolean;
  intermediaryId: string | null;
  notes: string | null;
}

// 財務相關類型
export interface FinancialRecord extends BaseEntity {
  caseId: string;
  type: string;
  amount: number;
  date: string;
  description: string | null;
  receivedDate: string | null;
  paymentMethod: string | null;
  notes: string | null;
  createdBy: string;
}

// 通用表單類型
export interface CreateUserForm {
  username: string;
  password: string;
  name: string;
  email?: string;
  role: UserRole;
  isLawyer: boolean;
}

export interface UpdateUserForm {
  name?: string;
  email?: string;
  role?: UserRole;
  isLawyer?: boolean;
}

export interface CreateClientForm {
  name: string;
  idNumber: string;
  phone: string;
  email?: string;
  address?: string;
  birthDate?: string;
  gender?: string;
  source?: string;
  notes?: string;
}

export interface UpdateClientForm {
  name?: string;
  phone?: string;
  email?: string;
  address?: string;
  birthDate?: string;
  gender?: string;
  source?: string;
  notes?: string;
}

// 文件上傳類型
export interface FileUpload {
  file: File;
  fileName: string;
  fileSize: number;
  fileType: string;
}

// 搜索和篩選類型
export interface SearchParams {
  query: string;
  filters?: Record<string, any>;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// 操作結果類型
export interface OperationResult<T = unknown> {
  success: boolean;
  data?: T;
  message: string;
  error?: string;
}

// 選擇器選項類型
export interface SelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

// 表格列配置類型
export interface TableColumn<T = any> {
  title: string;
  dataIndex: string;
  key: string;
  width?: number | string;
  fixed?: 'left' | 'right';
  render?: (text: any, record: T, index: number) => React.ReactNode;
  sorter?: boolean | ((a: T, b: T) => number);
  filters?: SelectOption[];
  onFilter?: (value: string | number | boolean, record: T) => boolean;
}

// 日期範圍類型
export interface DateRange {
  startDate: string | null;
  endDate: string | null;
}

// 統計數據類型
export interface StatisticsData {
  total: number;
  active: number;
  inactive: number;
  percentage: number;
}

// 通知類型
export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
}
