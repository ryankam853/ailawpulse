-- 數據庫性能優化索引腳本
-- 基於常見查詢模式添加複合索引

-- =====================================
-- 用戶表 (User) 索引優化
-- =====================================

-- 1. 律師查詢優化：經常按角色和律師標識查詢
CREATE INDEX CONCURRENTLY IF NOT EXISTS "User_role_isLawyer_idx" 
ON "User" ("role", "isLawyer") 
WHERE "isLawyer" = true;

-- 2. 用戶名和郵箱查詢優化（登錄場景）
-- 注意：這些字段已經有 unique 索引，但我們可以添加部分索引來優化
CREATE INDEX CONCURRENTLY IF NOT EXISTS "User_email_active_idx" 
ON "User" ("email") 
WHERE "email" IS NOT NULL;

-- 3. 創建時間範圍查詢優化
CREATE INDEX CONCURRENTLY IF NOT EXISTS "User_createdAt_role_idx" 
ON "User" ("createdAt" DESC, "role");

-- =====================================
-- 案件表 (Case) 索引優化  
-- =====================================

-- 1. 律師案件查詢優化（最常見查詢）
CREATE INDEX CONCURRENTLY IF NOT EXISTS "Case_lawyerId_status_createdAt_idx" 
ON "Case" ("lawyerId", "status", "createdAt" DESC);

-- 2. 客戶案件查詢優化
CREATE INDEX CONCURRENTLY IF NOT EXISTS "Case_clientId_status_createdAt_idx" 
ON "Case" ("clientId", "status", "createdAt" DESC);

-- 3. 案件狀態和類型查詢優化
CREATE INDEX CONCURRENTLY IF NOT EXISTS "Case_status_type_createdAt_idx" 
ON "Case" ("status", "type", "createdAt" DESC);

-- 4. 案件搜索優化（支持名稱和編號搜索）
CREATE INDEX CONCURRENTLY IF NOT EXISTS "Case_name_trgm_idx" 
ON "Case" USING gin ("name" gin_trgm_ops);

-- 5. 優先級和截止日期查詢優化
CREATE INDEX CONCURRENTLY IF NOT EXISTS "Case_priority_expectedEndDate_idx" 
ON "Case" ("priority", "expectedEndDate" ASC NULLS LAST);

-- =====================================
-- 客戶表 (Client) 索引優化
-- =====================================

-- 1. 客戶來源查詢優化
CREATE INDEX CONCURRENTLY IF NOT EXISTS "Client_source_createdAt_idx" 
ON "Client" ("source", "createdAt" DESC);

-- 2. 客戶搜索優化（姓名和電話）
CREATE INDEX CONCURRENTLY IF NOT EXISTS "Client_name_trgm_idx" 
ON "Client" USING gin ("name" gin_trgm_ops);

CREATE INDEX CONCURRENTLY IF NOT EXISTS "Client_phone_idx" 
ON "Client" ("phone");

-- 3. 性別統計查詢優化
CREATE INDEX CONCURRENTLY IF NOT EXISTS "Client_gender_source_idx" 
ON "Client" ("gender", "source");

-- =====================================
-- 文檔表 (Document) 索引優化
-- =====================================

-- 1. 案件文檔查詢優化
CREATE INDEX CONCURRENTLY IF NOT EXISTS "Document_caseId_createdAt_idx" 
ON "Document" ("caseId", "createdAt" DESC) 
WHERE "caseId" IS NOT NULL;

-- 2. 客戶文檔查詢優化
CREATE INDEX CONCURRENTLY IF NOT EXISTS "Document_clientId_createdAt_idx" 
ON "Document" ("clientId", "createdAt" DESC) 
WHERE "clientId" IS NOT NULL;

-- 3. 上傳者查詢優化
CREATE INDEX CONCURRENTLY IF NOT EXISTS "Document_uploadedById_type_idx" 
ON "Document" ("uploadedById", "type");

-- 4. 文檔類型和大小查詢優化
CREATE INDEX CONCURRENTLY IF NOT EXISTS "Document_fileType_fileSize_idx" 
ON "Document" ("fileType", "fileSize");

-- =====================================
-- 任務表 (Task) 索引優化
-- =====================================

-- 1. 用戶任務查詢優化（最重要）
CREATE INDEX CONCURRENTLY IF NOT EXISTS "Task_assignedToId_status_dueDate_idx" 
ON "Task" ("assignedToId", "status", "dueDate" ASC);

-- 2. 案件任務查詢優化
CREATE INDEX CONCURRENTLY IF NOT EXISTS "Task_caseId_status_priority_idx" 
ON "Task" ("caseId", "status", "priority") 
WHERE "caseId" IS NOT NULL;

-- 3. 逾期任務查詢優化
CREATE INDEX CONCURRENTLY IF NOT EXISTS "Task_dueDate_status_idx" 
ON "Task" ("dueDate" ASC, "status") 
WHERE "status" != 'COMPLETED';

-- =====================================
-- 財務記錄表 (FinancialRecord) 索引優化
-- =====================================

-- 1. 案件財務記錄查詢優化
CREATE INDEX CONCURRENTLY IF NOT EXISTS "FinancialRecord_caseId_date_idx" 
ON "FinancialRecord" ("caseId", "date" DESC) 
WHERE "caseId" IS NOT NULL;

