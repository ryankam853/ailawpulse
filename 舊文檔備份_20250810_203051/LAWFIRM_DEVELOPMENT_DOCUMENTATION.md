# 律師事務所管理系統 - 開發技術文檔

## 📋 專案概述

**專案名稱**: 律師事務所管理系統 (Law Firm Management System)  
**版本**: 3.5  
**最後更新**: 2025-08-25  
**技術架構**: Full-Stack (React + Node.js + PostgreSQL)  
**開發狀態**: 持續開發中

---

## 🏗️ 系統架構

### 技術棧
- **前端**: React 18 + TypeScript + Ant Design
- **後端**: Node.js + Express + TypeScript
- **數據庫**: PostgreSQL + Prisma ORM
- **測試**: Cypress E2E + Jest
- **部署**: Docker + QNAP NAS

### 目錄結構
```
lawfirm3/
├── frontend/          # React 前端應用
├── backend/           # Node.js 後端 API
├── cypress/           # E2E 測試
├── qnap-deploy/       # 部署腳本
└── 舊文檔備份_*/      # 舊文檔備份
```

---

## ✅ 已完成開發的模組

### 1. 用戶管理系統
- **狀態**: ✅ 完成
- **功能**: 用戶註冊、登入、權限管理、角色分配
- **頁面**: `UserManagement.tsx`
- **API**: `/api/users/*`
- **數據表**: `User`, `Role` enum

### 2. 客戶管理系統
- **狀態**: ✅ 完成
- **功能**: 客戶信息管理、聯繫方式、銀行賬戶
- **頁面**: `ClientManagement.tsx`
- **API**: `/api/clients/*`
- **數據表**: `Client`

### 3. 案件管理系統
- **狀態**: ✅ 完成
- **功能**: 案件創建、狀態追蹤、律師分配、案件筆記
- **頁面**: `CaseManagement.tsx`, `CaseDetail.tsx`
- **API**: `/api/cases/*`
- **數據表**: `Case`, `CaseNote`, `CaseWorkLog`

### 4. 文檔管理系統
- **狀態**: ✅ 完成
- **功能**: 文檔上傳、分類、搜索、版本控制
- **頁面**: `DocumentManagement.tsx`
- **API**: `/api/documents/*`
- **數據表**: `Document`

### 5. 財務管理系統
- **狀態**: ✅ 完成
- **功能**: 收入記錄、支出管理、律師佣金、財務報表
- **頁面**: `FinancialManagement.tsx`
- **API**: `/api/financial/*`
- **數據表**: `FinancialRecord`, `PaymentInstallment`

### 6. 會議管理系統
- **狀態**: ✅ 完成
- **功能**: 會議安排、參與者管理、會議記錄
- **頁面**: 集成在 Dashboard 中
- **API**: `/api/meetings/*`
- **數據表**: `Meeting`

### 7. 任務管理系統
- **狀態**: ✅ 完成
- **功能**: 任務分配、狀態追蹤、優先級管理
- **頁面**: 集成在 Dashboard 中
- **API**: `/api/tasks/*`
- **數據表**: `Task`

### 8. 請假管理系統
- **狀態**: ✅ 完成
- **功能**: 請假申請、審批流程、免審批用戶管理
- **頁面**: `LeaveRequestManagement.tsx`, `LeaveApproval.tsx`, `LeaveExemptionManagement.tsx`
- **API**: `/api/leave/*`
- **數據表**: `LeaveRequest`, `LeaveApprovalExemption`

### 9. 會議室管理系統
- **狀態**: ✅ 完成
- **功能**: 會議室預訂、維護記錄、使用統計
- **頁面**: `RoomBooking.tsx`, `RoomManagement.tsx`
- **API**: `/api/rooms/*`, `/api/room-bookings/*`
- **數據表**: `Room`, `RoomBooking`, `RoomMaintenance`

### 10. 固定費用管理系統
- **狀態**: ✅ 完成
- **功能**: 固定費用記錄、付款追蹤、供應商管理
- **頁面**: `FixedExpenseManagement.tsx`, `VendorManagement.tsx`
- **API**: `/api/fixed-expenses/*`, `/api/vendors/*`
- **數據表**: `FixedExpense`, `FixedExpensePayment`, `Vendor`

