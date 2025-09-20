# 固定開銷與設備管理模塊 - 完整實現文檔

## 📋 項目概述

本項目成功實現了一個完整的「固定開銷與設備管理」模塊，包含以下核心功能：

1. **供應商管理** - 管理供應商資訊和聯絡方式
2. **固定開銷管理** - 管理每月固定金額的開銷項目
3. **設備採購管理** - 管理硬體設備和軟件授權的採購
4. **軟件續期管理** - 管理軟件授權的續期記錄

## 🏗️ 技術架構

### 後端技術棧
- **Node.js + Express.js** - 後端框架
- **TypeScript** - 類型安全
- **Prisma ORM** - 數據庫操作
- **PostgreSQL** - 數據庫
- **JWT** - 身份認證
- **bcrypt** - 密碼加密

### 前端技術棧
- **React 18** - 前端框架
- **TypeScript** - 類型安全
- **Ant Design** - UI 組件庫
- **Styled Components** - 樣式管理
- **Axios** - HTTP 客戶端

## 📊 數據庫設計

### 新增數據表

#### 1. 供應商表 (vendors)
```sql
model Vendor {
  id              String           @id @default(uuid())
  name            String           // 供應商名稱
  contactPerson   String?          // 聯絡人
  phone           String?          // 電話
  email           String?          // 電郵
  address         String?          // 地址
  deliveryMethod  String?          // 送貨方式
  paymentTerms    String?          // 付款條件
  notes           String?
  isActive        Boolean          @default(true)
  createdById     String?
  updatedById     String?
  createdAt       DateTime         @default(now())
  updatedAt       DateTime         @updatedAt
}
```

#### 2. 固定開銷表 (fixed_expenses)
```sql
model FixedExpense {
  id              String           @id @default(uuid())
  name            String           // 開銷名稱
  category        FixedExpenseCategory
  amount          Float            // 固定金額
  paymentDay      Int              // 每月付款日期 (1-31)
  vendorId        String?          // 關聯供應商
  description     String?
  isActive        Boolean          @default(true)
  startDate       DateTime         // 開始日期
  endDate         DateTime?        // 結束日期（可選）
  notes           String?
  createdById     String?
  updatedById     String?
  createdAt       DateTime         @default(now())
  updatedAt       DateTime         @updatedAt
}
```

#### 3. 固定開銷付款記錄表 (fixed_expense_payments)
```sql
model FixedExpensePayment {
  id              String           @id @default(uuid())
  fixedExpenseId  String
  paymentDate     DateTime         // 實際付款日期
  amount          Float            // 實際付款金額
  status          PaymentStatus    @default(PENDING)
  paymentMethod   String?          // 付款方式
  receiptNumber   String?          // 收據編號
  notes           String?
  createdById     String?
  updatedById     String?
  createdAt       DateTime         @default(now())
  updatedAt       DateTime         @updatedAt
}
```

#### 4. 設備採購表 (equipment_purchases)
```sql
model EquipmentPurchase {
  id              String           @id @default(uuid())
  name            String           // 設備/軟件名稱
  category        EquipmentCategory
  type            PurchaseType     @default(HARDWARE) // 硬體/軟件
  vendorId        String
  price           Float            // 價格
  quantity        Int              @default(1)
  totalAmount     Float            // 總金額
  purchaseDate    DateTime         // 採購日期
  deliveryDate    DateTime?        // 送貨日期/啟用日期
  status          PurchaseStatus   @default(PENDING)
  warrantyPeriod  Int?             // 保固期（月）
  location        String?          // 設備位置/軟件用途
  serialNumber    String?          // 序號
  renewalDate     DateTime?        // 續期日期（僅軟件）
  autoRenewal     Boolean          @default(false) // 自動續期
  renewalAmount   Float?           // 續期金額
  notes           String?
  
  // 軟件專用欄位
  softwareUrl     String?          // 軟件登入URL
  adminUsername   String?          // 管理員帳號
  adminPassword   String?          // 管理員密碼（加密存儲）
  userGuide       String?          // 使用指南
  supportContact  String?          // 技術支援聯絡方式
  
  createdById     String?
  updatedById     String?
  createdAt       DateTime         @default(now())
  updatedAt       DateTime         @updatedAt
}
```

#### 5. 軟件續期記錄表 (software_renewals)
```sql
model SoftwareRenewal {
  id                  String           @id @default(uuid())
  equipmentPurchaseId String
  renewalDate         DateTime         // 續期日期
  amount              Float            // 續期金額
  duration            Int              // 續期期間（月）
  status              RenewalStatus    @default(PENDING)
  paymentDate         DateTime?        // 付款日期
  paymentMethod       String?          // 付款方式
  receiptNumber       String?          // 收據編號
  notes               String?
  createdById         String?
  updatedById         String?
  createdAt           DateTime         @default(now())
  updatedAt           DateTime         @updatedAt
}
```

