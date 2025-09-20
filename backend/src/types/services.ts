// 服務層接口定義
import { 
  UserModel, 
  ClientModel, 
  CaseModel, 
  DocumentModel,
  FinancialRecordModel,
  MeetingModel,
  TaskModel,
  WorkLogModel,
  IntermediaryModel,
  ReserveModel,
  MonthlyFundModel,
  OperationalFundExpenseModel,
  PaymentInstallmentModel,
  SystemConfigModel,
  UserActivityLogModel,
  MessageModel,
  NotificationModel,
  KnowledgeCategoryModel,
  KnowledgeDocumentModel,
  KnowledgeTemplateModel,
  KnowledgeCaseModel,
  SoftwareRenewalModel,
  RoomModel,
  RoomBookingModel,
  RoomMaintenanceModel,
  LeaveRequestModel,
  LeaveApprovalExemptionModel,
  ScheduleModel,
  MacauHolidayModel,
  JudicialVacationModel,
  FixedExpenseModel,
  FixedExpensePaymentModel,
  VendorModel,
  EquipmentPurchaseModel,
  BusinessCardModel,
  ContactHistoryModel,
  IndustryModel,
  LegalConsultationRegistrationModel,
  LetterRegistrationModel
} from './database';

import { 
  PaginationParams, 
  SearchFilterParams, 
  PaginatedResponse 
} from './api';

// ==================== 用戶服務接口 ====================
export interface IUserService {
  createUser(data: CreateUserInput): Promise<UserModel>;
  getUserById(id: string): Promise<UserModel | null>;
  updateUser(id: string, data: UpdateUserInput): Promise<UserModel>;
  deleteUser(id: string): Promise<UserModel>;
  getAllUsers(params: UserQueryParams): Promise<PaginatedResponse<UserModel>>;
  getLawyers(): Promise<UserModel[]>;
  checkUserExists(username: string): Promise<boolean>;
  searchUsers(query: string): Promise<UserModel[]>;
  getUsersByRole(role: string): Promise<UserModel[]>;
  updateUserPassword(id: string, newPassword: string): Promise<boolean>;
  getUserStats(): Promise<UserStats>;
}

export interface CreateUserInput {
  username: string;
  password: string;
  name: string;
  email?: string;
  role: string;
  isLawyer?: boolean;
  birthDate?: Date;
  contactAddress?: string;
  phoneNumbers?: string[];
  idNumber?: string;
  idType?: string;
}

export interface UpdateUserInput extends Partial<CreateUserInput> {
  password?: string;
}

export interface UserQueryParams extends PaginationParams {
  role?: string;
  isLawyer?: boolean;
  search?: string;
  isActive?: boolean;
}

export interface UserStats {
  total: number;
  admin: number;
  lawyer: number;
  staff: number;
  active: number;
  inactive: number;
}

// ==================== 客戶服務接口 ====================
export interface IClientService {
  createClient(data: CreateClientInput): Promise<ClientModel>;
  getClientById(id: string): Promise<ClientModel | null>;
  updateClient(id: string, data: UpdateClientInput): Promise<ClientModel>;
  deleteClient(id: string): Promise<ClientModel>;
  getAllClients(params: ClientQueryParams): Promise<PaginatedResponse<ClientModel>>;
  searchClients(query: string): Promise<ClientModel[]>;
  getClientsBySource(source: string): Promise<ClientModel[]>;
  getClientStats(): Promise<ClientStats>;
  getClientGrowthData(months: number): Promise<ClientGrowthData[]>;
}

export interface CreateClientInput {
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
  memberNumber?: number;  // 可選，因為有 autoincrement 默認值
}

export interface UpdateClientInput extends Partial<CreateClientInput> {}

export interface ClientQueryParams extends PaginationParams {
  gender?: string;
  source?: string;
  search?: string;
  hasActiveCases?: boolean;
}

export interface ClientStats {
  total: number;
  male: number;
  female: number;
  bySource: Record<string, number>;
  activeCases: number;
  newThisMonth: number;
}

export interface ClientGrowthData {
  month: string;
  count: number;
  source: string;
}

// ==================== 案件服務接口 ====================
export interface ICaseService {
  createCase(data: CreateCaseInput): Promise<CaseModel>;
  getCaseById(id: string): Promise<CaseModel | null>;
  updateCase(id: string, data: UpdateCaseInput): Promise<CaseModel>;
  deleteCase(id: string): Promise<CaseModel>;
  getAllCases(params: CaseQueryParams): Promise<PaginatedResponse<CaseModel>>;
  searchCases(query: string): Promise<CaseModel[]>;
  getCasesByLawyer(lawyerId: string): Promise<CaseModel[]>;
  getCasesByClient(clientId: string): Promise<CaseModel[]>;
  getCaseStats(): Promise<CaseStats>;
  getCaseNotes(caseId: string): Promise<any[]>;
  addCaseNote(caseId: string, data: CreateCaseNoteInput): Promise<any>;
}