### 11. 設備採購管理系統
- **狀態**: ✅ 完成
- **功能**: 設備採購申請、審批、庫存管理
- **頁面**: `EquipmentPurchaseManagement.tsx`
- **API**: `/api/equipment-purchases/*`
- **數據表**: `EquipmentPurchase`

### 12. 名片管理系統
- **狀態**: ✅ 完成
- **功能**: 名片掃描、分類、聯繫記錄
- **頁面**: `BusinessCardManagement.tsx`, `BusinessCardDetail.tsx`
- **API**: `/api/business-cards/*`
- **數據表**: `BusinessCard`, `ContactHistory`

### 13. 時間管理系統
- **狀態**: ✅ 完成
- **功能**: 工作時間記錄、項目追蹤、效率分析
- **頁面**: `TimeManagement.tsx`
- **API**: `/api/work-logs/*`
- **數據表**: `WorkLog`

### 14. 日程管理系統
- **狀態**: ✅ 完成
- **功能**: 日程安排、提醒、參與者管理
- **頁面**: `ScheduleManagement.tsx`
- **API**: `/api/schedules/*`
- **數據表**: `Schedule`

### 15. 假期管理系統
- **狀態**: ✅ 完成
- **功能**: 澳門假期、司法假期、工作日計算
- **頁面**: `MacauHolidayManagement.tsx`, `JudicialVacationManagement.tsx`
- **API**: `/api/macau-holidays/*`, `/api/judicial-vacations/*`
- **數據表**: `MacauHoliday`, `JudicialVacation`

### 16. 中介管理系統
- **狀態**: ✅ 完成
- **功能**: 中介信息、佣金計算、合作記錄
- **頁面**: `IntermediaryManagement.tsx`
- **API**: `/api/intermediaries/*`
- **數據表**: `Intermediary`

### 17. 股東管理系統
- **狀態**: ✅ 完成
- **功能**: 股東信息、股份分配、收益分配
- **頁面**: 集成在財務管理中
- **API**: `/api/shareholders/*`
- **數據表**: `Shareholder`

### 18. 預留金管理系統
- **狀態**: ✅ 完成
- **功能**: 預留金設置、交易記錄、餘額追蹤
- **頁面**: 集成在財務管理中
- **API**: `/api/reserves/*`
- **數據表**: `Reserve`, `ReserveTransaction`

### 19. 月基金管理系統
- **狀態**: ✅ 完成
- **功能**: 月度基金計算、支出分配、審批流程
- **頁面**: `MonthlyFundManagement.tsx`
- **API**: `/api/monthly-funds/*`
- **數據表**: `MonthlyFund`

### 20. 運營基金支出系統
- **狀態**: ✅ 完成
- **功能**: 運營支出記錄、分類、審批
- **頁面**: 集成在財務管理中
- **API**: `/api/operational-fund-expenses/*`
- **數據表**: `OperationalFundExpense`

### 21. 付款分期系統
- **狀態**: ✅ 完成
- **功能**: 分期付款計劃、還款追蹤、逾期管理
- **頁面**: 集成在財務管理中
- **API**: `/api/payment-installments/*`
- **數據表**: `PaymentInstallment`

### 22. 系統配置管理
- **狀態**: ✅ 完成
- **功能**: 系統參數配置、環境設置
- **頁面**: `SystemConfigManagement.tsx`
- **API**: `/api/system-configs/*`
- **數據表**: `SystemConfig`

### 23. 用戶活動日誌
- **狀態**: ✅ 完成
- **功能**: 用戶操作記錄、審計追蹤
- **頁面**: `ActivityLogManagement.tsx`
- **API**: `/api/activity-logs/*`
- **數據表**: `UserActivityLog`

### 24. 消息管理系統
- **狀態**: ✅ 完成
- **功能**: 內部消息、通知、提醒
- **頁面**: `MessageManagement.tsx`

### 25. 客戶增長統計系統
- **狀態**: ✅ 完成
- **功能**: 客戶增長趨勢分析、來源分布統計、月度增長圖表、最近客戶列表
- **頁面**: 集成在 `Dashboard.tsx` 中
- **API**: `/api/dashboard/client-growth`
- **數據表**: 基於現有 `Client` 表（使用 `createdAt` 和 `source` 字段）
- **技術實現**: 
  - 前端：Chart.js + react-chartjs-2（折線圖、圓餅圖、柱狀圖）
  - 後端：Prisma ORM 聚合查詢、按月份和來源分組統計
  - 數據過濾：支持按時間週期（6個月、12個月、24個月）和客戶來源篩選
