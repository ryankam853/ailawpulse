// 用戶相關類型
export interface User {
  id: string;
  username: string;
  name: string;
  email?: string;
  role: 'ADMIN' | 'STAFF' | 'USER';
  isLawyer?: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Client {
  id: string;
  memberNumber?: string;
  name: string;
  gender?: string;
  address?: string;
  email?: string;
  phone?: string;
  bankAccount?: string;
  wechatId?: string;
  wechatQrCode?: string;  // 微信二維碼圖片路徑
  idNumber?: string;
  birthDate?: string;
  source?: string;
  createdAt: string;
  updatedAt?: string;
  type?: string;
  cases?: CaseData[];
}

export interface Case {
  id: string;
  caseNumber: string;
  title: string;
  description?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'closed';
  priority: 'low' | 'medium' | 'high';
  clientId: string;
  client?: Client;
  assignedTo?: string;
  createdAt: Date;
  updatedAt: Date;
  dueDate?: Date;
  fee?: number;
  paidAmount?: number;
}

export interface WorkLog {
  date: string;
  hours: number;
  description: string;
  status: string;
}

export interface CaseData {
  id: string;
  name: string;
  caseNumber: string;
  fileNumber: string;
  type: string;
  status: string;
  priority: string;
  source: string;
  intermediaryId?: string;  // 案源中介人ID
  description?: string;
  startDate: string;
  expectedEndDate?: string;
  actualEndDate?: string;
  lawyerId: string;
  clientId: string;
  opposingParty?: string;
  isOpposingPartyExistingClient?: boolean;
  opposingPartyClientId?: string | null;
  client?: Client;
  lawyer?: User;
  intermediary?: {          // 案源中介人信息
    id: string;
    name: string;
    commissionRate: number;
  };
  coLawyers?: User[];
  coLawyerIds?: string[];
  externalLawyers?: { name: string; firm?: string }[];
  court?: string;
  judge?: string;
  totalFee?: number;
  paidAmount?: number;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: {
    id: string;
    name: string;
    username: string;
  };
  updatedBy?: {
    id: string;
    name: string;
    username: string;
  };
  _count?: {
    documents: number;
    tasks: number;
    workLogs: number;
    financialRecords: number;
  };
}

export interface CaseWorkLog {
  id: string;
  title: string;
  content: string;
  workDate: Date;
  hours: number;
  status?: string;
  type?: string;
  caseId: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  user?: {
    id: string;
    name: string;
    username: string;
  };
}

export interface Document {
  id: string;
  title: string;
  description?: string;
  type: 'CONTRACT' | 'EVIDENCE' | 'COURT_DOCUMENT' | 'REPORT' | 'OTHER';
  filePath: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  caseId: string;
  uploadedById: string;
  createdAt: string;
  updatedAt: string;
  case?: {
    id: string;
    name: string;
    caseNumber: string;
  };
  uploadedBy?: {
    id: string;
    name: string;
  };
}

export interface DocumentUploadData {
  title: string;
  description?: string;
  type: 'CONTRACT' | 'EVIDENCE' | 'COURT_DOCUMENT' | 'REPORT' | 'OTHER';
  caseId: string;
  uploadedById: string;
  file: File;
}

// 司法假期相關類型
export interface JudicialVacation {
  id: string;
  name: string;
  nameEn?: string;
  startDate: string;
  endDate: string;
  type: 'CHRISTMAS_NEW_YEAR' | 'LUNAR_NEW_YEAR' | 'EASTER' | 'SUMMER' | 'ANNUAL' | 'SPECIAL';
  description?: string;
  year: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface JudicialVacationFormData {
  name: string;
  nameEn?: string;
  startDate: string;
  endDate: string;
  type: 'CHRISTMAS_NEW_YEAR' | 'LUNAR_NEW_YEAR' | 'EASTER' | 'SUMMER' | 'ANNUAL' | 'SPECIAL';
  description?: string;
  year?: number;
  isActive?: boolean;
}

export interface JudicialVacationStats {
  totalVacations: number;
  currentYearVacations: number;
  activeVacations: number;
  typeStats: Array<{
    type: string;
    _count: { type: number };
  }>;
}

// 任務相關類型定義
export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  assignedToId: string;
  caseId?: string;
  createdAt: string;
  updatedAt: string;
  assignedTo?: {
    id: string;
    name: string;
  };
  case?: {
    id: string;
    name: string;
    caseNumber: string;
  };
}

export interface TaskFormData {
  title: string;
  description?: string;
  dueDate: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  assignedToId: string;
  caseId?: string;
}

export interface TaskStats {
  totalTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
  completedTasks: number;
  overdueTasks: number;
  completionRate: number;
}

// 時間管理統計類型
export interface TimeManagementStats {
  todaySchedules: number;
  weekMeetings: number;
  overdueTasks: number;
  completionRate: number;
}

// 中介人相關類型
export interface Intermediary {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  bankAccount?: string;
  bankName?: string;
  commissionRate: number;
  isActive: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: {
    id: string;
    name: string;
    username: string;
  };
  updatedBy?: {
    id: string;
    name: string;
    username: string;
  };
  _count?: {
    financialRecords: number;
    cases: number;
  };
}

// 每月基金管理相關類型
export interface MonthlyFund {
  id: string;
  year: number;
  month: number;
  totalIncome: number;
  rentAmount: number;
  operationalFundAmount: number;
  accumulatedFundBalance: number;
  