-- 2. 客戶財務記錄查詢優化
CREATE INDEX CONCURRENTLY IF NOT EXISTS "FinancialRecord_clientId_date_idx" 
ON "FinancialRecord" ("clientId", "date" DESC) 
WHERE "clientId" IS NOT NULL;

-- 3. 律師業績查詢優化
CREATE INDEX CONCURRENTLY IF NOT EXISTS "FinancialRecord_lawyerId_type_date_idx" 
ON "FinancialRecord" ("lawyerId", "type", "date" DESC) 
WHERE "lawyerId" IS NOT NULL;

-- 4. 財務類型和狀態查詢優化
CREATE INDEX CONCURRENTLY IF NOT EXISTS "FinancialRecord_type_status_amount_idx" 
ON "FinancialRecord" ("type", "status", "amount" DESC);

-- =====================================
-- 案件筆記表 (CaseNote) 索引優化
-- =====================================

-- 1. 案件筆記查詢優化
CREATE INDEX CONCURRENTLY IF NOT EXISTS "CaseNote_caseId_createdAt_idx" 
ON "CaseNote" ("caseId", "createdAt" DESC);

-- 2. 用戶筆記查詢優化
CREATE INDEX CONCURRENTLY IF NOT EXISTS "CaseNote_userId_createdAt_idx" 
ON "CaseNote" ("userId", "createdAt" DESC);

-- =====================================
-- 會議表 (Meeting) 索引優化
-- =====================================

-- 1. 案件會議查詢優化
CREATE INDEX CONCURRENTLY IF NOT EXISTS "Meeting_caseId_meetingDate_idx" 
ON "Meeting" ("caseId", "meetingDate" DESC);

-- 2. 創建者會議查詢優化
CREATE INDEX CONCURRENTLY IF NOT EXISTS "Meeting_createdById_meetingDate_idx" 
ON "Meeting" ("createdById", "meetingDate" DESC);

-- 3. 會議類型和日期查詢優化
CREATE INDEX CONCURRENTLY IF NOT EXISTS "Meeting_type_meetingDate_idx" 
ON "Meeting" ("type", "meetingDate" ASC);

-- =====================================
-- 活動日誌表 (UserActivityLog) 索引優化
-- =====================================

-- 1. 用戶活動查詢優化
CREATE INDEX CONCURRENTLY IF NOT EXISTS "UserActivityLog_userId_timestamp_idx" 
ON "UserActivityLog" ("userId", "timestamp" DESC) 
WHERE "userId" IS NOT NULL;

-- 2. 活動類型和模塊查詢優化
CREATE INDEX CONCURRENTLY IF NOT EXISTS "UserActivityLog_action_module_timestamp_idx" 
ON "UserActivityLog" ("action", "module", "timestamp" DESC);

-- 3. 資源相關活動查詢優化
CREATE INDEX CONCURRENTLY IF NOT EXISTS "UserActivityLog_resourceType_resourceId_idx" 
ON "UserActivityLog" ("resourceType", "resourceId") 
WHERE "resourceId" IS NOT NULL;

-- =====================================
-- 工作日誌表 (WorkLog) 索引優化
-- =====================================

-- 1. 用戶工作日誌查詢優化
CREATE INDEX CONCURRENTLY IF NOT EXISTS "WorkLog_userId_date_idx" 
ON "WorkLog" ("userId", "date" DESC);

-- 2. 案件工作日誌查詢優化
CREATE INDEX CONCURRENTLY IF NOT EXISTS "WorkLog_caseId_date_idx" 
ON "WorkLog" ("caseId", "date" DESC) 
WHERE "caseId" IS NOT NULL;

-- =====================================
-- 預約表 (Reserve) 索引優化
-- =====================================

-- 1. 客戶預約查詢優化
CREATE INDEX CONCURRENTLY IF NOT EXISTS "Reserve_clientId_status_reserveDate_idx" 
ON "Reserve" ("clientId", "status", "reserveDate" DESC);

-- 2. 預約狀態和日期查詢優化
CREATE INDEX CONCURRENTLY IF NOT EXISTS "Reserve_status_reserveDate_idx" 
ON "Reserve" ("status", "reserveDate" ASC);

-- =====================================
-- 啟用 pg_trgm 擴展（用於模糊搜索）
-- =====================================

-- 創建 trigram 擴展以支持模糊搜索
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- =====================================
-- 查詢優化統計更新
-- =====================================

-- 更新表統計信息以幫助查詢優化器
ANALYZE "User";
ANALYZE "Case";
ANALYZE "Client";
ANALYZE "Document";
ANALYZE "Task";
ANALYZE "FinancialRecord";
ANALYZE "CaseNote";
ANALYZE "Meeting";
ANALYZE "UserActivityLog";
ANALYZE "WorkLog";
ANALYZE "Reserve";

-- =====================================
-- 索引創建完成消息
-- =====================================

-- 註意：在生產環境中執行此腳本時：
-- 1. 使用 CONCURRENTLY 選項避免表鎖定
-- 2. 分批執行，監控系統性能
-- 3. 在維護窗口期間執行大型索引創建
-- 4. 執行後監控查詢性能改善情況

SELECT 'Database optimization indexes created successfully!' as message;
