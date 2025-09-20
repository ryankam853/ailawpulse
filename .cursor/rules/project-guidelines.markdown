```markdown
# 專案開發指南

## 概述
本指南適用於獨立開發者的個人或自由職業專案，旨在確保程式碼品質、資料庫一致性和開發流程標準化。所有程式碼和操作需嚴格遵守以下要求。AI 或開發者應遵循指南，若無法執行任務，需提供明確回饋，格式為：「無法完成任務，原因：[具體原因]，請提供 [所需資訊]。」

## 1. 程式碼設計原則
### 摘要
程式碼需遵循 KISS 和 SOLID 原則，模組化設計，重用現有程式碼，避免修改已有模組或頁面。

### 要求
- **設計原則**：
  - 使用第一原理進行架構設計，確保功能清晰且可擴展。
  - 實現時遵循 KISS（簡單化）和 SOLID（單一職責、開閉原則、里氏替換原則、接口隔離原則、依賴倒置原則）。
  - 示例：將用戶認證邏輯封裝於 `services/authService.ts`，路由僅處理請求分發，避免將多層邏輯混合在單一檔案中。
- **模組化**：
  - 將功能拆分為獨立模組或組件，確保每個模組遵循單一職責原則（SRP）。
  - 禁止將多個功能緊耦合在單一檔案中。
  - 示例：
    - 不正確：將 API 邏輯、資料庫查詢和業務邏輯寫在 `routes/user.ts` 中。
    - 正確：將認證邏輯放在 `services/authService.ts`，查詢邏輯放在 `repositories/userRepository.ts`，路由處理放在 `routes/user.ts`。
- **重用程式碼**：
  - 優先重用現有模組或函數，避免重複程式碼。
  - 若需修改現有程式碼，需：
    1. 記錄修改原因和影響範圍。
    2. 提交修改建議並等待書面同意。
  - 任何修改必須遵循單一職責原則，避免混合多種變更。
- **框架與接口**：
  - 使用成熟框架（如 Node.js + Express、React）標準化程式碼結構，減少自訂邏輯混亂。
  - 優先使用插件的標準化接口（如 hook、filter），避免直接依賴插件內部實現。
- **TypeScript**：
  - 生成程式碼時，確保與 `schema.prisma` 的類型定義一致。
  - 即時修復 TypeScript 類型錯誤，提供錯誤修正日誌。

## 2. 資料庫管理
### 摘要
使用 Prisma 管理 PostgreSQL 資料庫，統一使用單一 `PrismaClient` 實例，嚴格驗證字串格式，遷移前備份資料庫並關閉後端服務器。

### 要求
- **Prisma 配置**：
  - 所有後端文件共用單一 `PrismaClient` 實例，定義於 `src/prisma/client.ts`。
  - 在生成程式碼前，檢查 `schema.prisma` 中的表格和欄位名稱，確保生成的程式碼使用正確的欄位名稱和格式。
  - 方法：
    1. 執行 `npx prisma validate` 驗證 `schema.prisma` 的有效性。
    2. 手動檢視 `schema.prisma`，確認表格名稱（如 `User`、`KnowledgeDocument`）與資料庫一致。
- **字串驗證**：
  - 為關鍵字串欄位實現正規表示式或資料庫約束檢查，確保符合資料庫要求（如長度、唯一性）。
  - 示例：
    - `User.email`：正規表示式 `^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$`，唯一約束，最大長度 255 字元。
    - `User.username`：正規表示式 `^[a-zA-Z0-9_]{3,20}$`，唯一約束。
    - `Client.idNumber`：正規表示式 `^[a-zA-Z0-9]{8,12}$`，唯一約束。
    - `KnowledgeDocument.title`：正規表示式 `^[\w\s]{1,255}$`，非空，最大長度 255 字元。
    - `KnowledgeDocument.content`：非空，最大長度 10000 字元。
  - 驗證邏輯需在後端（使用 Joi 或 Zod）與前端（使用 React Hook Form 或類似庫）實現。
  - 生成程式碼前，檢查 AI 生成的程式碼是否正確處理字串格式。
- **資料庫遷移**：
  - 禁止使用 `npx prisma migrate reset` 或 `npx prisma db push`，除非得到書面許可。
  - 遷移流程：
    1. 執行 `pg_dump -U postgres -d database_name > backup_$(Get-Date -Format "yyyyMMdd_HHmmss").sql` 備份資料庫。
    2. 確認備份檔案存在且大小非零（使用 `dir backup_*.sql` 檢查）。
    3. 執行 `Stop-Process -Name "node"` 關閉後端服務器（3000 埠）。
    4. 使用 `netstat -a -n -o | find "3000"` 檢查 3000 埠是否已釋放。
    5. 執行 `npx prisma migrate dev --name migration_name`。
    6. 更新 Prisma 客戶端：`npx prisma generate`。
  - 新增表格時：
    - 建議表格名稱（如 `KnowledgeComment` 用於文檔評論）。
    - 提示關閉後端服務器以避免權限問題。
    - 提交書面確認。
  - 保留資料庫資料進行遷移，禁止重置或刪除資料，除非得到書面許可。

## 3. 環境配置
### 摘要
前端運行於 3001 埠，後端運行於 3000 埠，測試時確保 API 配置正確，使用簡單 PowerShell 命令。

### 要求
- **開發環境**：
  - 前端：3001 埠，API 請求指向 `http://localhost:3000`。
  - 後端：3000 埠。
  - 開發新功能時，前端、後端和資料庫邏輯需同步開發。