  // 租金付款狀態
  rentPaid: boolean;
  rentPaidDate?: string;
  rentPaidAmount?: number;
  rentNotes?: string;
  
  // 計算狀態
  isCalculated: boolean;
  calculatedAt?: string;
  calculatedById?: string;
  
  // 審核狀態
  isApproved: boolean;
  approvedAt?: string;
  approvedById?: string;
  
  createdAt: string;
  updatedAt: string;
  createdById?: string;
  updatedById?: string;

  // 關聯
  expenses?: OperationalFundExpense[];
  calculatedBy?: {
    id: string;
    name: string;
    username: string;
  };
  approvedBy?: {
    id: string;
    name: string;
    username: string;
  };
  createdBy?: {
    id: string;
    name: string;
    username: string;
  };
  updatedBy?: {
    id: string;
    name: string;
    username: string;
  };
  _count?: {
    expenses: number;
  };
}

export interface MonthlyFundFormData {
  year: number;
  month: number;
}

export interface MonthlyFundStats {
  year: number;
  totalMonths: number;
  totalIncome: number;
  totalRent: number;
  totalOperationalFund: number;
  currentAccumulatedBalance: number;
  rentStats: {
    totalRent: number;
    paidAmount: number;
    unpaidAmount: number;
    paidCount: number;
    unpaidCount: number;
  };
  statusCounts: {
    calculated: number;
    approved: number;
    rentPaid: number;
  };
  monthlyData: Array<{
    month: number;
    totalIncome: number;
    rentAmount: number;
    operationalFundAmount: number;
    accumulatedFundBalance: number;
    isCalculated: boolean;
    isApproved: boolean;
    rentPaid: boolean;
  }>;
}

// 營運基金支出相關類型
export interface OperationalFundExpense {
  id: string;
  monthlyFundId: string;
  amount: number;
  description: string;
  category: FundExpenseCategory;
  expenseDate: string;
  vendor?: string;
  receiptNumber?: string;
  notes?: string;
  
  // 審核狀態
  isApproved: boolean;
  approvedAt?: string;
  approvedById?: string;
  approvalNotes?: string;
  
  createdAt: string;
  updatedAt: string;
  createdById?: string;
  updatedById?: string;

