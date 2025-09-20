// 統一的數據庫模型接口定義
export interface DatabaseModels {
  User: UserModel;
  Client: ClientModel;
  Case: CaseModel;
  Document: DocumentModel;
  FinancialRecord: FinancialRecordModel;
  Meeting: MeetingModel;
  Task: TaskModel;
  WorkLog: WorkLogModel;
  CaseNote: CaseNoteModel;
  CaseWorkLog: CaseWorkLogModel;
  Intermediary: IntermediaryModel;
  Reserve: ReserveModel;
  MonthlyFund: MonthlyFundModel;
  OperationalFundExpense: OperationalFundExpenseModel;
  PaymentInstallment: PaymentInstallmentModel;
  SystemConfig: SystemConfigModel;
  UserActivityLog: UserActivityLogModel;
  Message: MessageModel;
  Notification: NotificationModel;
  KnowledgeCategory: KnowledgeCategoryModel;
  KnowledgeDocument: KnowledgeDocumentModel;
  KnowledgeTemplate: KnowledgeTemplateModel;
  KnowledgeCase: KnowledgeCaseModel;
  SoftwareRenewal: SoftwareRenewalModel;
  Room: RoomModel;
  RoomBooking: RoomBookingModel;
  RoomMaintenance: RoomMaintenanceModel;
  LeaveRequest: LeaveRequestModel;
  LeaveApprovalExemption: LeaveApprovalExemptionModel;
  Schedule: ScheduleModel;
  MacauHoliday: MacauHolidayModel;
  JudicialVacation: JudicialVacationModel;
  FixedExpense: FixedExpenseModel;
  FixedExpensePayment: FixedExpensePaymentModel;
  Vendor: VendorModel;
  EquipmentPurchase: EquipmentPurchaseModel;
  BusinessCard: BusinessCardModel;
  ContactHistory: ContactHistoryModel;
  Industry: IndustryModel;
  LegalConsultationRegistration: LegalConsultationRegistrationModel;
  LetterRegistration: LetterRegistrationModel;
}

// 用戶模型
export interface UserModel {
  id: string;
  username: string;
  password: string;
  name: string;
  email?: string;
  role: UserRole;
  isLawyer: boolean;
  lawyerId?: string;
  commissionRate?: number;
  birthDate?: Date;
  contactAddress?: string;
  idNumber?: string;
  idType?: string;
  phoneNumbers: string[];
  createdAt: Date;
  updatedAt: Date;
}

// 用戶角色枚舉
export enum UserRole {
  ADMIN = 'ADMIN',
  LAWYER = 'LAWYER',
  STAFF = 'STAFF'
}

// 客戶模型
export interface ClientModel {
  id: string;
  name: string;
  gender: string;
  address?: string;
  email?: string;
  phone: string;
  bankAccount?: string;
  wechatId?: string;
  wechatQrCode?: string;
  idNumber: string;
  birthDate: Date;
  source: string;
  memberNumber: number;
  createdAt: Date;
  updatedAt: Date;
}

