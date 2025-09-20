# 律師事務所管理系統 - 後端架構文檔

## �� 文檔概述

**文檔版本**: 1.0  
**最後更新**: 2025-01-27  
**適用範圍**: 後端開發、API 設計、數據庫結構  
**維護責任**: 開發團隊

---

## ��️ 系統架構概覽

### 技術棧
- **運行環境**: Node.js + Express + TypeScript
- **數據庫**: PostgreSQL + Prisma ORM
- **認證**: JWT Token
- **日誌**: Winston Logger
- **API 文檔**: Swagger/OpenAPI
- **測試**: Jest + Supertest

### 目錄結構
```markdown:backend/ARCHITECTURE_DOCUMENTATION.md
<code_block_to_apply_changes_from>
backend/
├── src/
│   ├── config/           # 配置文件
│   ├── controllers/      # 控制器層
│   ├── middleware/       # 中間件
│   ├── middlewares/      # 中間件（舊版本）
│   ├── routes/          # 路由定義
│   ├── services/        # 服務層
│   ├── types/           # TypeScript 類型定義
│   ├── utils/           # 工具函數
│   └── index.ts         # 應用入口
├── prisma/
│   ├── schema.prisma    # 數據庫模型
│   └── migrations/      # 數據庫遷移
└── uploads/             # 文件上傳目錄
```

---

## ️ 數據庫架構

### 核心模型關係圖
```
User (用戶)
├── Case (案件) - 創建者/律師/協作律師
├── Client (客戶) - 創建者/更新者
├── Document (文檔) - 上傳者
├── FinancialRecord (財務記錄) - 創建者/律師/更新者
├── Meeting (會議) - 創建者/參與者
├── Task (任務) - 分配者
└── WorkLog (工作記錄) - 記錄者

Case (案件)
├── CaseNote (案件筆記)
├── CaseWorkLog (案件工作記錄)
└── Document (相關文檔)

Client (客戶)
├── Case (相關案件)
├── Document (相關文檔)
└── FinancialRecord (財務記錄)
```

### 主要數據表結構

#### 1. User (用戶表)
```sql
model User {
  id                String    @id @default(uuid())
  username          String    @unique
  password          String
  name              String
  email             String?   @unique
  role              Role      @default(USER)
  isLawyer          Boolean   @default(false)
  lawyerId          String?   @unique
  commissionRate    Float?
  birthDate         DateTime?
  contactAddress    String?
  idNumber          String?
  idType            String?
  phoneNumbers      String[]
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt
  
  // 關聯關係
  createdCases      Case[]    @relation("CaseCreatedBy")
  cases             Case[]
  updatedCases      Case[]    @relation("CaseUpdatedBy")
  // ... 其他關聯
}
```

#### 2. Client (客戶表)
```sql
model Client {
  id               String    @id @default(uuid())
  name             String
  gender           String
  address          String?
  email            String?
  phone            String
  bankAccount      String?
  wechatId         String?
  wechatQrCode     String?
  idNumber         String    @unique
  birthDate        DateTime
  source           String
  memberNumber     Int       @unique @default(autoincrement())
  createdAt        DateTime  @default(now())
  updatedAt        DateTime  @updatedAt
  
  // 關聯關係
  cases            Case[]
  documents        Document[]
  financialRecords FinancialRecord[]
}
```

#### 3. Case (案件表)
```sql
model Case {
  id                    String      @id @default(uuid())
  name                  String
  caseNumber            String      @unique
  fileNumber            String
  status                CaseStatus  @default(ACTIVE)
  type                  CaseType
  lawyerId              String
  clientId              String
  opposingClient        String?
  isOpposingPartyExistingClient Boolean @default(false)
  intermediaryId        String?
  createdAt             DateTime    @default(now())
  updatedAt             DateTime    @updatedAt
  
  // 關聯關係
  lawyer                User        @relation("CaseLawyer", fields: [lawyerId], references: [id])
  client                Client      @relation(fields: [clientId], references: [id])
  intermediary          Intermediary? @relation(fields: [intermediaryId], references: [id])
}
```