  // 關聯
  monthlyFund?: {
    year: number;
    month: number;
    operationalFundAmount: number;
    accumulatedFundBalance: number;
  };
  approvedBy?: {
    id: string;
    name: string;
    username: string;
  };
  createdBy?: {
    id: string;
    name: string;
    username: string;
  };
  updatedBy?: {
    id: string;
    name: string;
    username: string;
  };
}

export type FundExpenseCategory = 
  | 'EQUIPMENT'           // 設備採購
  | 'UTILITIES'           // 水電費
  | 'SALARIES'            // 薪金
  | 'OFFICE_SUPPLIES'     // 辦公用品
  | 'PROFESSIONAL_SERVICES' // 專業服務費
  | 'MAINTENANCE'         // 維護費用
  | 'INSURANCE'           // 保險費
  | 'TRAVEL'              // 差旅費
  | 'TRAINING'            // 培訓費
  | 'MARKETING'           // 市場推廣
  | 'LEGAL_FEES'          // 法律費用
  | 'ACCOUNTING_FEES'     // 會計費用
  | 'RENT_DEPOSIT'        // 租金押金
  | 'OTHER';              // 其他

export interface OperationalFundExpenseFormData {
  monthlyFundId: string;
  amount: number;
  description: string;
  category: FundExpenseCategory;
  expenseDate: string;
  vendor?: string;
  receiptNumber?: string;
  notes?: string;
}

export interface OperationalFundExpenseStats {
  year: number;
  totalExpenses: number;
  approvedExpenses: number;
  pendingExpenses: number;
  totalCount: number;
  approvedCount: number;
  pendingCount: number;
  categoryStats: Record<string, { count: number; amount: number }>;
  monthlyStats: Array<{
    month: string;
    count: number;
    amount: number;
    approved: number;
    pending: number;
  }>;
}

// 基金軌跡項目
export interface MonthlyFundTrailItem {
  year: number;
  month: number;
  yearMonth: string;
  totalIncome: number;
  rentAmount: number;
  operationalFundAmount: number;
  monthStartBalance: number;
  monthlyExpenses: number;
  monthEndBalance: number;
  expenseCount: number;
  expenses: Array<{
    amount: number;
    description: string;
    category: string;
    expenseDate: string;
  }>;
  isApproved: boolean;
  calculatedAt: string;
  calculatedBy?: {
    id: string;
    name: string;
    username: string;
  };
  approvedBy?: {
    id: string;
    name: string;
    username: string;
  };
}

// 基金軌跡摘要
export interface MonthlyFundTrailSummary {
  startDate: string | null;
  endDate: string | null;
  totalMonths: number;
  finalBalance: number;
  totalOperationalFund: number;
  totalExpenses: number;
}

// 基金軌跡響應
export interface MonthlyFundTrailResponse {
  trail: MonthlyFundTrailItem[];
  summary: MonthlyFundTrailSummary;
  targetMonth: {
    year: number;
    month: number;
  };
}

// 分期付款相關類型定義
export type PaymentStatus = 'PENDING' | 'PAID' | 'OVERDUE' | 'CANCELLED';

export interface PaymentInstallment {
  id: string;
  financialRecordId: string;
  installmentNumber: number;
  amount: number;
  dueDate: string;
  paidDate?: string;
  status: PaymentStatus;
  note?: string;
  createdAt: string;
  updatedAt: string;
  createdById?: string;
  updatedById?: string;
  
  // 關聯
  financialRecord?: {
    id: string;
    type: string;
    amount: number;
    description: string;
    date: string;
    case?: {
      id: string;
      name: string;
      caseNumber: string;
    };
    client?: {
      id: string;
      name: string;
      memberNumber: string;
    };
  };
  createdBy?: {
    id: string;
    name: string;
    username: string;
  };
  updatedBy?: {
    id: string;
    name: string;
    username: string;
  };
  isNearDue?: boolean; // 是否即將到期（2天內）
}

export interface PaymentInstallmentFormData {
  amount: number;
  dueDate: string;
  note?: string;
}

export interface PaymentInstallmentPlan {
  financialRecordId: string;
  installments: PaymentInstallmentFormData[];
}

export interface PaymentInstallmentStats {
  total: {
    count: number;
    amount: number;
  };
  byStatus: {
    [key in PaymentStatus]?: {
      count: number;
      amount: number;
    };
  };
  nearDue: number; // 2天內到期的數量
}

export interface PaymentInstallmentListItem extends PaymentInstallment {
  // 擴展顯示用的字段
  isOverdue?: boolean;
  daysUntilDue?: number;
  overdueDays?: number;
}

// 財務記錄類型（與分期付款系統集成）
export interface FinancialRecord {
  id: string;
  type: 'INCOME' | 'EXPENSE';
  amount: number;
  description: string;
  date: string;
  caseId?: string;
  clientId?: string;
  lawyerId?: string;
  intermediaryId?: string;
  isCommission: boolean;
  isFromReserve: boolean;
  reserveId?: string;
  hasInstallments?: boolean;  // 是否有分期付款
  createdAt: string;
  updatedAt: string;
  
  // 關聯
  case?: {
    id: string;
    name: string;
    caseNumber: string;
    fileNumber?: string;
  };
  client?: {
    id: string;
    name: string;
    memberNumber: number;
  };
  lawyer?: {
    id: string;
    name: string;
  };
  intermediary?: {
    id: string;
    name: string;
    commissionRate: number;
  };
  reserve?: {
    id: string;
    description?: string;
    currentAmount: number;
  };
  installments?: PaymentInstallment[];  // 分期付款記錄
  createdBy?: {
    id: string;
    name: string;
    username: string;
  };
  updatedBy?: {
    id: string;
    name: string;
    username: string;
  };
}

// 系統配置管理相關類型定義
export interface SystemConfig {
  id: string;
  category: string;     // 配置分類：'GENDER', 'CASE_TYPE', 'CASE_SOURCE' 等
  key: string;          // 選項鍵值：'MALE', 'FEMALE', 'CIVIL' 等
  label: string;        // 中文顯示文字
  labelEn?: string;     // 英文顯示文字（預留）
  order: number;        // 排序順序
  isActive: boolean;    // 是否啟用
  isDefault: boolean;   // 是否為預設值
  isSystem: boolean;    // 是否為系統預設（不可刪除）
  description?: string; // 選項描述
  createdAt: string;
  updatedAt: string;
  createdById?: string;
  updatedById?: string;