// 案件模型
export interface CaseModel {
  id: string;
  name: string;
  caseNumber: string;
  fileNumber: string;
  status: CaseStatus;
  type: CaseType;
  lawyerId: string;
  clientId: string;
  opposingParty?: string;
  isOpposingPartyExistingClient: boolean;
  intermediaryId?: string;
  source: string;
  startDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

// 案件狀態枚舉
export enum CaseStatus {
  ACTIVE = 'ACTIVE',
  CLOSED = 'CLOSED',
  PENDING = 'PENDING'
}

// 案件類型枚舉
export enum CaseType {
  CIVIL = 'CIVIL',
  CRIMINAL = 'CRIMINAL',
  COMMERCIAL = 'COMMERCIAL',
  FAMILY = 'FAMILY',
  OTHER = 'OTHER'
}

// 文檔模型
export interface DocumentModel {
  id: string;
  title: string;
  description?: string;
  fileName: string;
  filePath: string;
  fileSize: number;
  fileType: string;
  type: string;
  uploadedById: string;
  caseId?: string;
  clientId?: string;
  createdAt: Date;
  updatedAt: Date;
}

// 財務記錄模型
export interface FinancialRecordModel {
  id: string;
  type: FinancialRecordType;
  amount: number;
  description: string;
  date: Date;
  lawyerId?: string;
  clientId?: string;
  caseId?: string;
  intermediaryId?: string;
  commissionAmount?: number;
  commissionRate?: number;
  isCommission?: boolean;
  sourceRecordId?: string;
  isFromReserve?: boolean;
  reserveId?: string;
  createdById?: string;
  updatedById?: string;
  hasInstallments?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// 財務記錄類型枚舉
export enum FinancialRecordType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE',
  COMMISSION = 'COMMISSION'
}

// 財務記錄狀態枚舉
export enum FinancialRecordStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

// 會議模型
export interface MeetingModel {
  id: string;
  title: string;
  description?: string;
  startTime: Date;
  endTime: Date;
  location?: string;
  createdById: string;
  participants: string[];
  status: MeetingStatus;
  createdAt: Date;
  updatedAt: Date;
}

// 會議狀態枚舉
export enum MeetingStatus {
  SCHEDULED = 'SCHEDULED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

// 任務模型
export interface TaskModel {
  id: string;
  title: string;
  description?: string;
  assignedToId: string;
  assignedById: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate?: Date;
  caseId?: string;
  clientId?: string;
  createdAt: Date;
  updatedAt: Date;
}

// 任務優先級枚舉
export enum TaskPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT'
}

// 任務狀態枚舉
export enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  REVIEW = 'REVIEW',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

// 工作記錄模型
export interface WorkLogModel {
  id: string;
  userId: string;
  workDate: Date;
  hours: number;
  description: string;
  caseId?: string;
  projectName?: string;
  createdAt: Date;
  updatedAt: Date;
}

// 案件筆記模型
export interface CaseNoteModel {
  id: string;
  caseId: string;
  title: string;
  content: string;
  createdById: string;
  isPrivate: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// 案件工作記錄模型
export interface CaseWorkLogModel {
  id: string;
  caseId: string;
  userId: string;
  workDate: Date;
  hours: number;
  description: string;
  title?: string;
  createdAt: Date;
  updatedAt: Date;
}

// 中介模型
export interface IntermediaryModel {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email?: string;
  address?: string;
  commissionRate: number;
  status: IntermediaryStatus;
  createdAt: Date;
  updatedAt: Date;
}

// 中介狀態枚舉
export enum IntermediaryStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED'
}

// 預留金模型
export interface ReserveModel {
  id: string;
  name: string;
  amount: number;
  description?: string;
  status: ReserveStatus;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
}

// 預留金狀態枚舉
export enum ReserveStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  DEPLETED = 'DEPLETED'
}

// 月基金管理模型
export interface MonthlyFundModel {
  id: string;
  month: number;
  year: number;
  totalIncome: number;
  totalExpense: number;
  balance: number;
  status: MonthlyFundStatus;
  calculatedById: string;
  approvedById?: string;
  createdAt: Date;
  updatedAt: Date;
}

// 月基金狀態枚舉
export enum MonthlyFundStatus {
  CALCULATED = 'CALCULATED',
  APPROVED = 'APPROVED',
  CLOSED = 'CLOSED'
}

// 運營基金支出模型
export interface OperationalFundExpenseModel {
  id: string;
  title: string;
  amount: number;
  description?: string;
  category: string;
  date: Date;
  status: OperationalFundExpenseStatus;
  approvedById?: string;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
}

// 運營基金支出狀態枚舉
export enum OperationalFundExpenseStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

// 付款分期模型
export interface PaymentInstallmentModel {
  id: string;
  title: string;
  totalAmount: number;
  installmentCount: number;
  currentInstallment: number;
  amountPerInstallment: number;
  nextDueDate: Date;
  status: PaymentInstallmentStatus;
  clientId?: string;
  caseId?: string;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
}

// 付款分期狀態枚舉
export enum PaymentInstallmentStatus {
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED',
  DEFAULTED = 'DEFAULTED',
  CANCELLED = 'CANCELLED'
}

