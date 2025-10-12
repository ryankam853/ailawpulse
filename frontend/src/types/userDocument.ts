// 用戶文件管理前端類型定義
export interface UserDocument {
  id: string;
  title: string;
  description?: string;
  type: string;
  fileName: string;
  filePath: string;
  fileSize: number;
  fileType: string;
  userId: string;
  uploadedById: string;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    name: string;
    username: string;
  };
  uploadedBy?: {
    id: string;
    name: string;
  };
}

export interface CreateUserDocumentInput {
  title: string;
  description?: string;
  type: string;
  userId: string;
  uploadedById: string;
  file: File;
}

export interface UpdateUserDocumentInput {
  title?: string;
  description?: string;
  type?: string;
}

export interface UserDocumentQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  type?: string;
  userId?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// 用戶文件類型選項
export const userDocumentTypeOptions = [
  { value: 'PERSONAL_ID', label: '身份證明', color: 'blue' },
  { value: 'EDUCATION', label: '學歷證書', color: 'green' },
  { value: 'PROFESSIONAL', label: '專業證照', color: 'orange' },
  { value: 'CONTRACT', label: '合約文件', color: 'purple' },
  { value: 'PAYROLL', label: '薪資相關', color: 'cyan' },
  { value: 'MEDICAL', label: '醫療記錄', color: 'red' },
  { value: 'OTHER', label: '其他文件', color: 'default' }
];

// API 響應類型
export interface UserDocumentResponse {
  success: boolean;
  data: {
    documents: UserDocument[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface SingleUserDocumentResponse {
  success: boolean;
  data: UserDocument;
}
