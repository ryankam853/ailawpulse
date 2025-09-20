# 律師事務所管理系統 - 完整技術文檔

**版本**: v1.0.0  
**最後更新**: 2025-01-07  
**作者**: 開發團隊  
**專案狀態**: 生產就緒  
**文檔類型**: 技術說明書

---

## 📋 目錄

1. [專案概覽](#專案概覽)
2. [技術架構](#技術架構)
3. [專案結構](#專案結構)
4. [功能模組詳解](#功能模組詳解)
5. [模塊地址與 API 端點](#模塊地址與-api-端點)
6. [數據庫設計](#數據庫設計)
7. [核心技術特色](#核心技術特色)
8. [UI/UX 設計特色](#uiux-設計特色)
9. [安全機制](#安全機制)
10. [部署與維護](#部署與維護)
11. [開發工作流程](#開發工作流程)
12. [測試策略](#測試策略)
13. [故障排除](#故障排除)
14. [未來發展規劃](#未來發展規劃)
15. [附錄](#附錄)

---

## 🏢 專案概覽

### 系統簡介
這是一個完整的律師事務所管理系統，採用現代化的全端技術棧，提供案件管理、客戶管理、財務管理、時間管理等核心功能。

### 系統特色
- **完整的業務流程管理**: 從客戶接案到案件結案的完整流程
- **智能財務管理**: 自動化財務計算和審計追蹤
- **時間管理系統**: 工作時間追蹤和效率分析
- **文件管理**: 安全的文件上傳和管理
- **權限控制**: 基於角色的訪問控制
- **審計日誌**: 完整的操作歷史記錄

### 業務價值
- 💼 **審計完整性**: 完整的用戶操作歷史記錄，符合法務管理要求
- 🗑️ **空間優化**: 真正刪除用戶，避免資料庫空間浪費
- 🔄 **用戶管理**: 支援用戶名重用，提升系統靈活性
- 📊 **數據洞察**: 保留完整的操作日誌，支援系統分析和監控
- 🛡️ **合規性**: 符合資料保護和審計追蹤的業務需求

---

## 🏗️ 技術架構

### 前端技術棧
| 技術 | 版本 | 用途 |
|------|------|------|
| React | 18.2.0 | 前端框架 |
| TypeScript | 4.9.5 | 類型安全 |
| Ant Design | 5.26.0 | UI 組件庫 |
| React Router | 7.6.2 | 路由管理 |
| Styled Components | 6.1.18 | 樣式管理 |
| Chart.js | 4.4.9 | 圖表展示 |
| FullCalendar | 6.1.17 | 日曆組件 |
| Axios | 1.10.0 | HTTP 客戶端 |
| Redux Toolkit | 2.8.2 | 狀態管理 |

### 後端技術棧
| 技術 | 版本 | 用途 |
|------|------|------|
| Node.js | 18.x | 運行時環境 |
| Express.js | 4.18.3 | Web 框架 |
| TypeScript | 5.3.3 | 類型安全 |
| Prisma | 6.10.0 | ORM |
| PostgreSQL | 15.x | 資料庫 |
| JWT | 9.0.2 | 認證 |
| Multer | 1.4.5 | 文件上傳 |
| Winston | 3.12.0 | 日誌管理 |

### 開發工具
| 工具 | 用途 |
|------|------|
| Jest | 單元測試 |
| Cypress | E2E 測試 |
| ESLint | 代碼檢查 |
| Git | 版本控制 |
| Docker | 容器化 |

---

## 📁 專案結構

```
lawfirm3/
├── frontend/                 # React 前端應用
│   ├── src/
│   │   ├── pages/           # 頁面組件 (19個頁面)
│   │   ├── components/      # 可重用組件
│   │   │   ├── CaseFinancial/    # 案件財務組件
│   │   │   ├── TimeManagement/   # 時間管理組件
│   │   │   ├── ClientDocuments/  # 客戶文件組件
│   │   │   ├── CaseDocuments/    # 案件文件組件
│   │   │   └── CaseWorkLog/      # 工作日誌組件
│   │   ├── contexts/        # React Context
│   │   ├── hooks/           # 自定義 Hooks
│   │   ├── services/        # API 服務
│   │   ├── types/           # TypeScript 類型定義
│   │   ├── utils/           # 工具函數
│   │   ├── styles/          # 樣式文件
│   │   └── assets/          # 靜態資源
│   ├── public/              # 靜態資源
│   └── build/               # 構建產物
├── backend/                  # Node.js 後端應用
│   ├── src/
│   │   ├── controllers/     # 控制器層 (25個控制器)
│   │   ├── routes/          # 路由定義 (25個路由)
│   │   ├── services/        # 業務邏輯層
│   │   ├── middleware/      # 中間件
│   │   ├── utils/           # 工具函數
│   │   ├── types/           # 類型定義
│   │   ├── config/          # 配置文件
│   │   └── scripts/         # 腳本文件 (41個腳本)
│   ├── prisma/              # 資料庫 Schema
│   │   ├── migrations/      # 資料庫遷移 (35個遷移)
│   │   └── schema.prisma    # 資料庫模型定義
│   ├── uploads/             # 文件上傳目錄
│   └── logs/                # 日誌文件
├── cypress/                 # E2E 測試
│   └── e2e/                 # 端到端測試
└── docs/                    # 文檔目錄
```

---

## 🎯 功能模組詳解

### 1. 用戶認證與權限管理

#### 登入頁面 (`/login`)
- **功能**: 用戶登入、密碼顯示/隱藏、忘記密碼
- **技術**: JWT 認證、密碼加密 (bcrypt)
- **權限**: 所有用戶可訪問
- **特色**: 金屬質感背景設計

#### 用戶管理 (`/users`) - 管理員專用
- **功能**: 用戶 CRUD、角色管理、律師設定
- **權限**: 僅管理員可訪問
- **特色**: 軟刪除功能、活動日誌追蹤

### 2. 案件管理系統

#### 案件列表 (`/cases`)
- **功能**: 
  - 案件 CRUD 操作
  - 高級搜尋和篩選
  - 案件狀態管理
  - 律師分配
  - 客戶關聯
- **特色**: 
  - 支持中文姓名模糊匹配
  - 英文姓名精確匹配
  - 案件進度追蹤
  - 文件管理整合

#### 案件詳情 (`/cases/:id`)
- **功能**:
  - 案件基本信息
  - 財務記錄
  - 工作日誌
  - 文件管理
  - 會議記錄
- **子模組**:
  - 案件財務 (`CaseFinancial/`)
  - 案件文件 (`CaseDocuments/`)
  - 工作日誌 (`CaseWorkLog/`)

### 3. 客戶管理系統

#### 客戶管理 (`/clients`)
- **功能**:
  - 客戶 CRUD 操作
  - 客戶搜尋和篩選
  - 客戶案件關聯
  - 客戶文件管理
- **特色**:
  - 智能姓名匹配
  - 重複客戶檢測
  - 客戶編號自動生成
  - 客戶來源追蹤

### 4. 財務管理系統

#### 財務管理 (`/financial`)
- **功能**:
  - 收入/支出記錄
  - 財務報表
  - 費用分類
  - 律師佣金計算
- **特色**:
  - 多維度財務分析
  - 圖表視覺化
  - 財務審計追蹤

#### 月費管理 (`/monthly-funds`)
- **功能**:
  - 月費計算
  - 費用分配
  - 審核流程
  - 報表生成

### 5. 時間管理系統

#### 時間管理 (`/time-management`)
- **功能**:
  - 工作時間記錄
  - 時間統計
  - 工作效率分析
- **特色**:
  - 日曆視圖
  - 時間追蹤
  - 報告生成

### 6. 假期管理系統

#### 澳門假期 (`/holidays`)
- **功能**:
  - 澳門法定假期管理
  - 假期類型分類
  - 假期查詢

#### 司法假期 (`/judicial-vacations`)
- **功能**:
  - 司法假期管理
  - 法院假期設定
  - 案件期限計算

### 7. 中介管理系統

#### 中介管理 (`/intermediaries`)
- **功能**:
  - 中介機構管理
  - 中介費用記錄
  - 中介關係追蹤

### 8. 系統管理

#### 系統配置 (`/system-configs`) - 管理員專用
- **功能**:
  - 系統參數設定
  - 業務規則配置
  - 系統維護

#### 活動日誌 (`/activity-logs`) - 管理員專用
- **功能**:
  - 用戶操作追蹤
  - 系統活動記錄
  - 審計日誌
- **特色**:
  - 完整的操作歷史
  - 用戶行為分析
  - 安全監控

#### 請假管理 (`/leave-requests`, `/leave-approval`, `/leave-exemptions`)

**功能描述**: 完整的請假申請、審批和免審批管理系統

**主要功能**:
- 請假申請提交和管理
- 管理員審批流程
- 免審批用戶管理
- 時間衝突檢測
- 請假統計和報表

**API 端點**:
```
POST   /api/leave-requests                    # 創建請假申請
GET    /api/leave-requests                    # 獲取請假申請列表
GET    /api/leave-requests/pending            # 獲取待審批申請
GET    /api/leave-requests/stats              # 獲取請假統計
PUT    /api/leave-requests/:id/approve        # 審批請假申請
PUT    /api/leave-requests/:id/force-approve  # 強制批准（忽略衝突）
PUT    /api/leave-requests/:id/cancel         # 取消請假申請
POST   /api/leave-requests/check-conflicts    # 檢測時間衝突

# 免審批用戶管理
GET    /api/leave-requests/exemptions         # 獲取免審批用戶列表
POST   /api/leave-requests/exemptions         # 添加免審批用戶
DELETE /api/leave-requests/exemptions/:userId # 移除免審批用戶
GET    /api/leave-requests/exemptions/:userId # 檢查用戶免審批狀態
```

**免審批機制實現**:

1. **數據庫設計**:
   ```sql
   -- 免審批用戶表
   CREATE TABLE "leave_approval_exemptions" (
       "id" TEXT NOT NULL,
       "userId" TEXT NOT NULL,
       "reason" TEXT,  -- 免審批原因
       "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
       "updatedAt" TIMESTAMP(3) NOT NULL,
       CONSTRAINT "leave_approval_exemptions_pkey" PRIMARY KEY ("id")
   );
   ```

2. **核心邏輯**:
   - 請假申請創建時自動檢查用戶是否為免審批用戶
   - 免審批用戶的申請直接設置為 `APPROVED` 狀態
   - 自動創建對應的日程記錄
   - 仍會進行時間衝突檢測

3. **管理界面**:
   - 免審批用戶列表查看
   - 添加/移除免審批用戶
   - 權限控制（僅管理員可操作）
   - 操作日誌記錄

**前端路由**:
- `/leave-requests` - 請假申請管理
- `/leave-approval` - 請假審批（管理員專用）
- `/leave-exemptions` - 免審批用戶管理（管理員專用）

---

## 🌐 模塊地址與 API 端點

### 系統概覽

**基礎 URL**: `http://localhost:3000`  
**API 基礎路徑**: `http://localhost:3000/api`  
**前端應用**: `http://localhost:3000` (React 應用)  
**API 文檔**: `http://localhost:3000/api-docs` (Swagger UI)

### 完整 API 端點對照表

| 模塊 | 前端路由 | API 端點 | 控制器 | 主要功能 |
|------|----------|----------|--------|----------|
| 認證 | `/login` | `/api/auth/*` | `authController` | 用戶登入、註冊 |
| 用戶管理 | `/users` | `/api/users/*` | `userController` | 用戶 CRUD、角色管理 |
| 案件管理 | `/cases` | `/api/cases/*` | `caseController` | 案件 CRUD、搜尋 |
| 案件詳情 | `/cases/:id` | `/api/cases/:id/*` | `caseController` | 案件詳情、財務、文件 |
| 客戶管理 | `/clients` | `/api/clients/*` | `clientController` | 客戶 CRUD、搜尋 |
| 財務管理 | `/financial` | `/api/financial/*` | `financialController` | 財務記錄、報表 |
| 月費管理 | `/monthly-funds` | `/api/monthly-funds/*` | `monthlyFundController` | 月費計算、審核 |
| 時間管理 | `/time-management` | `/api/work-logs/*` | `workLogController` | 工作時間記錄 |
| 日程管理 | `/schedules` | `/api/schedules/*` | `scheduleController` | 日程安排 |
| 澳門假期 | `/holidays` | `/api/macau-holidays/*` | `macauHolidayController` | 假期管理 |
| 司法假期 | `/judicial-vacations` | `/api/judicial-vacations/*` | `judicialVacationController` | 司法假期 |
| 中介管理 | `/intermediaries` | `/api/intermediaries/*` | `intermediaryController` | 中介機構 |
| 費用管理 | `/expenses` | `/api/expenses/*` | `expenseController` | 費用記錄 |
| 營運費用 | - | `/api/operational-fund-expenses/*` | `operationalFundExpenseController` | 營運費用 |
| 文件管理 | - | `/api/documents/*` | `documentController` | 文件上傳、下載 |
| 任務管理 | - | `/api/tasks/*` | `taskController` | 任務分配 |
| 會議管理 | - | `/api/meetings/*` | `meetingController` | 會議安排 |
| 預留金 | - | `/api/reserves/*` | `reserveController` | 預留金管理 |
| 系統配置 | `/system-configs` | `/api/system-configs/*` | `systemConfigController` | 系統參數 |
| 活動日誌 | `/activity-logs` | `/api/activity-logs/*` | `activityLogController` | 審計日誌 |
| 儀表板 | `/dashboard` | `/api/dashboard/*` | `dashboardController` | 統計數據 |

### 詳細 API 端點

#### 1. 認證模塊
```
POST   /api/auth/login          # 用戶登入
POST   /api/auth/register       # 用戶註冊
GET    /api/auth/me            # 獲取當前用戶信息
POST   /api/auth/logout        # 用戶登出
POST   /api/auth/forgot-password # 忘記密碼
POST   /api/auth/reset-password  # 重置密碼
```

#### 2. 用戶管理
```
GET    /api/users              # 獲取用戶列表
POST   /api/users              # 創建用戶
GET    /api/users/:id          # 獲取用戶詳情
PUT    /api/users/:id          # 更新用戶
DELETE /api/users/:id          # 刪除用戶
GET    /api/users/lawyers      # 獲取律師列表
```

#### 3. 案件管理
```
GET    /api/cases              # 獲取案件列表
POST   /api/cases              # 創建案件
GET    /api/cases/:id          # 獲取案件詳情
PUT    /api/cases/:id          # 更新案件
DELETE /api/cases/:id          # 刪除案件
GET    /api/cases/search       # 搜尋案件
GET    /api/cases/:id/notes    # 獲取案件備註
POST   /api/cases/:id/notes    # 創建案件備註
GET    /api/cases/:id/financial # 獲取案件財務記錄
GET    /api/cases/:id/documents # 獲取案件文件
GET    /api/cases/:id/work-logs # 獲取案件工作日誌
```

#### 4. 客戶管理
```
GET    /api/clients            # 獲取客戶列表
POST   /api/clients            # 創建客戶
GET    /api/clients/:id        # 獲取客戶詳情
PUT    /api/clients/:id        # 更新客戶
DELETE /api/clients/:id        # 刪除客戶
GET    /api/clients/search     # 搜尋客戶
GET    /api/clients/check-name # 檢查客戶姓名衝突
GET    /api/clients/:id/cases  # 獲取客戶相關案件
GET    /api/clients/:id/documents # 獲取客戶文件
```

#### 5. 財務管理
```
GET    /api/financial          # 獲取財務記錄
POST   /api/financial          # 創建財務記錄
GET    /api/financial/:id      # 獲取財務記錄詳情
PUT    /api/financial/:id      # 更新財務記錄
DELETE /api/financial/:id      # 刪除財務記錄
GET    /api/financial/reports  # 獲取財務報表
GET    /api/financial/statistics # 獲取財務統計
```

#### 6. 月費管理
```
GET    /api/monthly-funds      # 獲取月費記錄
POST   /api/monthly-funds      # 創建月費記錄
GET    /api/monthly-funds/:id  # 獲取月費詳情
PUT    /api/monthly-funds/:id  # 更新月費記錄
DELETE /api/monthly-funds/:id  # 刪除月費記錄
POST   /api/monthly-funds/:id/calculate # 計算月費
POST   /api/monthly-funds/:id/approve   # 審核月費
```

#### 7. 時間管理
```
GET    /api/work-logs          # 獲取工作日誌
POST   /api/work-logs          # 創建工作日誌
GET    /api/work-logs/:id      # 獲取工作日誌詳情
PUT    /api/work-logs/:id      # 更新工作日誌
DELETE /api/work-logs/:id      # 刪除工作日誌
GET    /api/work-logs/reports  # 獲取工作報告
```

#### 8. 日程管理
```
GET    /api/schedules          # 獲取日程列表
POST   /api/schedules          # 創建日程
GET    /api/schedules/:id      # 獲取日程詳情
PUT    /api/schedules/:id      # 更新日程
DELETE /api/schedules/:id      # 刪除日程
GET    /api/schedules/calendar # 獲取日曆視圖
```

#### 9. 假期管理
```
GET    /api/macau-holidays     # 獲取澳門假期
POST   /api/macau-holidays     # 創建澳門假期
GET    /api/macau-holidays/:id # 獲取假期詳情
PUT    /api/macau-holidays/:id # 更新假期
DELETE /api/macau-holidays/:id # 刪除假期

GET    /api/judicial-vacations # 獲取司法假期
POST   /api/judicial-vacations # 創建司法假期
GET    /api/judicial-vacations/:id # 獲取假期詳情
PUT    /api/judicial-vacations/:id # 更新假期
DELETE /api/judicial-vacations/:id # 刪除假期
```

#### 10. 中介管理
```
GET    /api/intermediaries     # 獲取中介列表
POST   /api/intermediaries     # 創建中介
GET    /api/intermediaries/:id # 獲取中介詳情
PUT    /api/intermediaries/:id # 更新中介
DELETE /api/intermediaries/:id # 刪除中介
```

#### 11. 費用管理
```
GET    /api/expenses           # 獲取費用列表
POST   /api/expenses           # 創建費用
GET    /api/expenses/:id       # 獲取費用詳情
PUT    /api/expenses/:id       # 更新費用
DELETE /api/expenses/:id       # 刪除費用

GET    /api/operational-fund-expenses # 獲取營運費用
POST   /api/operational-fund-expenses # 創建營運費用
GET    /api/operational-fund-expenses/:id # 獲取費用詳情
PUT    /api/operational-fund-expenses/:id # 更新費用
DELETE /api/operational-fund-expenses/:id # 刪除費用
POST   /api/operational-fund-expenses/:id/approve # 審核費用
```

#### 12. 文件管理
```
GET    /api/documents          # 獲取文件列表
POST   /api/documents          # 上傳文件
GET    /api/documents/:id      # 獲取文件詳情
PUT    /api/documents/:id      # 更新文件信息
DELETE /api/documents/:id      # 刪除文件
GET    /api/documents/:id/download # 下載文件
GET    /api/documents/search   # 搜尋文件
```

#### 13. 任務管理
```
GET    /api/tasks              # 獲取任務列表
POST   /api/tasks              # 創建任務
GET    /api/tasks/:id          # 獲取任務詳情
PUT    /api/tasks/:id          # 更新任務
DELETE /api/tasks/:id          # 刪除任務
```

#### 14. 會議管理
```
GET    /api/meetings           # 獲取會議列表
POST   /api/meetings           # 創建會議
GET    /api/meetings/:id       # 獲取會議詳情
PUT    /api/meetings/:id       # 更新會議
DELETE /api/meetings/:id       # 刪除會議
```

#### 15. 預留金管理
```
GET    /api/reserves           # 獲取預留金列表
POST   /api/reserves           # 創建預留金
GET    /api/reserves/:id       # 獲取預留金詳情
PUT    /api/reserves/:id       # 更新預留金
DELETE /api/reserves/:id       # 刪除預留金
GET    /api/reserves/:id/transactions # 獲取預留金交易記錄
POST   /api/reserves/:id/transactions # 創建預留金交易
```

#### 16. 系統管理
```
GET    /api/system-configs     # 獲取系統配置
POST   /api/system-configs     # 創建系統配置
GET    /api/system-configs/:id # 獲取配置詳情
PUT    /api/system-configs/:id # 更新系統配置
DELETE /api/system-configs/:id # 刪除系統配置

GET    /api/activity-logs      # 獲取活動日誌
GET    /api/activity-logs/:id  # 獲取日誌詳情
DELETE /api/activity-logs/:id  # 刪除日誌
```

#### 17. 儀表板
```
GET    /api/dashboard          # 獲取儀表板數據
GET    /api/dashboard/statistics # 獲取統計數據
GET    /api/dashboard/recent-activities # 獲取最近活動
GET    /api/dashboard/todo-list # 獲取待辦事項
```

#### 18. 其他功能
```
GET    /api/announcements      # 獲取公告列表
POST   /api/announcements      # 創建公告
GET    /api/announcements/:id  # 獲取公告詳情
PUT    /api/announcements/:id  # 更新公告
DELETE /api/announcements/:id  # 刪除公告

GET    /api/notifications      # 獲取通知列表
POST   /api/notifications      # 創建通知
GET    /api/notifications/:id  # 獲取通知詳情
PUT    /api/notifications/:id  # 更新通知
DELETE /api/notifications/:id  # 刪除通知

GET    /api/shareholders       # 獲取股東列表
POST   /api/shareholders       # 創建股東
GET    /api/shareholders/:id   # 獲取股東詳情
PUT    /api/shareholders/:id   # 更新股東
DELETE /api/shareholders/:id   # 刪除股東
```

---

## 🗄️ 數據庫設計

### 核心實體模型

#### 1. 用戶管理 (User)
```sql
model User {
  id: String @id @default(uuid())
  username: String @unique
  password: String
  name: String
  email: String? @unique
  role: Role @default(USER)
  isLawyer: Boolean @default(false)
  lawyerId: String? @unique
  commissionRate: Float?
  birthDate: DateTime?
  contactAddress: String?
  idNumber: String?
  idType: String?
  phoneNumbers: String[]
  createdAt: DateTime @default(now())
  updatedAt: DateTime @updatedAt
}
```

#### 2. 客戶管理 (Client)
```sql
model Client {
  id: String @id @default(uuid())
  name: String
  gender: String
  address: String?
  email: String?
  phone: String
  bankAccount: String?
  wechatId: String?
  idNumber: String @unique
  birthDate: DateTime
  source: String
  memberNumber: Int @unique @default(autoincrement())
  createdById: String?
  updatedById: String?
  createdAt: DateTime @default(now())
  updatedAt: DateTime @updatedAt
}
```

#### 3. 案件管理 (Case)
```sql
model Case {
  id: String @id @default(uuid())
  name: String
  caseNumber: String @unique
  fileNumber: String
  status: CaseStatus @default(ACTIVE)
  type: CaseType
  lawyerId: String
  clientId: String
  opposingParty: String?
  isOpposingPartyExistingClient: Boolean @default(false)
  externalLawyers: String[]
  intermediaryId: String?
  createdById: String?
  updatedById: String?
  startDate: DateTime
  expectedEndDate: DateTime?
  actualEndDate: DateTime?
  court: String?
  judge: String?
  description: String?
  priority: CasePriority @default(MEDIUM)
  source: CaseSource @default(WALK_IN)
  totalFee: Float?
  paidAmount: Float?
  createdAt: DateTime @default(now())
  updatedAt: DateTime @updatedAt
}
```

#### 4. 財務管理 (FinancialRecord)
```sql
model FinancialRecord {
  id: String @id @default(uuid())
  type: FinancialType
  amount: Float
  description: String
  date: DateTime
  caseId: String?
  clientId: String?
  lawyerId: String?
  commissionAmount: Float?
  commissionRate: Float?
  intermediaryId: String?
  isCommission: Boolean @default(false)
  sourceRecordId: String?
  isFromReserve: Boolean @default(false)
  reserveId: String?
  hasInstallments: Boolean @default(false)
  createdById: String?
  updatedById: String?
  createdAt: DateTime @default(now())
  updatedAt: DateTime @updatedAt
}
```

### 數據表完整列表

| 模塊 | 數據表名稱 | 主要功能 | 記錄數 |
|------|------------|----------|--------|
| 用戶管理 | `users` | 用戶信息、權限管理 | ~50 |
| 客戶管理 | `clients` | 客戶資料管理 | ~500 |
| 案件管理 | `cases` | 案件信息管理 | ~200 |
| 案件備註 | `case_notes` | 案件備註記錄 | ~1000 |
| 財務記錄 | `financial_records` | 財務收支記錄 | ~2000 |
| 月費管理 | `monthly_funds` | 月費計算管理 | ~24 |
| 營運費用 | `operational_fund_expenses` | 營運費用記錄 | ~500 |
| 付款分期 | `payment_installments` | 分期付款管理 | ~100 |
| 工作日誌 | `work_logs` | 工作時間記錄 | ~5000 |
| 日程管理 | `schedules` | 日程安排管理 | ~300 |
| 澳門假期 | `macau_holidays` | 澳門法定假期 | ~20 |
| 司法假期 | `judicial_vacations` | 司法假期管理 | ~10 |
| 中介管理 | `intermediaries` | 中介機構管理 | ~50 |
| 文件管理 | `documents` | 文件上傳管理 | ~1000 |
| 任務管理 | `tasks` | 任務分配管理 | ~200 |
| 會議管理 | `meetings` | 會議安排管理 | ~100 |
| 預留金 | `reserves` | 預留金管理 | ~100 |
| 預留金交易 | `reserve_transactions` | 預留金交易記錄 | ~500 |
| 系統配置 | `system_configs` | 系統參數配置 | ~100 |
| 活動日誌 | `user_activity_logs` | 用戶操作日誌 | ~10000 |
| 公告管理 | `announcements` | 系統公告 | ~50 |
| 通知管理 | `notifications` | 系統通知 | ~200 |
| 股東管理 | `shareholders` | 股東信息管理 | ~10 |
| 消息管理 | `messages` | 內部消息 | ~100 |

### 枚舉類型

#### 角色權限
```sql
enum Role {
  ADMIN    # 管理員
  STAFF    # 員工
  USER     # 一般用戶
}
```

#### 案件狀態
```sql
enum CaseStatus {
  ACTIVE        # 進行中
  ARCHIVED      # 已歸檔
  CLOSED        # 已結案
  PENDING       # 待處理
  IN_PROGRESS   # 處理中
  ON_HOLD       # 暫停
}
```

#### 案件類型
```sql
enum CaseType {
  CIVIL                     # 民事
  CRIMINAL                  # 刑事
  ADMINISTRATIVE           # 行政
  OTHER                    # 其他
  CORPORATE                # 公司
  FAMILY                   # 家事
  INTELLECTUAL_PROPERTY    # 知識產權
  LABOR                    # 勞動
}
```

#### 財務類型
```sql
enum FinancialType {
  INCOME   # 收入
  EXPENSE  # 支出
}
```

#### 日誌操作
```sql
enum LogAction {
  LOGIN           # 登入
  LOGOUT          # 登出
  CREATE          # 創建
  UPDATE          # 更新
  DELETE          # 刪除
  UPLOAD          # 上傳
  DOWNLOAD        # 下載
  APPROVE         # 審核
  REJECT          # 拒絕
  PAYMENT         # 付款
  EXPORT          # 匯出
  IMPORT          # 匯入
  RESET_PASSWORD  # 重置密碼
  CHANGE_ROLE     # 變更角色
  SYSTEM_CONFIG   # 系統配置
}
```

#### 日誌模塊
```sql
enum LogModule {
  AUTH            # 認證
  USER            # 用戶
  CLIENT          # 客戶
  CASE            # 案件
  TASK            # 任務
  DOCUMENT        # 文件
  MEETING         # 會議
  FINANCIAL       # 財務
  RESERVE         # 預留金
  SCHEDULE        # 日程
  SYSTEM_CONFIG   # 系統配置
  MONTHLY_FUND    # 月費
  HOLIDAY         # 假期
  ANNOUNCEMENT    # 公告
  NOTIFICATION    # 通知
  INTERMEDIARY    # 中介
}
```

---

## 🔧 核心技術特色

### 1. 智能姓名匹配系統
```typescript
// 中文姓名匹配：包含即匹配
if (input.includes('中文字符')) {
  return name.includes(input);
}

// 英文姓名匹配：精確匹配規則
// 1. 必須輸入到第二個空格之前
// 2. 第二個單字必須完全匹配
// 3. 最後一個單字允許部分比對
```

### 2. 軟刪除功能
- **真正的刪除**: 用戶被真正刪除，釋放資料庫空間
- **保留審計信息**: 日誌記錄完整保留，包含用戶信息快照
- **用戶名重用**: 可以重新使用已刪除用戶的用戶名和郵箱

### 3. 文件管理系統
- **多格式支持**: PDF、DOCX、JPG、PNG 等
- **安全上傳**: 文件大小限制、類型驗證
- **分類管理**: 按案件、客戶、類型分類
- **版本控制**: 文件更新歷史追蹤

### 4. 財務審計系統
- **完整追蹤**: 所有財務操作都有審計記錄
- **權限控制**: 不同角色有不同的財務操作權限
- **數據完整性**: 財務數據的完整性和一致性保證

---

## 🎨 UI/UX 設計特色

### 1. 金屬質感設計
```typescript
// 主題配置
export const theme = {
  effects: {
    metalGradient: 'linear-gradient(135deg, #2c3e50 0%, #34495e 100%)',
    chromeGradient: 'linear-gradient(135deg, #ecf0f1 0%, #bdc3c7 100%)'
  },
  shadows: {
    metal: '0 8px 32px rgba(0, 0, 0, 0.3)'
  }
};
```

### 2. 響應式設計
- **移動端適配**: 支持手機和平板設備
- **桌面端優化**: 大螢幕顯示優化
- **組件自適應**: 所有組件都支持響應式佈局

### 3. 用戶體驗優化
- **載入狀態**: 所有異步操作都有載入指示
- **錯誤處理**: 友好的錯誤提示和恢復機制
- **操作反饋**: 即時的操作結果反饋

---

## 🔐 安全機制

### 1. 認證與授權
- **JWT Token**: 無狀態認證
- **角色權限**: 基於角色的訪問控制 (RBAC)
- **會話管理**: 安全的會話處理

### 2. 數據安全
- **密碼加密**: bcrypt 加密存儲
- **SQL 注入防護**: Prisma ORM 自動防護
- **XSS 防護**: 輸入驗證和輸出轉義

### 3. 文件安全
- **文件類型驗證**: 嚴格的文件類型檢查
- **大小限制**: 文件上傳大小限制
- **路徑安全**: 防止路徑遍歷攻擊

### 4. 權限控制
- **ADMIN**: 所有功能權限
- **STAFF**: 大部分功能權限，無系統管理權限
- **USER**: 基本功能權限

### 5. 特殊權限頁面
- `/users` - 僅管理員可訪問
- `/system-configs` - 僅管理員可訪問
- `/activity-logs` - 僅管理員可訪問
- `/monthly-funds` - 僅管理員可訪問

---

## 🚀 部署與維護

### 1. 開發環境
```bash
# 後端開發
cd backend
npm run dev

# 前端開發
cd frontend
npm start
```

### 2. 生產部署
- **Docker 容器化**: 支持容器化部署
- **QNAP NAS 部署**: 專為 NAS 環境優化
- **環境配置**: 支持多環境配置

### 3. 監控與維護
- **日誌系統**: Winston 日誌記錄
- **錯誤追蹤**: 完整的錯誤處理機制
- **性能監控**: 系統性能監控

### 4. QNAP NAS 部署步驟

#### 準備工作
1. 確保 QNAP NAS 具備 Container Station 或 Node.js 應用程式
2. 創建應用目錄：`mkdir -p /share/Container/lawfirm-app`

#### 部署流程
1. **上傳文件**: 將部署包上傳到 NAS
2. **安裝依賴**: 執行 `install.bat`
3. **啟動應用**: 執行 `start.bat`
4. **訪問應用**: `http://your-nas-ip:3000`

#### 環境配置
```env
NODE_ENV=production
PORT=3000
DATABASE_URL=your_production_database_url
JWT_SECRET=your_production_jwt_secret
CORS_ORIGIN=http://your-qnap-nas-ip:3001
```

---

## 🔄 開發工作流程

### 1. 功能開發流程
1. **需求分析**: 明確功能需求
2. **數據庫設計**: 更新 Prisma Schema
3. **後端開發**: 實現 API 接口
4. **前端開發**: 實現用戶界面
5. **測試驗證**: 單元測試和整合測試
6. **部署上線**: 部署到測試/生產環境

### 2. 代碼質量保證
- **TypeScript**: 嚴格類型檢查
- **ESLint**: 代碼風格檢查
- **測試覆蓋**: 完整的測試覆蓋
- **代碼審查**: 代碼審查流程

---

## 🧪 測試策略

### 1. 測試類型
- **單元測試**: Jest + TypeScript
- **API 測試**: Supertest
- **E2E 測試**: Cypress
- **前端測試**: React Testing Library

### 2. 測試覆蓋
- **後端 API**: 所有 RESTful 端點
- **前端組件**: 關鍵用戶界面組件
- **業務邏輯**: 核心業務功能
- **數據庫操作**: Prisma 查詢和遷移

### 3. 測試執行
```bash
# 後端測試
cd backend
npm test

# 前端測試
cd frontend
npm test

# E2E 測試
npx cypress run
```

---

## 🔧 故障排除

### 1. 常見問題

#### TypeScript 編譯錯誤
- **問題**: `req.user` 可能為 undefined
- **解決**: 使用 `AuthenticatedRequest` 類型
- **修復腳本**: `fix-ts-errors.ps1`

#### 資料庫連接問題
- **檢查**: DATABASE_URL 環境變數
- **解決**: 確保資料庫服務運行
- **遷移**: 執行 `npx prisma migrate deploy`

#### 文件上傳失敗
- **檢查**: uploads 目錄權限
- **解決**: 確保目錄可寫入
- **配置**: 檢查文件大小限制

### 2. 性能優化
- **資料庫索引**: 為常用查詢添加索引
- **緩存策略**: 實現 Redis 緩存
- **代碼分割**: 前端代碼懶加載
- **圖片優化**: 圖片壓縮和 CDN

### 3. 安全檢查
- **JWT 密鑰**: 定期更換 JWT_SECRET
- **文件驗證**: 嚴格的文件類型檢查
- **SQL 注入**: 使用 Prisma ORM 防護
- **XSS 防護**: 輸入輸出驗證

---

## 🚀 未來發展規劃

### 1. 功能擴展
- **移動端應用**: React Native 移動應用
- **API 擴展**: 更多第三方集成
- **AI 功能**: 智能案件分析
- **雲端部署**: 雲端服務支持

### 2. 性能優化
- **緩存策略**: Redis 緩存優化
- **數據庫優化**: 查詢性能優化
- **前端優化**: 代碼分割和懶加載

### 3. 安全增強
- **雙因素認證**: 2FA 安全認證
- **數據加密**: 敏感數據加密
- **審計增強**: 更詳細的審計日誌

### 4. 業務功能
- **智能推薦**: 基於歷史數據的案件推薦
- **自動化工作流**: 案件流程自動化
- **客戶關係管理**: 更完善的 CRM 功能
- **財務預測**: 基於 AI 的財務預測

---

## 📚 附錄

### A. 開發環境要求
- Node.js >= 18.0.0
- PostgreSQL >= 15.0
- npm >= 8.0.0
- Git >= 2.30.0

### B. 依賴包版本
```json
{
  "frontend": {
    "react": "^18.2.0",
    "antd": "^5.26.0",
    "axios": "^1.10.0"
  },
  "backend": {
    "express": "^4.18.3",
    "prisma": "^6.10.0",
    "jsonwebtoken": "^9.0.2"
  }
}
```

### C. 環境變數配置
```env
# 開發環境
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://user:password@localhost:5432/lawfirm
JWT_SECRET=your_development_jwt_secret

# 生產環境
NODE_ENV=production
PORT=3000
DATABASE_URL=your_production_database_url
JWT_SECRET=your_production_jwt_secret
CORS_ORIGIN=http://your-domain.com
```

### D. 常用命令
```bash
# 開發
npm run dev          # 後端開發
npm start           # 前端開發

# 構建
npm run build       # 前端構建
npm run build:prod  # 後端構建

# 測試
npm test            # 單元測試
npx cypress run     # E2E 測試

# 資料庫
npx prisma migrate dev    # 開發遷移
npx prisma migrate deploy # 生產遷移
npx prisma generate      # 生成客戶端
npx prisma studio        # 資料庫管理工具
```

### E. 文件結構說明
- `frontend/src/pages/`: 頁面組件 (19個頁面)
- `frontend/src/components/`: 可重用組件
- `backend/src/controllers/`: 控制器層 (25個控制器)
- `backend/src/routes/`: 路由定義 (25個路由)
- `backend/src/scripts/`: 腳本文件 (41個腳本)
- `backend/prisma/migrations/`: 資料庫遷移 (35個遷移)

### F. 技術支持
- **技術負責人**: [聯繫方式]
- **前端開發**: [聯繫方式]
- **後端開發**: [聯繫方式]
- **測試工程師**: [聯繫方式]

### G. 文檔維護
- **最後更新**: 2025-01-07
- **版本**: v1.0.0
- **維護者**: 開發團隊

### H. 更新日誌
- **v1.0.0** (2025-01-07): 初始版本發布
  - 完整的律師事務所管理功能
  - 用戶認證與權限管理
  - 案件、客戶、財務管理
  - 時間管理和文件管理
  - 系統管理和審計日誌

---

**© 2025 律師事務所管理系統開發團隊. 保留所有權利.**

---

*本文檔為律師事務所管理系統的完整技術說明書，涵蓋了系統的所有技術細節、功能模組、API 端點、數據庫設計、部署方案等內容。如需更多技術支持，請聯繫開發團隊。* 