// 系統配置模型
export interface SystemConfigModel {
  id: string;
  key: string;
  value: string;
  description?: string;
  category: string;
  isPublic: boolean;
  createdById: string;
  updatedById: string;
  createdAt: Date;
  updatedAt: Date;
}

// 用戶活動日誌模型
export interface UserActivityLogModel {
  id: string;
  userId: string;
  action: LogAction;
  module: LogModule;
  description: string;
  status: LogStatus;
  resourceId?: string;
  resourceType?: string;
  ipAddress?: string;
  userAgent?: string;
  metadata?: any;
  createdAt: Date;
}

// 日誌動作枚舉
export enum LogAction {
  CREATE = 'CREATE',
  READ = 'READ',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  LOGIN = 'LOGIN',
  LOGOUT = 'LOGOUT',
  EXPORT = 'EXPORT',
  IMPORT = 'IMPORT'
}

// 日誌模塊枚舉
export enum LogModule {
  USER = 'USER',
  CLIENT = 'CLIENT',
  CASE = 'CASE',
  DOCUMENT = 'DOCUMENT',
  FINANCIAL = 'FINANCIAL',
  MEETING = 'MEETING',
  TASK = 'TASK',
  WORK_LOG = 'WORK_LOG',
  AUTH = 'AUTH',
  SYSTEM = 'SYSTEM'
}

// 日誌狀態枚舉
export enum LogStatus {
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  PENDING = 'PENDING'
}

// 消息模型
export interface MessageModel {
  id: string;
  title: string;
  content: string;
  senderId: string;
  recipientIds: string[];
  isRead: boolean;
  priority: MessagePriority;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// 消息優先級枚舉
export enum MessagePriority {
  LOW = 'LOW',
  NORMAL = 'NORMAL',
  HIGH = 'HIGH',
  URGENT = 'URGENT'
}

// 通知模型
export interface NotificationModel {
  id: string;
  type: NotificationType;
  title: string;
  content: string;
  recipientId: string;
  isRead: boolean;
  priority: NotificationPriority;
  expiresAt?: Date;
  metadata?: any;
  createdAt: Date;
  updatedAt: Date;
}

// 通知類型枚舉
export enum NotificationType {
  SYSTEM_EVENT = 'SYSTEM_EVENT',
  BUSINESS_REMINDER = 'BUSINESS_REMINDER',
  EXTERNAL_SERVICE = 'EXTERNAL_SERVICE',
  SECURITY_ALERT = 'SECURITY_ALERT',
  PERFORMANCE_MONITOR = 'PERFORMANCE_MONITOR',
  DATA_SYNC = 'DATA_SYNC'
}

// 通知優先級枚舉
export enum NotificationPriority {
  LOW = 'LOW',
  NORMAL = 'NORMAL',
  HIGH = 'HIGH',
  URGENT = 'URGENT'
}

// 知識分類模型
export interface KnowledgeCategoryModel {
  id: string;
  name: string;
  description?: string;
  parentId?: string;
  level: number;
  order: number;
  isActive: boolean;
  createdById: string;
  updatedById: string;
  createdAt: Date;
  updatedAt: Date;
}

// 知識文檔模型
export interface KnowledgeDocumentModel {
  id: string;
  title: string;
  content: string;
  categoryId: string;
  tags: string[];
  version: number;
  status: KnowledgeDocumentStatus;
  createdById: string;
  updatedById: string;
  createdAt: Date;
  updatedAt: Date;
}

// 知識文檔狀態枚舉
export enum KnowledgeDocumentStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED'
}

// 知識模板模型
export interface KnowledgeTemplateModel {
  id: string;
  name: string;
  description?: string;
  content: string;
  categoryId: string;
  isActive: boolean;
  createdById: string;
  updatedById: string;
  createdAt: Date;
  updatedAt: Date;
}

// 知識案例模型
export interface KnowledgeCaseModel {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  tags: string[];
  content: string;
  outcome: string;
  lessonsLearned: string;
  createdById: string;
  updatedById: string;
  createdAt: Date;
  updatedAt: Date;
}