- **API**: `/api/messages/*`
- **數據表**: `Message`

### 25. 註冊管理系統
- **狀態**: ✅ 完成
- **功能**: 法律諮詢註冊、信件註冊
- **頁面**: `LegalConsultationRegistration.tsx`, `LetterRegistration.tsx`
- **API**: `/api/legal-consultations/*`, `/api/letter-registrations/*`
- **數據表**: `LegalConsultationRegistration`, `LetterRegistration`

### 26. 知識管理系統
- **狀態**: ✅ 完成
- **功能**: 知識分類、文檔管理、模板管理、案例管理、知識搜索
- **頁面**: 
  - `KnowledgeManagement.tsx` - 知識管理主頁
  - `KnowledgeCategoryManagement.tsx` - 知識分類管理
  - `KnowledgeDocumentManagement.tsx` - 知識文檔管理
  - `KnowledgeTemplateManagement.tsx` - 知識模板管理
  - `KnowledgeCaseManagement.tsx` - 知識案例管理
  - `KnowledgeSearch.tsx` - 知識搜索頁面
- **API**: `/api/knowledge/*`
- **數據表**: `KnowledgeCategory`, `KnowledgeDocument`, `KnowledgeTemplate`, `KnowledgeCase`
- **特色功能**: 
  - 多層級知識分類管理
  - 文檔版本控制和標籤系統
  - 模板化知識文檔創建
  - 案例知識庫管理
  - 全文搜索和篩選功能

### 27. 軟件續費管理系統
- **狀態**: ✅ 完成
- **功能**: 軟件許可證管理、續費提醒、續費記錄管理
- **頁面**: 
  - `SoftwareRenewalManagement.tsx` - 軟件續費管理主頁
  - `SoftwareRenewalDetail.tsx` - 軟件續費詳情頁面
  - `SoftwareRenewalReminder.tsx` - 軟件續費提醒組件
- **API**: `/api/software-renewals/*`
- **數據表**: `SoftwareRenewal`
- **特色功能**: 
  - 完整的續費記錄 CRUD 操作
  - 即將到期續費提醒（30天內）
  - 過期續費警告
  - 續費統計數據
  - 與設備採購系統整合
  - 續費狀態追蹤（待續期、已完成、已取消）
  - 付款記錄和收據管理
  - 續費歷史記錄查看

---

## 🚧 半完成開發的模組

### 1. 公告管理系統
- **狀態**: 🟡 部分完成
- **完成度**: 60%
- **功能**: 系統公告、通知發布
- **頁面**: 需要創建
- **API**: `/api/announcements/*` ✅
- **數據表**: `Announcement` ✅
- **待完成**: 前端頁面、公告展示邏輯

### 3. 通知管理系統
- **狀態**: 🟡 部分完成
- **完成度**: 50%
- **功能**: 系統通知、郵件發送
- **頁面**: 需要創建
- **API**: `/api/notifications/*` ✅
- **數據表**: `Notification` ✅
- **待完成**: 前端頁面、通知發送邏輯

#### 🔄 重新設計方案 (2025-01-27)
**設計理念**: 避免與已完成的消息管理系統功能重複，專注於系統自動通知功能

**系統定位重新定義**:
- **消息管理系統 (Message)**: 員工主動發送的消息、公告、通知
- **通知管理系統 (Notification)**: 系統自動觸發的各種通知

**核心功能設計**: 
1. **通知類型分類**:
   - `SYSTEM_EVENT`: 系統事件 (系統維護、更新等)
   - `BUSINESS_REMINDER`: 業務提醒 (案件截止、付款到期等)
   - `EXTERNAL_SERVICE`: 外部服務 (郵件發送、短信等)
   - `SECURITY_ALERT`: 安全警報 (登入異常、權限變更等)
   - `PERFORMANCE_MONITOR`: 性能監控 (系統負載、錯誤率等)
   - `DATA_SYNC`: 數據同步 (備份完成、同步狀態等)