- **測試環境**：
  - 測試前關閉後端服務器，執行 `Stop-Process -Name "node"`。
  - 若需身份驗證，提示提供帳號密碼。
  - 確保前端 API 配置指向後端 3000 埠。
- **PowerShell 命令**：
  - 使用簡單命令：`dir`、`cd`、`pwd`。
  - 分步執行，避免使用 `&&` 連接符、複雜管道或高級 PowerShell 語法。
  - 示例：
    ```powershell
    pwd
    cd path\to\project
    Stop-Process -Name "node"
    npx prisma generate
    node src/index.ts
    cd frontend
    npm start
    ```

## 4. 技術規範與運營要求
### 摘要
明確技術棧、檔案結構、錯誤處理、回饋機制及其他運營要求，確保程式碼生成和專案運作符合規範。

### 要求
- **技術棧**：
  - 後端：Node.js + Express + Prisma，使用 TypeScript。
  - 前端：React + TypeScript，Axios 處理 API 請求。
  - 資料庫：PostgreSQL，模式定義於 `schema.prisma`。
  - 若專案使用其他框架（如 Vue.js 或 NestJS），需事先更新本指南。
- **檔案結構**：
  ```
  project/
    src/
      prisma/
        client.ts
        schema.prisma
      routes/
        user.ts
        knowledgeDocument.ts
      services/
        userService.ts
        knowledgeDocumentService.ts
      controllers/
        userController.ts
        knowledgeDocumentController.ts
      middlewares/
        validate.ts
    frontend/
      src/
        components/
          UserList.tsx
          KnowledgeDocumentForm.tsx
        services/
          api.ts
          knowledgeDocumentService.ts
  ```
  - **命名規範**：
    - 檔案和函數：駝峰命名法（如 `userService.ts`）。
    - 類別：帕斯卡命名法（如 `UserController`）。
    - 變數：駝峰命名法（如 `userId`）。
- **錯誤處理**：
  - 所有資料庫操作和 API 請求需包含 try-catch 塊，確保錯誤被捕獲並記錄。
  - 示例：
    ```typescript
    try {
      const user = await prisma.user.findUnique({ where: { id } });
      if (!user) throw new Error("User not found");
      return user;
    } catch (error) {
      console.error("Error fetching user:", error);
      throw new Error(`Failed to fetch user: ${error.message}`);
    }
    ```
- **回饋機制**：
  - 若無法執行任務，AI 應回應：「無法完成任務，原因：[具體原因]，請提供 [所需資訊]。」
  - 示例：若缺少技術棧資訊，回應：「無法生成程式碼，原因：未指定後端框架，請確認是否使用 Express 或 NestJS。」
- **新功能開發**：
  - 前端、後端和資料庫邏輯需同步開發。
  - 開發新模組或頁面時，避免修改現有模組或頁面，除非得到書面許可。
- **測試流程**：
  - 測試前關閉後端服務器，執行 `Stop-Process -Name "node"`。
  - 若需身份驗證，提示提供帳號密碼。
  - 確保前端 API 指向 `http://localhost:3000`，並記錄測試結果。
- **資料保留**：
  - 禁止重置或刪除資料庫資料，除非得到書面許可。
  - 遷移時使用增量遷移，保留現有資料。
- **版本控制**：
  - 定期更新本指南，記錄變更日期和原因。

## 最後更新
日期：2025-08-16
```