// 軟件續費模型
export interface SoftwareRenewalModel {
  id: string;
  softwareName: string;
  licenseKey?: string;
  renewalDate: Date;
  amount: number;
  period: number;
  periodUnit: RenewalPeriodUnit;
  status: RenewalStatus;
  notes?: string;
  equipmentPurchaseId?: string;
  createdById: string;
  updatedById: string;
  createdAt: Date;
  updatedAt: Date;
}

// 續費期間單位枚舉
export enum RenewalPeriodUnit {
  DAYS = 'DAYS',
  MONTHS = 'MONTHS',
  YEARS = 'YEARS'
}

// 續費狀態枚舉
export enum RenewalStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

// 會議室模型
export interface RoomModel {
  id: string;
  name: string;
  capacity: number;
  location: string;
  facilities: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// 會議室預訂模型
export interface RoomBookingModel {
  id: string;
  roomId: string;
  userId: string;
  startTime: Date;
  endTime: Date;
  purpose: string;
  attendees: string[];
  status: RoomBookingStatus;
  createdAt: Date;
  updatedAt: Date;
}

// 會議室預訂狀態枚舉
export enum RoomBookingStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
  COMPLETED = 'COMPLETED'
}

// 會議室維護模型
export interface RoomMaintenanceModel {
  id: string;
  roomId: string;
  description: string;
  startDate: Date;
  endDate: Date;
  status: MaintenanceStatus;
  cost?: number;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
}

// 維護狀態枚舉
export enum MaintenanceStatus {
  SCHEDULED = 'SCHEDULED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

// 請假請求模型
export interface LeaveRequestModel {
  id: string;
  userId: string;
  leaveType: LeaveType;
  startDate: Date;
  endDate: Date;
  reason: string;
  status: LeaveRequestStatus;
  approvedById?: string;
  approvedAt?: Date;
  rejectionReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

// 請假類型枚舉
export enum LeaveType {
  ANNUAL = 'ANNUAL',
  SICK = 'SICK',
  PERSONAL = 'PERSONAL',
  MATERNITY = 'MATERNITY',
  PATERNITY = 'PATERNITY',
  OTHER = 'OTHER'
}

// 請假請求狀態枚舉
export enum LeaveRequestStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED'
}

// 請假免審批模型
export interface LeaveApprovalExemptionModel {
  id: string;
  userId: string;
  leaveType: LeaveType;
  maxDays: number;
  isActive: boolean;
  createdById: string;
  updatedById: string;
  createdAt: Date;
  updatedAt: Date;
}

// 日程模型
export interface ScheduleModel {
  id: string;
  title: string;
  description?: string;
  startTime: Date;
  endTime: Date;
  location?: string;
  type: ScheduleType;
  priority: SchedulePriority;
  assignedToId: string;
  createdById: string;
  participants: string[];
  status: ScheduleStatus;
  createdAt: Date;
  updatedAt: Date;
}

// 日程類型枚舉
export enum ScheduleType {
  MEETING = 'MEETING',
  APPOINTMENT = 'APPOINTMENT',
  DEADLINE = 'DEADLINE',
  REMINDER = 'REMINDER'
}

// 日程優先級枚舉
export enum SchedulePriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT'
}