---

##  API 架構

### API 基礎配置
- **基礎路徑**: `/api`
- **認證方式**: Bearer Token (JWT)
- **響應格式**: JSON
- **字符編碼**: UTF-8
- **請求限制**: 10MB

### 統一響應格式
```typescript
// 成功響應
{
  "success": true,
  "data": { ... },
  "message": "操作成功",
  "timestamp": "2025-01-27T10:00:00.000Z"
}

// 錯誤響應
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "錯誤描述",
    "details": { ... },
    "timestamp": "2025-01-27T10:00:00.000Z"
  }
}

// 分頁響應
{
  "users": [...],
  "total": 100,
  "page": 1,
  "limit": 10,
  "totalPages": 10
}
```

### API 端點分類

#### 1. 認證相關 (`/api/auth`)
```typescript
POST   /api/auth/login          # 用戶登入
POST   /api/auth/register       # 用戶註冊
POST   /api/auth/forgot-password # 忘記密碼
POST   /api/auth/reset-password # 重置密碼
```

#### 2. 用戶管理 (`/api/users`)
```typescript
GET    /api/users               # 獲取所有用戶 (管理員)
GET    /api/users/list          # 獲取用戶列表 (所有用戶)
GET    /api/users/:id           # 獲取單個用戶
POST   /api/users               # 創建新用戶
PUT    /api/users/:id           # 更新用戶
DELETE /api/users/:id           # 刪除用戶
GET    /api/users/lawyers       # 獲取律師列表
```

#### 3. 客戶管理 (`/api/clients`)
```typescript
GET    /api/clients             # 獲取客戶列表
GET    /api/clients/:id         # 獲取客戶詳情
POST   /api/clients             # 創建新客戶
PUT    /api/clients/:id         # 更新客戶
DELETE /api/clients/:id         # 刪除客戶
GET    /api/clients/search      # 搜索客戶
```

#### 4. 案件管理 (`/api/cases`)
```typescript
GET    /api/cases               # 獲取案件列表
GET    /api/cases/:id           # 獲取案件詳情
POST   /api/cases               # 創建新案件
PUT    /api/cases/:id           # 更新案件
DELETE /api/cases/:id           # 刪除案件
GET    /api/cases/:id/notes     # 獲取案件筆記
POST   /api/cases/:id/notes     # 創建案件筆記
```

#### 5. 財務管理 (`/api/financial`)
```typescript
GET    /api/financial           # 獲取財務記錄
GET    /api/financial/:id       # 獲取財務記錄詳情
POST   /api/financial           # 創建財務記錄
PUT    /api/financial/:id       # 更新財務記錄
DELETE /api/financial/:id       # 刪除財務記錄
GET    /api/financial/stats     # 獲取財務統計
```

---

##  控制器層架構

### 控制器職責
1. **請求驗證**: 驗證輸入參數
2. **權限檢查**: 檢查用戶權限
3. **業務調用**: 調用服務層處理業務邏輯
4. **響應處理**: 格式化響應數據
5. **錯誤處理**: 統一錯誤處理

### 控制器標準結構
```typescript
export const functionName = async (req: Request, res: Response) => {
  try {
    // 1. 參數驗證
    const { param1, param2 } = req.body;
    if (!param1) {
      return res.status(400).json({ message: '缺少必要參數' });
    }

    // 2. 權限檢查
    if (!req.user || req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: '權限不足' });
    }

    // 3. 業務邏輯處理
    const result = await businessLogic(param1, param2);

    // 4. 活動日誌記錄
    await createActivityLog({
      userId: req.user.id,
      action: 'CREATE',
      module: 'MODULE_NAME',
      description: '操作描述',
      status: 'SUCCESS'
    });

    // 5. 響應處理
    res.status(200).json({
      success: true,
      data: result,
      message: '操作成功'
    });

  } catch (error) {
    // 6. 錯誤處理
    console.error('操作失敗:', error);
    res.status(500).json({ 
      message: '操作失敗', 
      error: error instanceof Error ? error.message : '未知錯誤' 
    });
  }
};
```

