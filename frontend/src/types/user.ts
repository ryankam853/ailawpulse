export type Role = 'ADMIN' | 'LAWYER' | 'STAFF';

export interface UserDto {
  id: string;
  username: string;
  name: string;
  email: string | null;
  role: Role;
  isLawyer: boolean;
  lawyerId: string | null;
  createdAt: string; // ISO string when received via HTTP
  updatedAt: string;
}

// 統一的 API 響應格式
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: ApiError;
  message?: string;
  timestamp: string;
}

export interface ApiError {
  code: string;
  message: string;
  details?: any;
  timestamp: string;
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

// 用戶模型類型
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
  phoneNumbers?: string[];
  idNumber?: string;
  idType?: string;
  createdAt: Date;
  updatedAt: Date;
}

export enum UserRole {
  ADMIN = 'ADMIN',
  LAWYER = 'LAWYER',
  STAFF = 'STAFF'
}

// 創建用戶輸入類型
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

// 更新用戶輸入類型
export interface UpdateUserInput extends Partial<CreateUserInput> {
  password?: string;
}

// 用戶查詢參數類型
export interface UserQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  isLawyer?: boolean;
  isActive?: boolean;
}

// 用戶統計類型
export interface UserStats {
  total: number;
  admin: number;
  lawyer: number;
  staff: number;
  active: number;
  inactive: number;
}

// 表單用戶類型（用於表單顯示）
export interface UserFormData {
  username: string;
  password: string;
  name: string;
  email?: string;
  role: UserRole;
  isLawyer: boolean;
  birthDate?: string;
  contactAddress?: string;
  phoneNumbers?: string[];
  idNumber?: string;
  idType?: string;
}