// 日程狀態枚舉
export enum ScheduleStatus {
  SCHEDULED = 'SCHEDULED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

// 澳門假期模型
export interface MacauHolidayModel {
  id: string;
  name: string;
  date: Date;
  type: HolidayType;
  description?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// 司法假期模型
export interface JudicialVacationModel {
  id: string;
  name: string;
  startDate: Date;
  endDate: Date;
  type: HolidayType;
  description?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// 假期類型枚舉
export enum HolidayType {
  PUBLIC_HOLIDAY = 'PUBLIC_HOLIDAY',
  JUDICIAL_VACATION = 'JUDICIAL_VACATION',
  SPECIAL_HOLIDAY = 'SPECIAL_HOLIDAY'
}

// 固定費用模型
export interface FixedExpenseModel {
  id: string;
  title: string;
  amount: number;
  category: string;
  description?: string;
  vendorId?: string;
  paymentFrequency: PaymentFrequency;
  nextDueDate: Date;
  isActive: boolean;
  createdById: string;
  updatedById: string;
  createdAt: Date;
  updatedAt: Date;
}

// 付款頻率枚舉
export enum PaymentFrequency {
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY',
  QUARTERLY = 'QUARTERLY',
  YEARLY = 'YEARLY'
}

// 固定費用付款模型
export interface FixedExpensePaymentModel {
  id: string;
  fixedExpenseId: string;
  amount: number;
  paymentDate: Date;
  paymentMethod: string;
  reference?: string;
  notes?: string;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
}

// 供應商模型
export interface VendorModel {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email?: string;
  address?: string;
  taxId?: string;
  bankAccount?: string;
  isActive: boolean;
  createdById: string;
  updatedById: string;
  createdAt: Date;
  updatedAt: Date;
}

// 設備採購模型
export interface EquipmentPurchaseModel {
  id: string;
  itemName: string;
  description?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  vendorId?: string;
  purchaseDate: Date;
  warrantyExpiryDate?: Date;
  status: EquipmentPurchaseStatus;
  location?: string;
  assignedToId?: string;
  createdById: string;
  updatedById: string;
  createdAt: Date;
  updatedAt: Date;
}

// 設備採購狀態枚舉
export enum EquipmentPurchaseStatus {
  REQUESTED = 'REQUESTED',
  APPROVED = 'APPROVED',
  ORDERED = 'ORDERED',
  RECEIVED = 'RECEIVED',
  INSTALLED = 'INSTALLED',
  CANCELLED = 'CANCELLED'
}

// 名片模型
export interface BusinessCardModel {
  id: string;
  name: string;
  company: string;
  position: string;
  phone: string;
  email?: string;
  address?: string;
  website?: string;
  notes?: string;
  scannedImagePath?: string;
  createdById: string;
  updatedById: string;
  createdAt: Date;
  updatedAt: Date;
}

// 聯繫歷史模型
export interface ContactHistoryModel {
  id: string;
  businessCardId: string;
  contactDate: Date;
  contactMethod: ContactMethod;
  summary: string;
  nextFollowUpDate?: Date;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
}

// 聯繫方式枚舉
export enum ContactMethod {
  PHONE = 'PHONE',
  EMAIL = 'EMAIL',
  MEETING = 'MEETING',
  SOCIAL_MEDIA = 'SOCIAL_MEDIA',
  OTHER = 'OTHER'
}

// 行業模型
export interface IndustryModel {
  id: string;
  name: string;
  description?: string;
  parentId?: string;
  level: number;
  order: number;
  isActive: boolean;
  createdById: string;
  updatedById: string;
  createdAt: Date;
  updatedAt: Date;
}

// 法律諮詢註冊模型
export interface LegalConsultationRegistrationModel {
  id: string;
  clientName: string;
  phone: string;
  email?: string;
  consultationType: string;
  description: string;
  preferredDate?: Date;
  status: ConsultationStatus;
  assignedLawyerId?: string;
  notes?: string;
  createdById: string;
  updatedById: string;
  createdAt: Date;
  updatedAt: Date;
}

// 諮詢狀態枚舉
export enum ConsultationStatus {
  PENDING = 'PENDING',
  ASSIGNED = 'ASSIGNED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

// 信件註冊模型
export interface LetterRegistrationModel {
  id: string;
  referenceNumber: string;
  senderName: string;
  senderAddress: string;
  recipientName: string;
  recipientAddress: string;
  subject: string;
  content: string;
  receivedDate: Date;
  status: LetterStatus;
  assignedLawyerId?: string;
  notes?: string;
  createdById: string;
  updatedById: string;
  createdAt: Date;
  updatedAt: Date;
}

// 信件狀態枚舉
export enum LetterStatus {
  RECEIVED = 'RECEIVED',
  PROCESSING = 'PROCESSING',
  RESPONDED = 'RESPONDED',
  CLOSED = 'CLOSED'
}