---

##  服務層架構

### 服務層職責
1. **業務邏輯**: 實現具體的業務邏輯
2. **數據處理**: 處理和轉換數據
3. **事務管理**: 管理數據庫事務
4. **外部服務**: 調用外部 API 或服務

### 服務層標準結構
```typescript
export class ServiceName {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = prisma;
  }

  async create(data: CreateInput): Promise<Model> {
    try {
      // 業務邏輯驗證
      await this.validateData(data);

      // 數據庫操作
      const result = await this.prisma.model.create({ data });

      // 後續處理
      await this.postProcess(result);

      return result;
    } catch (error) {
      logger.error('Service error:', error);
      throw new Error(`Failed to create: ${error.message}`);
    }
  }

  async findById(id: string): Promise<Model | null> {
    try {
      return await this.prisma.model.findUnique({ where: { id } });
    } catch (error) {
      logger.error('Service error:', error);
      throw new Error(`Failed to find: ${error.message}`);
    }
  }

  // ... 其他方法
}

export const serviceInstance = new ServiceName();
```

---

## 🛡️ 中間件架構

### 核心中間件

#### 1. 認證中間件 (`auth.ts`)
```typescript
export const authenticateToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: '缺少認證令牌' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!);
    req.user = decoded as any;
    next();
  } catch (error) {
    return res.status(401).json({ message: '無效的認證令牌' });
  }
};
```

#### 2. 活動日誌中間件 (`activityLogMiddleware.ts`)
```typescript
export const logActivity = (action: LogAction, module: LogModule, description: string) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const originalSend = res.json;
    
    res.json = function(data) {
      // 記錄活動日誌
      createActivityLog({
        userId: req.user?.id || 'system',
        action,
        module,
        description,
        status: data.success ? 'SUCCESS' : 'FAILED'
      });
      
      return originalSend.call(this, data);
    };
    
    next();
  };
};
```

#### 3. 錯誤處理中間件 (`errorHandler.ts`)
```typescript
export const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err);

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code || 'CUSTOM_ERROR',
        message: err.message,
        details: err.details,
        timestamp: new Date().toISOString()
      }
    });
  }

  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: '內部服務器錯誤',
      timestamp: new Date().toISOString()
    }
  });
};
```

---

##  數據驗證架構

### 輸入驗證規則

#### 1. 用戶數據驗證
```typescript
// 用戶名驗證
const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
// 郵箱驗證
const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
// 密碼驗證
const passwordMinLength = 6;
// 身份證號驗證
const idNumberRegex = /^[a-zA-Z0-9]{8,12}$/;
```

#### 2. 客戶數據驗證
```typescript
// 姓名驗證
const nameMaxLength = 100;
// 電話驗證
const phoneRegex = /^[0-9+\-\s()]{8,20}$/;
// 地址驗證
const addressMaxLength = 500;
```

#### 3. 案件數據驗證
```typescript
// 案件名稱驗證
const caseNameMaxLength = 200;
// 案件編號驗證
const caseNumberRegex = /^[A-Z0-9-]{5,20}$/;
// 文件編號驗證
const fileNumberMaxLength = 100;
```

---

## 🔐 權限控制架構

### 角色定義
```typescript
enum Role {
  ADMIN = 'ADMIN',      // 管理員：完全權限
  LAWYER = 'LAWYER',    // 律師：案件和客戶管理權限
  STAFF = 'STAFF'       // 員工：基本查看權限
}
```