### 新增枚舉類型

#### 固定開銷類別
```sql
enum FixedExpenseCategory {
  RENT              // 租金
  UTILITIES         // 水電費
  INTERNET          // 網路費
  PHONE             // 電話費
  INSURANCE         // 保險費
  MAINTENANCE       // 維護費
  CLEANING          // 清潔費
  SECURITY          // 保安費
  SOFTWARE          // 軟件授權費
  SUBSCRIPTION      // 訂閱服務費
  OTHER             // 其他
}
```

#### 設備類別
```sql
enum EquipmentCategory {
  COMPUTER          // 電腦設備
  OFFICE_FURNITURE  // 辦公家具
  NETWORK           // 網路設備
  PRINTING          // 列印設備
  SECURITY          // 安全設備
  CLEANING          // 清潔設備
  KITCHEN           // 廚房設備
  SOFTWARE          // 軟件
  CLOUD_SERVICE     // 雲端服務
  IT_SERVICE        // IT服務
  OTHER             // 其他設備
}
```

#### 採購類型
```sql
enum PurchaseType {
  HARDWARE         // 硬體設備
  SOFTWARE         // 軟件
}
```

#### 採購狀態
```sql
enum PurchaseStatus {
  PENDING          // 待採購
  ORDERED          // 已訂購
  DELIVERED        // 已送貨
  INSTALLED        // 已安裝
  COMPLETED        // 已完成
  CANCELLED        // 已取消
}
```

#### 續期狀態
```sql
enum RenewalStatus {
  PENDING          // 待續期
  COMPLETED        // 已完成
  CANCELLED        // 已取消
}
```

## 🔧 後端實現

### 控制器層

#### 1. 供應商控制器 (`vendorController.ts`)
- **功能**: 供應商的完整 CRUD 操作
- **特色**: 
  - 支援搜尋和篩選
  - 重複名稱檢查
  - 關聯數據保護
  - 活動日誌記錄

#### 2. 固定開銷控制器 (`fixedExpenseController.ts`)
- **功能**: 固定開銷的完整 CRUD 操作
- **特色**:
  - 付款記錄管理
  - 即將到期提醒
  - 逾期檢測
  - 統計數據計算

#### 3. 設備採購控制器 (`equipmentPurchaseController.ts`)
- **功能**: 設備採購的完整 CRUD 操作
- **特色**:
  - 硬體/軟件分類管理
  - 軟件登入資訊加密存儲
  - 權限控制（管理員專用功能）
  - 續期提醒功能

#### 4. 軟件續期控制器 (`softwareRenewalController.ts`)
- **功能**: 軟件續期記錄管理
- **特色**:
  - 自動更新設備續期日期
  - 續期狀態追蹤
  - 即將到期提醒

### 路由層

#### 供應商路由 (`/api/vendors`)
```
GET    /api/vendors              # 獲取供應商列表
GET    /api/vendors/active       # 獲取活躍供應商列表
POST   /api/vendors              # 創建供應商
GET    /api/vendors/:id          # 獲取供應商詳情
PUT    /api/vendors/:id          # 更新供應商
DELETE /api/vendors/:id          # 刪除供應商
```

#### 固定開銷路由 (`/api/fixed-expenses`)
```
GET    /api/fixed-expenses              # 獲取固定開銷列表
GET    /api/fixed-expenses/upcoming     # 獲取即將到期的固定開銷
POST   /api/fixed-expenses              # 創建固定開銷
GET    /api/fixed-expenses/:id          # 獲取固定開銷詳情
PUT    /api/fixed-expenses/:id          # 更新固定開銷
DELETE /api/fixed-expenses/:id          # 刪除固定開銷
POST   /api/fixed-expenses/:id/payments # 記錄付款
```

#### 設備採購路由 (`/api/equipment-purchases`)
```
GET    /api/equipment-purchases              # 獲取設備採購列表
GET    /api/equipment-purchases/software     # 獲取軟件列表
GET    /api/equipment-purchases/hardware     # 獲取硬體設備列表
GET    /api/equipment-purchases/upcoming-renewals # 獲取即將到期的續期
POST   /api/equipment-purchases              # 創建設備採購
GET    /api/equipment-purchases/:id          # 獲取設備採購詳情
PUT    /api/equipment-purchases/:id          # 更新設備採購
DELETE /api/equipment-purchases/:id          # 刪除設備採購
```

#### 軟件續期路由 (`/api/software-renewals`)
```
GET    /api/software-renewals              # 獲取續期記錄列表
GET    /api/software-renewals/upcoming     # 獲取即將到期的續期
POST   /api/software-renewals              # 創建續期記錄
GET    /api/software-renewals/:id          # 獲取續期記錄詳情
PUT    /api/software-renewals/:id          # 更新續期記錄
DELETE /api/software-renewals/:id          # 刪除續期記錄
```

