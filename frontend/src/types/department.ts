/**
 * 部門相關的 TypeScript 類型定義（前端）
 * 與後端類型保持一致
 */

/**
 * 部門基本模型
 */
export interface DepartmentModel {
  id: string;
  name: string;
  code?: string;
  description?: string;
  parentId?: string;
  level: number;
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdById?: string;
  updatedById?: string;
}

/**
 * 部門樹狀結構模型
 */
export interface DepartmentTree extends DepartmentModel {
  children?: DepartmentTree[];
  userCount?: number;
  managerCount?: number;
  parent?: DepartmentModel;
  managers?: DepartmentManagerModel[];
}

/**
 * 創建部門的輸入
 */
export interface CreateDepartmentInput {
  name: string;
  code?: string;
  description?: string;
  parentId?: string;
  order?: number;
}

/**
 * 更新部門的輸入
 */
export interface UpdateDepartmentInput {
  name?: string;
  code?: string;
  description?: string;
  parentId?: string;
  order?: number;
  isActive?: boolean;
}

/**
 * 部門查詢參數
 */
export interface DepartmentQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  parentId?: string;
  isActive?: boolean;
  level?: number;
}

/**
 * 用戶-部門關聯模型
 */
export interface UserDepartmentModel {
  id: string;
  userId: string;
  departmentId: string;
  role?: string;
  isPrimary: boolean;
  joinedAt: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * 分配用戶到部門的輸入
 */
export interface AssignUserToDepartmentInput {
  userId: string;
  departmentId: string;
  role?: string;
  isPrimary?: boolean;
}

/**
 * 批量分配用戶到部門的輸入
 */
export interface BatchAssignUsersToDepartmentInput {
  userIds: string[];
  departmentId: string;
  role?: string;
  isPrimary?: boolean;
}

/**
 * 部門負責人模型
 */
export interface DepartmentManagerModel {
  id: string;
  userId: string;
  departmentId: string;
  title?: string;
  startDate: string;
  endDate?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * 設置部門負責人的輸入
 */
export interface SetDepartmentManagerInput {
  userId: string;
  departmentId: string;
  title?: string;
  startDate?: string;
}

/**
 * 部門權限模型
 */
export interface DepartmentPermissionModel {
  id: string;
  departmentId: string;
  permission: string;
  resource: string;
  action: string;
  isAllowed: boolean;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * 部門統計信息
 */
export interface DepartmentStats {
  totalDepartments: number;
  activeDepartments: number;
  inactiveDepartments: number;
  totalUsers: number;
  departmentsByLevel: {
    level: number;
    count: number;
  }[];
}

/**
 * 移動部門的輸入
 */
export interface MoveDepartmentInput {
  departmentId: string;
  newParentId?: string;
  newOrder?: number;
}

/**
 * 部門詳情（包含完整關聯信息）
 */
export interface DepartmentDetail extends DepartmentModel {
  parent?: DepartmentModel;
  children?: DepartmentModel[];
  users?: {
    id: string;
    username: string;
    name: string;
    email?: string;
    role: string;
    isPrimary: boolean;
    departmentRole?: string;
  }[];
  managers?: {
    id: string;
    userId: string;
    userName: string;
    title?: string;
    startDate: string;
    endDate?: string;
    isActive: boolean;
  }[];
  permissions?: DepartmentPermissionModel[];
  stats?: {
    userCount: number;
    subDepartmentCount: number;
    managerCount: number;
    documentCount: number;
  };
}

/**
 * 部門列表響應
 */
export interface DepartmentListResponse {
  departments: (DepartmentModel & {
    parent?: { id: string; name: string };
    userCount?: number;
    childrenCount?: number;
    managerCount?: number;
  })[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

/**
 * API 響應包裝類型
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    timestamp: string;
  };
  message?: string;
  timestamp: string;
}