### 權限矩陣
| 功能模塊 | ADMIN | LAWYER | STAFF |
|---------|-------|--------|-------|
| 用戶管理 | ✅ 完全 | ❌ 無 | ❌ 無 |
| 客戶管理 | ✅ 完全 | ✅ 完全 | ✅ 查看 |
| 案件管理 | ✅ 完全 | ✅ 完全 | ✅ 查看 |
| 財務管理 | ✅ 完全 | ✅ 查看 | ❌ 無 |
| 系統配置 | ✅ 完全 | ❌ 無 | ❌ 無 |

### 權限檢查實現
```typescript
export const requireRole = (roles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: '權限不足' });
    }
    next();
  };
};

export const requireAdmin = requireRole([Role.ADMIN]);
export const requireLawyer = requireRole([Role.ADMIN, Role.LAWYER]);
export const requireStaff = requireRole([Role.ADMIN, Role.LAWYER, Role.STAFF]);
```

---

## 📝 日誌架構

### 日誌級別
- **ERROR**: 錯誤信息
- **WARN**: 警告信息
- **INFO**: 一般信息
- **DEBUG**: 調試信息

### 日誌配置
```typescript
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' })
  ]
});
```

### 活動日誌記錄
```typescript
interface ActivityLog {
  userId: string;
  action: LogAction;
  module: LogModule;
  description: string;
  status: LogStatus;
  timestamp: Date;
  ipAddress?: string;
  userAgent?: string;
}
```

---

##  測試架構

### 測試配置
```typescript
// jest.config.js
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.ts', '**/?(*.)+(spec|test).ts'],
  transform: { '^.+\\.ts$': 'ts-jest' },
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
    '!src/index.ts'
  ]
};
```

### 測試類型
1. **單元測試**: 測試單個函數或方法
2. **集成測試**: 測試 API 端點
3. **端到端測試**: 測試完整流程

---

##  部署架構

### 環境配置
```bash
# 開發環境
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://user:pass@localhost:5432/lawfirm_dev

# 生產環境
NODE_ENV=production
PORT=3000
DATABASE_URL=postgresql://user:pass@localhost:5432/lawfirm_prod
JWT_SECRET=your-secret-key
```

### 啟動腳本
```bash
# 開發模式
npm run dev

# 生產模式
npm start

# 測試模式
npm test
```

---

## 📋 開發規範

### 代碼風格
- **命名**: 使用駝峰命名法
- **函數**: 單一職責原則
- **註釋**: 複雜邏輯必須註釋
- **錯誤處理**: 統一使用 try-catch

### 提交規範
- **feat**: 新功能
- **fix**: 修復問題
- **docs**: 文檔更新
- **style**: 代碼格式
- **refactor**: 重構
- **test**: 測試相關

---

##  更新日誌

### 2025-01-27 - 文檔創建
- 創建完整的後端架構文檔
- 定義 API 結構和數據模型
- 制定開發規範和標準

---

## 📞 聯繫信息

**維護者**: 開發團隊  
**更新頻率**: 每次重大變更後更新  
**審核流程**: 代碼審查後更新文檔

---

*最後更新: 2025-01-27*  
*文檔版本: 1.0*
```

##  這份文檔的優勢

### 1. **解決 AI 記憶問題**
- 每次修改都有明確的參考
- 避免重複解釋架構
- 確保修改的一致性

### 2. **提高開發效率**
- 新開發者快速上手
- 減少架構理解時間
- 標準化開發流程

### 3. **維護代碼質量**
- 統一的開發規範
- 清晰的職責分工
- 標準化的錯誤處理

### 4. **便於團隊協作**
- 共享的技術標準
- 明確的接口定義
- 統一的命名規範

## 📝 使用建議

### 1. **定期更新**
- 每次重大變更後更新文檔
- 保持文檔與代碼同步
- 記錄重要的架構決策

### 2. **版本控制**
- 將文檔納入 Git 管理
- 記錄文檔變更歷史
- 標記文檔版本號

### 3. **團隊共享**
- 所有開發者都應該閱讀
- 新成員入職必讀
- 代碼審查時參考

您覺得這份文檔如何？需要我調整某些部分，或者添加其他內容嗎？