2. **通知優先級**:
   - `LOW`: 低優先級 (信息性通知)
   - `NORMAL`: 一般優先級 (日常提醒)
   - `HIGH`: 高優先級 (重要提醒)
   - `URGENT`: 緊急優先級 (需要立即處理)

3. **通知觸發機制**:
   - 定時任務觸發 (案件截止提醒、付款到期提醒)
   - 系統事件觸發 (用戶登入、權限變更)
   - 外部服務觸發 (郵件發送狀態、短信發送結果)
   - 手動觸發 (管理員發送系統通知)

4. **通知傳遞方式**:
   - 系統內通知 (前端彈窗、通知中心)
   - 郵件通知 (SMTP 發送)
   - 短信通知 (第三方短信服務)
   - 推送通知 (瀏覽器推送、移動端推送)

**技術實現要點**:
- 使用消息隊列處理通知發送
- 實現通知模板系統
- 支持多語言通知
- 通知發送狀態追蹤
- 通知歷史記錄管理

**開發優先級**: 低 (待其他核心模組完成後開發)
**預計開發時間**: 2-3 週
**依賴模組**: 消息管理系統、用戶管理系統、系統配置管理

---

## ❌ 未開發的模組

### 1. 績效管理系統
- **狀態**: ❌ 未開始
- **功能**: 律師績效評估、KPI 追蹤、獎金計算
- **頁面**: 需要創建
- **API**: `/api/performance/*` ✅ (路由已存在)
- **數據表**: 需要設計
- **優先級**: 高

### 2. 合同管理系統
- **狀態**: ❌ 未開始
- **功能**: 合同模板、簽署流程、到期提醒
- **頁面**: 需要創建
- **API**: 需要創建
- **數據表**: 需要設計
- **優先級**: 中

### 3. 訴訟進度追蹤系統
- **狀態**: ❌ 未開始
- **功能**: 訴訟階段管理、截止日期追蹤、文件準備
- **頁面**: 需要創建
- **API**: 需要創建
- **數據表**: 需要設計
- **優先級**: 中

### 4. 客戶關係管理 (CRM)
- **狀態**: ❌ 未開始
- **功能**: 客戶互動記錄、跟進提醒、潛在客戶管理
- **頁面**: 需要創建
- **API**: 需要創建
- **數據表**: 需要設計
- **優先級**: 中

---

## 🔧 技術實現細節

### 數據庫設計
- **總表數**: 39+ 個數據表
- **關係**: 複雜的多對多關係設計
- **索引**: 針對查詢性能優化
- **遷移**: 使用 Prisma 遷移系統

### API 設計
- **RESTful**: 遵循 REST 設計原則
- **認證**: JWT Token 認證
- **權限**: 基於角色的權限控制
- **驗證**: 輸入數據驗證和清理

### 前端架構
- **組件化**: 可重用的 React 組件
- **狀態管理**: Context API + Hooks
- **路由**: React Router v6
- **樣式**: Ant Design + CSS Modules

### 頁面佈局優化 (2025-08-10)
- **問題**: 案件管理和客戶管理頁面使用 PageLayout 組件，表格寬度被限制在 1200px，比其他模組頁面小
- **解決方案**: 移除 PageLayout 限制，改為直接使用 div 佈局，與其他模組保持一致
- **修改文件**: 
  - `frontend/src/pages/CaseManagement.tsx` - ✅ 已完成：移除 PageLayout 組件，改為 `<div style={{ padding: '24px' }}>`
  - `frontend/src/pages/ClientManagement.tsx` - ✅ 已完成：移除 PageLayout 組件，改為 `<div style={{ padding: '24px' }}>`
- **效果**: 表格寬度不再受限，可以達到設定的滾動寬度（案件管理 1500px，客戶管理 1200px）
- **狀態**: ✅ 已完成

### 📊 頁面佈局狀態報告 (2025-08-10)

#### ✅ 已完成佈局優化的頁面
1. **案件管理** (`CaseManagement.tsx`) - 使用 `<div style={{ padding: '24px' }}>`
2. **客戶管理** (`ClientManagement.tsx`) - 使用 `<div style={{ padding: '24px' }}>`