  // 關聯
  createdBy?: {
    id: string;
    name: string;
    username: string;
  };
  updatedBy?: {
    id: string;
    name: string;
    username: string;
  };
}

export interface SystemConfigFormData {
  category: string;
  key: string;
  label: string;
  labelEn?: string;
  order?: number;
  isActive?: boolean;
  isDefault?: boolean;
  isSystem?: boolean;
  description?: string;
}

export interface SystemConfigCategory {
  category: string;
  count: number;
}

export interface SystemConfigListResponse {
  configs: SystemConfig[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

// 系統配置常用分類常量
export const SYSTEM_CONFIG_CATEGORIES = {
  GENDER: 'GENDER',                    // 性別
  CASE_TYPE: 'CASE_TYPE',             // 案件類型
  CASE_SOURCE: 'CASE_SOURCE',         // 案件來源
  CASE_STATUS: 'CASE_STATUS',         // 案件狀態
  CASE_PRIORITY: 'CASE_PRIORITY',     // 案件優先級
  TASK_PRIORITY: 'TASK_PRIORITY',     // 任務優先級
  TASK_STATUS: 'TASK_STATUS',         // 任務狀態
  DOCUMENT_TYPE: 'DOCUMENT_TYPE',     // 文件類型
  FINANCIAL_TYPE: 'FINANCIAL_TYPE',   // 財務類型
  CLIENT_SOURCE: 'CLIENT_SOURCE',     // 客戶來源
  SCHEDULE_TYPE: 'SCHEDULE_TYPE',     // 日程類型
  SCHEDULE_STATUS: 'SCHEDULE_STATUS', // 日程狀態
  SCHEDULE_PRIORITY: 'SCHEDULE_PRIORITY', // 日程優先級
} as const;

// 動態選項數據類型（用於下拉選單）
export interface DynamicOption {
  id: string;
  key: string;
  label: string;
  labelEn?: string;
  order: number;
  isDefault: boolean;
  description?: string;
}

// 日誌相關類型定義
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
  INTERMEDIARY = 'INTERMEDIARY',
  BUSINESS_CARD = 'BUSINESS_CARD'
}

export enum LogStatus {
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  PENDING = 'PENDING',
  CANCELLED = 'CANCELLED'
}

export interface UserActivityLog {
  id: string;
  userId?: string; // 可選，支援已刪除用戶
  action: LogAction;
  module: LogModule;
  resourceId?: string;
  resourceType?: string;
  description: string;
  ipAddress?: string;
  userAgent?: string;
  status: LogStatus;
  metadata?: any;
  userSnapshot?: any; // 用戶快照信息
  createdAt: string;
  user?: {
    id: string;
    name: string;
    username: string;
    isDeleted?: boolean; // 標記是否為已刪除用戶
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
    _count: { action: number };
  }>;
  moduleStats: Array<{
    module: LogModule;
    _count: { module: number };
  }>;
  statusStats: Array<{
    status: LogStatus;
    _count: { status: number };
  }>;
  userStats: Array<{
    userId: string;
    _count: { userId: number };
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

// 卡片簿相關類型
export interface Industry {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    businessCards: number;
  };
}

export interface BusinessCard {
  id: string;
  name: string;
  company?: string;
  position?: string;
  industryId?: string;
  phone?: string;
  mobile?: string;
  email?: string;
  address?: string;
  website?: string;
  wechatId?: string;
  linkedinUrl?: string;
  notes?: string;
  cardImage?: string;
  isActive: boolean;
  isClient: boolean;
  isIntermediary: boolean;
  clientId?: string;
  intermediaryId?: string;
  tags: string[];
  lastContactDate?: string;
  createdAt: string;
  updatedAt: string;
  
  // 關聯
  industry?: Industry;
  client?: {
    id: string;
    name: string;
    memberNumber: number;
  };
  intermediary?: {
    id: string;
    name: string;
  };
  createdBy?: {
    id: string;
    name: string;
    username: string;
  };
  updatedBy?: {
    id: string;
    name: string;
    username: string;
  };
  _count?: {
    contactHistory: number;
  };
}

export interface ContactHistory {
  id: string;
  businessCardId: string;
  contactType: 'MEETING' | 'PHONE_CALL' | 'EMAIL' | 'WEBSITE' | 'SOCIAL_MEDIA' | 'OTHER';
  contactMethod: 'IN_PERSON' | 'PHONE' | 'VIDEO_CALL' | 'EMAIL' | 'MESSAGING' | 'OTHER';
  summary: string;
  notes?: string;
  nextFollowUp?: string;
  createdAt: string;
  