## 🎨 前端實現

### 頁面組件

#### 1. 供應商管理頁面 (`VendorManagement.tsx`)
- **功能**: 供應商的完整管理界面
- **特色**:
  - 統計數據展示
  - 搜尋和篩選功能
  - 響應式表格
  - 模態框編輯

#### 2. 固定開銷管理頁面 (`FixedExpenseManagement.tsx`)
- **功能**: 固定開銷的完整管理界面
- **特色**:
  - 逾期提醒警告
  - 付款記錄功能
  - 狀態標籤顯示
  - 剩餘天數計算

#### 3. 設備採購管理頁面 (`EquipmentPurchaseManagement.tsx`)
- **功能**: 設備採購的完整管理界面
- **特色**:
  - 硬體/軟件分類標籤
  - 管理員專用功能（軟件登入資訊）
  - 快速訪問按鈕
  - 密碼複製功能

### 權限控制

#### 管理員專用功能
- **軟件登入資訊查看**: 僅管理員可查看軟件的登入URL、帳號和密碼
- **密碼加密存儲**: 使用 bcrypt 加密存儲管理員密碼
- **快速訪問**: 管理員可直接點擊訪問軟件登入頁面

#### 一般用戶功能
- **設備基本信息**: 可查看設備的基本信息，但不包含敏感登入資訊
- **提醒功能**: 可查看即將到期的續期提醒

## 🔐 安全特性

### 數據安全
- **密碼加密**: 使用 bcrypt 加密存儲軟件登入密碼
- **權限控制**: 基於角色的訪問控制
- **輸入驗證**: 完整的表單驗證和數據清理

### 審計日誌
- **操作追蹤**: 所有 CRUD 操作都記錄在活動日誌中
- **用戶行為**: 追蹤用戶的系統使用行為
- **安全監控**: 監控異常操作和權限使用

## 📈 功能特色

### 1. 智能提醒系統
- **逾期檢測**: 自動檢測已逾期的固定開銷和軟件續期
- **即將到期提醒**: 提前 7 天提醒即將到期的項目
- **視覺化警告**: 使用顏色標籤和警告訊息提醒用戶

### 2. 統計分析
- **總覽統計**: 顯示總數、活躍數量、總金額等關鍵指標
- **分類統計**: 按類別、類型、狀態等維度進行統計
- **趨勢分析**: 追蹤開銷和採購的趨勢變化

### 3. 用戶體驗優化
- **響應式設計**: 適配不同螢幕尺寸
- **快速操作**: 一鍵複製、快速訪問等功能
- **搜尋篩選**: 多維度的搜尋和篩選功能

## 🚀 部署說明

### 環境要求
- Node.js >= 18.0.0
- PostgreSQL >= 15.0
- npm >= 8.0.0

### 安裝步驟

#### 1. 後端設置
```bash
cd backend
npm install
npx prisma migrate dev
npx prisma generate
npm start
```

#### 2. 前端設置
```bash
cd frontend
npm install
npm start
```

### 環境變數配置
```env
# 後端環境變數
DATABASE_URL=postgresql://user:password@localhost:5432/lawfirm
JWT_SECRET=your_jwt_secret
PORT=3000
```

## 📝 使用指南

### 供應商管理
1. 訪問 `/vendors` 頁面
2. 點擊「新增供應商」按鈕
3. 填寫供應商基本信息
4. 保存後可在列表中查看和管理

### 固定開銷管理
1. 訪問 `/fixed-expenses` 頁面
2. 點擊「新增固定開銷」按鈕
3. 設置開銷類別、金額、付款日期等
4. 使用「記錄付款」功能記錄實際付款

### 設備採購管理
1. 訪問 `/equipment-purchases` 頁面
2. 點擊「新增設備」按鈕
3. 選擇設備類型（硬體/軟件）
4. 填寫採購信息和供應商信息
5. 對於軟件，可填寫登入資訊（僅管理員可見）

## 🔮 未來擴展

### 計劃中的功能
1. **自動續期**: 實現軟件的自動續期功能
2. **成本分析**: 添加成本分析和預算管理
3. **報表功能**: 生成詳細的財務報表
4. **通知系統**: 實現郵件和短信通知
5. **移動端**: 開發移動端應用

### 技術優化
1. **緩存策略**: 實現 Redis 緩存提升性能
2. **文件上傳**: 支援發票和文件上傳
3. **API 文檔**: 完善 Swagger API 文檔
4. **單元測試**: 添加完整的單元測試覆蓋

## 📞 技術支持

如有任何問題或需要技術支持，請聯繫開發團隊。

---

**© 2025 律師事務所管理系統開發團隊. 保留所有權利.** 