#### ✅ 原本就使用正確佈局的頁面
3. **用戶管理** (`UserManagement.tsx`) - 使用 `<div style={{ padding: '24px' }}>`
4. **財務管理** (`FinancialManagement.tsx`) - 使用 `<div style={{ padding: '24px' }}>`
5. **中介管理** (`IntermediaryManagement.tsx`) - 使用 `<div style={{ padding: '24px' }}>`
6. **活動日誌管理** (`ActivityLogManagement.tsx`) - 使用 `<div style={{ padding: '24px' }}>`
7. **請假免審批管理** (`LeaveExemptionManagement.tsx`) - 使用 `<div style={{ padding: '24px' }}>`
8. **消息管理** (`MessageManagement.tsx`) - 使用 `<div style={{ padding: '24px' }}>`
9. **時間管理** (`TimeManagement.tsx`) - 使用 `<div style={{ padding: 24 }}>`
10. **會議室管理** (`RoomManagement.tsx`) - 使用 `<div style={{ padding: '24px' }}>`
11. **設備採購管理** (`EquipmentPurchaseManagement.tsx`) - 使用 `<div style={{ padding: '24px' }}>`
12. **澳門假期管理** (`MacauHolidayManagement.tsx`) - 使用 `<div style={{ padding: 24 }}>`
13. **司法假期管理** (`JudicialVacationManagement.tsx`) - 使用 `<div style={{ padding: '24px' }}>`

#### 🔧 使用自定義樣式組件的頁面
14. **儀表板** (`Dashboard.tsx`) - 使用 `styled.div` 組件，自定義 padding 和佈局
15. **文檔管理** (`DocumentManagement.tsx`) - 使用 `PageContainer` 樣式組件，padding: 24px
16. **案件詳情** (`CaseDetail.tsx`) - 使用自定義樣式組件，無寬度限制

#### ✅ 新增知識管理系統頁面
17. **知識管理主頁** (`KnowledgeManagement.tsx`) - 使用 `<div style={{ padding: '24px' }}>`
18. **知識分類管理** (`KnowledgeCategoryManagement.tsx`) - 使用 `<div style={{ padding: '24px' }}>`
19. **知識文檔管理** (`KnowledgeDocumentManagement.tsx`) - 使用 `<div style={{ padding: '24px' }}>`
20. **知識模板管理** (`KnowledgeTemplateManagement.tsx`) - 使用 `<div style={{ padding: '24px' }}>`
21. **知識案例管理** (`KnowledgeCaseManagement.tsx`) - 使用 `<div style={{ padding: '24px' }}>`
22. **知識搜索頁面** (`KnowledgeSearch.tsx`) - 使用 `<div style={{ padding: '24px' }}>`

#### ⚠️ 仍使用 PageLayout 的頁面
23. **登出測試頁面** (`TestLogout.tsx`) - 仍使用 `<PageLayout>` 組件

#### 📋 佈局類型統計
- **直接 div 佈局**: 19 個頁面 (82.6%)
- **自定義樣式組件**: 3 個頁面 (13.0%)
- **PageLayout 組件**: 1 個頁面 (4.4%)
- **總計**: 23 個主要頁面

#### 🎯 佈局一致性
- **主要業務模組**: 100% 使用一致的佈局（padding: 24px）
- **表格寬度**: 不再受限於 1200px，可以達到設定的滾動寬度
- **視覺效果**: 所有模組頁面現在具有一致的視覺外觀和佈局

### 測試覆蓋
- **單元測試**: Jest + React Testing Library
- **E2E 測試**: Cypress
- **API 測試**: Supertest
- **服務層測試**: Jest + Prisma
- **測試覆蓋率**: 107/107 通過 (100%)

---

## 📊 開發統計

### 功能模組統計
- **已完成**: 27 個模組 (77.1%)
- **半完成**: 2 個模組 (5.7%)
- **未開始**: 6 個模組 (17.1%)
- **總計**: 35 個模組

### 代碼統計
- **前端頁面**: 45 個
- **後端路由**: 40 個
- **數據表**: 39+ 個
- **API 端點**: 220+ 個
- **佈局優化**: 23 個主要頁面已完成佈局統一
- **測試套件**: 5 個服務層測試套件，107 個測試案例
- **測試覆蓋**: 核心服務層 100% 覆蓋率

---

## 🚀 下一步開發計劃