  // 關聯
  businessCard?: BusinessCard;
  createdBy?: {
    id: string;
    name: string;
    username: string;
  };
}

export interface BusinessCardStats {
  total: number;
  active: number;
  clients: number;
  intermediaries: number;
  byIndustry: Array<{
    industry: string;
    count: number;
  }>;
}

export interface BusinessCardListResponse {
  businessCards: BusinessCard[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// 日誌相關類型已移至 logTypes.ts 

// 軟件續費管理系統相關類型
export interface SoftwareRenewal {
  id: string;
  equipmentPurchaseId: string;
  renewalDate: string;
  amount: number;
  duration: number; // 續費期間（月）
  status: 'PENDING' | 'COMPLETED' | 'CANCELLED';
  paymentDate?: string;
  paymentMethod?: string;
  receiptNumber?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  
  // 關聯
  equipmentPurchase: {
    id: string;
    name: string;
    type: string;
    renewalDate?: string;
    vendor?: {
      id: string;
      name: string;
      contactPerson?: string;
      phone?: string;
      email?: string;
      address?: string;
    };
  };
  createdBy?: {
    id: string;
    name: string;
  };
  updatedBy?: {
    id: string;
    name: string;
  };
}

export interface SoftwareRenewalFormData {
  equipmentPurchaseId: string;
  renewalDate: string;
  amount: number;
  duration: number;
  status?: 'PENDING' | 'COMPLETED' | 'CANCELLED';
  paymentDate?: string;
  paymentMethod?: string;
  receiptNumber?: string;
  notes?: string;
}

export interface SoftwareRenewalListResponse {
  renewals: SoftwareRenewal[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface UpcomingRenewal {
  id: string;
  renewalDate: string;
  amount: number;
  duration: number;
  status: 'PENDING' | 'COMPLETED' | 'CANCELLED';
  daysUntilRenewal: number;
  isOverdue: boolean;
  isDueSoon: boolean;
  equipmentPurchase: {
    id: string;
    name: string;
    vendor?: {
      id: string;
      name: string;
      contactPerson?: string;
      phone?: string;
    };
  };
}

export interface SoftwareRenewalStats {
  total: number;
  pending: number;
  completed: number;
  cancelled: number;
  totalAmount: number;
  upcomingRenewals: number;
  overdueRenewals: number;
  monthlyStats: Array<{
    month: string;
    count: number;
    amount: number;
  }>;
}

// 通知管理系統類型定義
export interface Notification {
  id: string;
  title: string;
  content: string;
  type: 'SYSTEM_EVENT' | 'BUSINESS_REMINDER' | 'EXTERNAL_SERVICE' | 'SECURITY_ALERT' | 'PERFORMANCE_MONITOR' | 'DATA_SYNC';
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  status: 'PENDING' | 'SENT' | 'DELIVERED' | 'READ' | 'FAILED';
  isRead: boolean;
  recipientId?: string;
  senderId?: string;
  metadata?: any;
  readAt?: string;
  expiresAt?: string;
  createdAt: string;
  updatedAt: string;
  
  // 關聯
  recipient?: {
    id: string;
    name: string;
    username: string;
  };
  sender?: {
    id: string;
    name: string;
    username: string;
  };
}

export interface NotificationFormData {
  title: string;
  content: string;
  type: 'SYSTEM_EVENT' | 'BUSINESS_REMINDER' | 'EXTERNAL_SERVICE' | 'SECURITY_ALERT' | 'PERFORMANCE_MONITOR' | 'DATA_SYNC';
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  recipientIds: string[];
  metadata?: any;
  expiresAt?: string;
  templateId?: string;
  templateVariables?: Record<string, any>;
}

export interface NotificationListResponse {
  notifications: Notification[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface NotificationStats {
  totalCount: number;
  unreadCount: number;
  typeStats: Array<{
    type: string;
    count: number;
  }>;
  priorityStats: Array<{
    priority: string;
    count: number;
  }>;
  dailyStats: Array<{
    date: string;
    count: number;
  }>;
}

export interface NotificationTemplate {
  id: string;
  name: string;
  title: string;
  content: string;
  type: string;
  priority: string;
  variables: string[];
}

export interface NotificationFilters {
  type?: string;
  priority?: string;
  status?: string;
  isRead?: boolean;
  search?: string;
  recipientId?: string;
  startDate?: string;
  endDate?: string;
} 