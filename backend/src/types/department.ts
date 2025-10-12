/**
 * Department 模型相關的 TypeScript 類型定義
 * 與 Prisma schema 保持一致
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
  createdAt: Date;
  updatedAt: Date;
  createdById?: string;
  updatedById?: string;
}

/**
 * 部門樹狀結構模型（包含子部門和統計信息）
 */
export interface DepartmentTree extends DepartmentModel {
  children?: DepartmentTree[];
  userCount?: number;
  managerCount?: number;
  parent?: DepartmentModel;
  managers?: DepartmentManagerModel[];
}

/**
 * 創建部門的輸入類型
 */
export interface CreateDepartmentInput {
  name: string;
  code?: string;
  description?: string;
  parentId?: string;
  order?: number;
}

/**
 * 更新部門的輸入類型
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
  joinedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * 創建用戶-部門關聯的輸入
 */
export interface CreateUserDepartmentInput {
  userId: string;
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
  startDate: Date;
  endDate?: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * 創建部門負責人的輸入
 */
export interface CreateDepartmentManagerInput {
  userId: string;
  departmentId: string;
  title?: string;
  startDate?: Date;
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
  createdAt: Date;
  updatedAt: Date;
}

/**
 * 創建部門權限的輸入
 */
export interface CreateDepartmentPermissionInput {
  departmentId: string;
  permission: string;
  resource: string;
  action: string;
  isAllowed?: boolean;
  description?: string;
}

/**
 * 部門文檔模型
 */
export interface DepartmentDocumentModel {
  id: string;
  departmentId: string;
  title: string;
  description?: string;
  fileName: string;
  filePath: string;
  fileSize: number;
  fileType: string;
  uploadedById: string;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * 創建部門文檔的輸入
 */
export interface CreateDepartmentDocumentInput {
  departmentId: string;
  title: string;
  description?: string;
  fileName: string;
  filePath: string;
  fileSize: number;
  fileType: string;
  uploadedById: string;
  isPublic?: boolean;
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
 * 批量分配用戶到部門的輸入
 */
export interface BatchAssignUsersToDepartmentInput {
  userIds: string[];
  departmentId: string;
  role?: string;
  isPrimary?: boolean;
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
    startDate: Date;
    endDate?: Date;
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