### 短期目標 (1-2 個月)
1. 完成公告管理系統前端
2. 完成通知管理系統前端
3. 開始績效管理系統開發

### 中期目標 (3-6 個月)
1. 完成績效管理系統
2. 開發合同管理系統
3. 開發訴訟進度追蹤系統
4. 優化現有系統性能

### 長期目標 (6-12 個月)
1. 開發客戶關係管理系統
2. 系統整體優化和重構
3. 移動端適配

---

## 📝 開發規範

### 代碼風格
- **TypeScript**: 嚴格類型檢查
- **ESLint**: 代碼質量檢查
- **Prettier**: 代碼格式化
- **Git Hooks**: 提交前檢查

### 提交規範
- **feat**: 新功能
- **fix**: 修復問題
- **docs**: 文檔更新
- **style**: 代碼格式
- **refactor**: 重構
- **test**: 測試相關
- **chore**: 構建過程或輔助工具的變動

### 分支策略
- **main**: 主分支，穩定版本
- **develop**: 開發分支
- **feature/***: 功能分支
- **hotfix/***: 緊急修復分支

---

## 🔍 故障排除

### 常見問題
1. **數據庫連接問題**: 檢查環境變量配置
2. **權限問題**: 確認用戶角色和權限設置
3. **文件上傳問題**: 檢查上傳目錄權限
4. **API 響應慢**: 檢查數據庫查詢優化

### 調試工具
- **後端**: Node.js 調試器、Prisma Studio
- **前端**: React DevTools、瀏覽器開發者工具
- **數據庫**: pgAdmin、Prisma Studio

---

## 📝 最近更新記錄

### 2025-01-27 - 軟件續費管理系統開發完成
**更新類型**: 新功能開發  
**影響範圍**: 新增軟件續費管理模組  
**開發內容**: 
- **前端頁面**: 完成 3 個軟件續費管理相關頁面
  - `SoftwareRenewalManagement.tsx` - 軟件續費管理主頁，提供完整的續費記錄管理
  - `SoftwareRenewalDetail.tsx` - 軟件續費詳情頁面，顯示續費詳細信息和相關歷史
  - `SoftwareRenewalReminder.tsx` - 軟件續費提醒組件，集成到儀表板顯示即將到期的續費
- **後端API**: 完成完整的軟件續費管理API系統
  - `softwareRenewalController.ts` - 軟件續費控制器，處理所有續費相關業務邏輯
  - `softwareRenewalRoutes.ts` - 軟件續費路由，定義所有API端點
  - 支持續費記錄的 CRUD 操作、即將到期續費查詢、統計數據等
- **導航系統**: 更新側邊欄導航配置
  - 新增軟件續費管理模組到導航配置
  - 配置所有軟件續費管理頁面的路由
  - 整合到系統管理分類
- **系統整合**: 與現有系統無縫整合
  - 與設備採購管理系統關聯
  - 集成到儀表板提醒功能
  - 支持續費狀態追蹤和付款記錄管理

**技術實現**: 
- 使用 Ant Design 組件庫構建用戶界面
- 實現響應式設計，支持不同屏幕尺寸
- 集成 Prisma ORM 進行數據庫操作
- 實現完整的 CRUD 操作、搜索、篩選和分頁功能
- 支持續費提醒邏輯、統計數據顯示、歷史記錄查看

**數據庫設計**: 
- `SoftwareRenewal`: 軟件續費記錄表，包含續費日期、金額、期間、狀態等
- `RenewalStatus`: 續費狀態枚舉（待續期、已完成、已取消）
- 與 `EquipmentPurchase` 表關聯，支持軟件許可證管理

**效果**: 
- 新增完整的軟件續費管理模組
- 解決所有TypeScript編譯錯誤和ESLint問題
- 前端頁面可以正常訪問和操作
- 後端API完全配置完成
- 導航系統完整集成
- 儀表板提醒功能正常運作

**狀態**: ✅ 已完成並提交到git

### 2025-08-11 - 知識管理系統開發完成
**更新類型**: 新功能開發  
**影響範圍**: 新增知識管理模組  
**開發內容**: 
- **前端頁面**: 完成 6 個知識管理相關頁面
  - `KnowledgeManagement.tsx` - 知識管理主頁，提供模組概覽和快速導航
  - `KnowledgeCategoryManagement.tsx` - 知識分類管理，支持多層級分類結構
  - `KnowledgeDocumentManagement.tsx` - 知識文檔管理，包含版本控制、標籤系統
  - `KnowledgeTemplateManagement.tsx` - 知識模板管理，提供文檔模板創建和編輯
  - `KnowledgeCaseManagement.tsx` - 知識案例管理，案例知識庫維護
  - `KnowledgeSearch.tsx` - 知識搜索頁面，全文搜索和篩選功能
- **後端API**: 完成完整的知識管理API系統
  - `knowledgeController.ts` - 知識管理控制器，處理所有知識相關業務邏輯
  - `knowledgeRoutes.ts` - 知識管理路由，定義所有API端點
  - `knowledgeService.ts` - 知識管理服務層，業務邏輯實現
  - `knowledge_schema.prisma` - 知識管理數據庫模型定義
  - 數據庫遷移文件，支持知識管理系統的數據結構
- **導航系統**: 更新側邊欄導航配置
  - 新增知識管理模組到導航配置
  - 配置所有知識管理頁面的路由
  - 更新類型定義支持新的導航類別
- **TypeScript編譯錯誤修復**: 解決所有編譯問題
  - 修復 `render` 函數的類型錯誤（TS7006）
  - 修復 `Select` 組件的 `options` 類型錯誤（TS2322）
  - 修復重複導入問題（TS2300）
  - 更新導航配置和路由類型定義

**技術實現**: 
- 使用 Ant Design 組件庫構建用戶界面
- 實現響應式設計，支持不同屏幕尺寸
- 集成 Prisma ORM 進行數據庫操作
- 實現完整的 CRUD 操作和搜索功能
- 支持文件上傳、版本控制、標籤管理等進階功能

**數據庫設計**: 
- `KnowledgeCategory`: 知識分類表，支持多層級結構
- `KnowledgeDocument`: 知識文檔表，包含版本控制和標籤
- `KnowledgeTemplate`: 知識模板表，支持模板化文檔創建
- `KnowledgeCase`: 知識案例表，案例知識庫管理

**效果**: 
- 新增完整的知識管理模組
- 解決所有TypeScript編譯錯誤
- 前端頁面可以正常訪問和操作
- 後端API完全配置完成
- 導航系統完整集成

**狀態**: ✅ 已完成並提交到git

### 2025-01-27 - Prisma數據庫連接池問題修復
**更新類型**: 重大問題修復  
**影響範圍**: 整個後端系統  
**問題描述**: 
- 用戶管理模組新增用戶時出現 `PrismaClientInitializationError: Too many database connections opened`
- 錯誤信息：`FATAL: sorry, too many clients already`
- 問題根源：後端代碼中存在多個 `new PrismaClient()` 實例，導致數據庫連接數超限

**解決方案**: 
- 創建單例模式的 PrismaClient 實例 (`backend/src/utils/prisma.ts`)
- 實現連接池配置和優雅關閉機制
- 重構所有後端文件，統一使用單一 PrismaClient 實例
- 移除分散在各個文件中的 `new PrismaClient()` 實例

**修改文件**: 
- 新增：`backend/src/utils/prisma.ts` - PrismaClient 單例實現
- 修改：`backend/src/utils/auth.ts` - 移除本地 PrismaClient 實例
- 修改：`backend/src/utils/index.ts` - 移除本地 PrismaClient 實例
- 修改：`backend/src/controllers/userController.ts` - 使用單例實例
- 修改：`backend/src/utils/activityLogger.ts` - 使用單例實例
- 修改：`backend/src/middleware/auth.ts` - 使用單例實例
- 修改：`backend/src/services/caseWorkLogService.ts` - 使用單例實例
- 修改：`backend/src/services/caseService.ts` - 使用單例實例
- 修改：`backend/src/services/activityLogService.ts` - 使用單例實例
- 修改：`backend/src/controllers/financialController.ts` - 使用單例實例
- 修改：`backend/src/controllers/reserveController.ts` - 使用單例實例
- 修改：`backend/src/controllers/workLogController.ts` - 使用單例實例
- 以及其他 30+ 個後端文件

**技術實現**: 
- 使用 TypeScript 全局變量實現單例模式
- 配置連接池參數（最大連接數、超時時間等）
- 實現進程信號處理（SIGINT、SIGTERM、beforeExit）
- 開發環境下的實例重用機制

**效果**: 
- 解決數據庫連接數超限問題
- 提高數據庫連接效率
- 統一後端數據庫訪問方式
- 改善系統穩定性和性能

**狀態**: ✅ 已完成

### 2025-08-10 - 頁面佈局優化
**更新類型**: 佈局優化  
**影響範圍**: 案件管理、客戶管理頁面  
**問題描述**: 
- 案件管理和客戶管理頁面的表格比其他模組頁面小
- 使用 PageLayout 組件限制了內容最大寬度為 1200px
- 表格滾動寬度設置無法生效

**解決方案**: 
- 移除 PageLayout 組件限制
- 改為直接使用 `<div style={{ padding: '24px' }}>` 佈局
- 與用戶管理、財務管理等其他模組頁面保持一致

**修改文件**: 
- `frontend/src/pages/CaseManagement.tsx`
- `frontend/src/pages/ClientManagement.tsx`

**效果**: 
- 表格寬度不再受限
- 案件管理頁面可以達到 1500px 滾動寬度
- 客戶管理頁面可以達到 1200px 滾動寬度
- 所有模組頁面佈局現在保持一致

**佈局狀態報告**: 
- 已完成佈局優化: 2 個頁面
- 原本就使用正確佈局: 13 個頁面
- 使用自定義樣式組件: 3 個頁面
- 仍使用 PageLayout: 1 個頁面（測試頁面）
- 主要業務模組佈局一致性: 100%

**狀態**: ✅ 已完成

### 2025-08-14 - 客戶增長統計系統開發
**更新類型**: 新功能開發  
**影響範圍**: Dashboard 模組  
**功能描述**: 
- 在 Dashboard 中新增客戶增長統計功能
- 提供客戶增長趨勢分析、來源分布統計、月度增長圖表
- 支持按時間週期和客戶來源進行數據篩選

**技術實現**: 
- **前端組件**: 新增 `ClientGrowthChart.tsx` 組件
  - 使用 Chart.js + react-chartjs-2 實現三種圖表類型
  - 折線圖：顯示月度客戶增長趨勢
  - 圓餅圖：顯示客戶來源分布
  - 柱狀圖：顯示月度客戶數量對比
  - 表格：顯示最近新增的客戶列表
- **後端 API**: 新增 `/api/dashboard/client-growth` 端點
  - 實現按月份和來源分組的客戶統計
  - 支持時間週期過濾（6個月、12個月、24個月）
  - 支持客戶來源過濾
- **數據處理**: 使用 Prisma ORM 進行聚合查詢
  - 按月分組統計客戶數量
  - 按來源統計客戶分布
  - 獲取最近新增客戶信息

**新增文件**: 
- `frontend/src/components/ClientGrowthChart.tsx` - 客戶增長統計組件
- `backend/src/scripts/createTestClients.ts` - 測試客戶數據生成腳本
- `backend/src/scripts/checkClientData.ts` - 客戶數據檢查腳本
- `backend/src/scripts/testClientGrowthAPI.ts` - API 測試腳本

**修改文件**: 
- `frontend/src/pages/Dashboard.tsx` - 集成客戶增長統計組件
- `backend/src/controllers/dashboardController.ts` - 新增客戶增長統計 API
- `backend/src/routes/dashboardRoutes.ts` - 新增客戶增長統計路由
- `frontend/src/services/dashboardService.ts` - 新增客戶增長統計服務

**技術特點**: 
- 響應式設計，支持不同屏幕尺寸
- 圖表數據實時更新，支持動態篩選
- 完整的錯誤處理和加載狀態管理
- 使用 styled-components 實現一致的視覺風格

**效果**: 
- Dashboard 新增完整的客戶增長分析功能
- 提供直觀的圖表化數據展示
- 支持多維度的數據篩選和分析
- 增強了系統的數據可視化能力

**狀態**: ✅ 已完成

---

## 📞 聯繫信息

**開發者**: 獨立開發者  
**項目類型**: 個人專案  
**技術支持**: 通過 GitHub Issues 或文檔

---

*最後更新: 2025-01-27*  
*文檔版本: 3.4*