export interface CreateCaseInput {
  name: string;
  caseNumber: string;
  fileNumber: string;
  type: string;
  lawyerId: string;
  clientId: string;
  opposingParty?: string;
  isOpposingPartyExistingClient?: boolean;
  intermediaryId?: string;
  source: string;
  startDate: Date;
  description?: string;
}

export interface UpdateCaseInput extends Partial<CreateCaseInput> {
  status?: string;
  endDate?: Date;
}

export interface CaseQueryParams extends PaginationParams {
  status?: string;
  type?: string;
  lawyerId?: string;
  clientId?: string;
  search?: string;
}

export interface CreateCaseNoteInput {
  content: string;
  // CaseNote 模型中沒有 title 和 isPrivate 字段
}

export interface CaseStats {
  total: number;
  active: number;
  closed: number;
  pending: number;
  byType: Record<string, number>;
  byStatus: Record<string, number>;
}

// ==================== 文檔服務接口 ====================
export interface IDocumentService {
  uploadDocument(data: CreateDocumentInput, file: Express.Multer.File): Promise<DocumentModel>;
  getDocumentById(id: string): Promise<DocumentModel | null>;
  updateDocument(id: string, data: UpdateDocumentInput): Promise<DocumentModel>;
  deleteDocument(id: string): Promise<DocumentModel>;
  getAllDocuments(params: DocumentQueryParams): Promise<PaginatedResponse<DocumentModel>>;
  searchDocuments(query: string): Promise<DocumentModel[]>;
  getDocumentsByCase(caseId: string): Promise<DocumentModel[]>;
  getDocumentsByClient(clientId: string): Promise<DocumentModel[]>;
  downloadDocument(id: string): Promise<Buffer>;
  getDocumentStats(): Promise<DocumentStats>;
}

export interface CreateDocumentInput {
  title: string;
  description?: string;
  caseId?: string;
  clientId?: string;
  tags?: string[];
}

export interface UpdateDocumentInput extends Partial<CreateDocumentInput> {}

export interface DocumentQueryParams extends PaginationParams {
  caseId?: string;
  clientId?: string;
  fileType?: string;
  tags?: string[];
  search?: string;
}

export interface DocumentStats {
  total: number;
  byType: Record<string, number>;
  byCase: Record<string, number>;
  totalSize: number;
  uploadedToday: number;
}

// ==================== 財務記錄服務接口 ====================
export interface IFinancialRecordService {
  createFinancialRecord(data: CreateFinancialRecordInput): Promise<FinancialRecordModel>;
  getFinancialRecordById(id: string): Promise<FinancialRecordModel | null>;
  updateFinancialRecord(id: string, data: UpdateFinancialRecordInput): Promise<FinancialRecordModel>;
  deleteFinancialRecord(id: string): Promise<FinancialRecordModel>;
  getAllFinancialRecords(params: FinancialRecordQueryParams): Promise<PaginatedResponse<FinancialRecordModel>>;
  getFinancialRecordsByCase(caseId: string): Promise<FinancialRecordModel[]>;
  getFinancialRecordsByClient(clientId: string): Promise<FinancialRecordModel[]>;
  getFinancialStats(): Promise<FinancialStats>;
  getMonthlyFinancialReport(year: number, month: number): Promise<MonthlyFinancialReport>;
}

export interface CreateFinancialRecordInput {
  type: string;
  amount: number;
  description: string;
  date: Date;
  lawyerId?: string;
  clientId?: string;
  caseId?: string;
  intermediaryId?: string;
}

export interface UpdateFinancialRecordInput extends Partial<CreateFinancialRecordInput> {
  // 由於 Prisma schema 中沒有 status 字段，移除此字段
  // status?: string;
}

export interface FinancialRecordQueryParams extends PaginationParams {
  type?: string;
  // 由於 Prisma schema 中沒有 status 字段，移除此字段
  // status?: string;
  lawyerId?: string;
  clientId?: string;
  caseId?: string;
  dateRange?: {
    startDate: Date;
    endDate: Date;
  };
}

export interface FinancialStats {
  totalIncome: number;
  totalExpense: number;
  totalCommission: number;
  netProfit: number;
  byType: Record<string, number>;
  byMonth: Record<string, number>;
}

export interface MonthlyFinancialReport {
  year: number;
  month: number;
  income: number;
  expense: number;
  commission: number;
  netProfit: number;
  records: FinancialRecordModel[];
}
