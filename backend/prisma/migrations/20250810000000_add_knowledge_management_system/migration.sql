-- 創建知識管理系統的數據表

-- 創建枚舉類型
CREATE TYPE "DocumentType" AS ENUM ('LEGAL_DOCUMENT', 'CONTRACT', 'LITIGATION_DOC', 'LEGAL_OPINION', 'CASE_ANALYSIS', 'PROCEDURE_GUIDE', 'RISK_ANALYSIS', 'BEST_PRACTICE', 'OTHER');
CREATE TYPE "TemplateType" AS ENUM ('CONTRACT_TEMPLATE', 'LEGAL_LETTER', 'COURT_DOCUMENT', 'CLIENT_AGREEMENT', 'PROCEDURE_FORM', 'OTHER');
CREATE TYPE "CaseType" AS ENUM ('CIVIL_CASE', 'CRIMINAL_CASE', 'ADMINISTRATIVE_CASE', 'COMMERCIAL_CASE', 'LABOR_CASE', 'FAMILY_CASE', 'INTELLECTUAL_PROPERTY', 'OTHER');
CREATE TYPE "DifficultyLevel" AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT');
CREATE TYPE "SearchType" AS ENUM ('DOCUMENT', 'TEMPLATE', 'CASE', 'TAG', 'FULL_TEXT');
CREATE TYPE "UsageAction" AS ENUM ('VIEW', 'DOWNLOAD', 'EDIT', 'COPY', 'SHARE', 'PRINT');

-- 創建知識分類表
CREATE TABLE "knowledge_categories" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "parentId" TEXT,
    "level" INTEGER NOT NULL DEFAULT 1,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT NOT NULL,
    "updatedBy" TEXT NOT NULL,

    CONSTRAINT "knowledge_categories_pkey" PRIMARY KEY ("id")
);

-- 創建知識文檔表
CREATE TABLE "knowledge_documents" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "summary" TEXT,
    "categoryId" TEXT NOT NULL,
    "documentType" "DocumentType" NOT NULL,
    "filePath" TEXT,
    "fileName" TEXT,
    "fileSize" INTEGER,
    "mimeType" TEXT,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "isArchived" BOOLEAN NOT NULL DEFAULT false,
    "viewCount" INTEGER NOT NULL DEFAULT 0,
    "downloadCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT NOT NULL,
    "updatedBy" TEXT NOT NULL,

    CONSTRAINT "knowledge_documents_pkey" PRIMARY KEY ("id")
);

-- 創建文檔模板表
CREATE TABLE "knowledge_templates" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "content" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "templateType" "TemplateType" NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "usageCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT NOT NULL,
    "updatedBy" TEXT NOT NULL,

    CONSTRAINT "knowledge_templates_pkey" PRIMARY KEY ("id")
);

-- 創建案例庫表
CREATE TABLE "knowledge_cases" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "caseNumber" TEXT,
    "description" TEXT,
    "content" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "caseType" "CaseType" NOT NULL,
    "difficulty" "DifficultyLevel" NOT NULL,
    "outcome" TEXT,
    "lessonsLearned" TEXT,
    "isPublic" BOOLEAN NOT NULL DEFAULT false,
    "viewCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT NOT NULL,
    "updatedBy" TEXT NOT NULL,

    CONSTRAINT "knowledge_cases_pkey" PRIMARY KEY ("id")
);

-- 創建標籤系統表
CREATE TABLE "knowledge_tags" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "color" TEXT,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT NOT NULL,
    "updatedBy" TEXT NOT NULL,

    CONSTRAINT "knowledge_tags_pkey" PRIMARY KEY ("id")
);

-- 創建版本控制表
CREATE TABLE "knowledge_versions" (
    "id" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "changeLog" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdBy" TEXT NOT NULL,

    CONSTRAINT "knowledge_versions_pkey" PRIMARY KEY ("id")
);

-- 創建搜索歷史表
CREATE TABLE "knowledge_search_history" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "searchQuery" TEXT NOT NULL,
    "searchType" "SearchType" NOT NULL,
    "resultCount" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "knowledge_search_history_pkey" PRIMARY KEY ("id")
);

-- 創建使用統計表
CREATE TABLE "knowledge_usage_stats" (
    "id" TEXT NOT NULL,
    "documentId" TEXT,
    "templateId" TEXT,
    "caseId" TEXT,
    "userId" TEXT NOT NULL,
    "action" "UsageAction" NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ipAddress" TEXT,
    "userAgent" TEXT,

    CONSTRAINT "knowledge_usage_stats_pkey" PRIMARY KEY ("id")
);

-- 創建多對多關聯表
CREATE TABLE "_DocumentTags" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

CREATE TABLE "_TemplateTags" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

CREATE TABLE "_CaseTags" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- 創建唯一約束
CREATE UNIQUE INDEX "knowledge_categories_name_key" ON "knowledge_categories"("name");
CREATE UNIQUE INDEX "knowledge_tags_name_key" ON "knowledge_tags"("name");

-- 創建外鍵約束
ALTER TABLE "knowledge_categories" ADD CONSTRAINT "knowledge_categories_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "knowledge_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "knowledge_categories" ADD CONSTRAINT "knowledge_categories_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "knowledge_categories" ADD CONSTRAINT "knowledge_categories_updatedBy_fkey" FOREIGN KEY ("updatedBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "knowledge_documents" ADD CONSTRAINT "knowledge_documents_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "knowledge_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "knowledge_documents" ADD CONSTRAINT "knowledge_documents_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "knowledge_documents" ADD CONSTRAINT "knowledge_documents_updatedBy_fkey" FOREIGN KEY ("updatedBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "knowledge_templates" ADD CONSTRAINT "knowledge_templates_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "knowledge_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "knowledge_templates" ADD CONSTRAINT "knowledge_templates_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "knowledge_templates" ADD CONSTRAINT "knowledge_templates_updatedBy_fkey" FOREIGN KEY ("updatedBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "knowledge_cases" ADD CONSTRAINT "knowledge_cases_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "knowledge_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "knowledge_cases" ADD CONSTRAINT "knowledge_cases_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "knowledge_cases" ADD CONSTRAINT "knowledge_cases_updatedBy_fkey" FOREIGN KEY ("updatedBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "knowledge_tags" ADD CONSTRAINT "knowledge_tags_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "knowledge_tags" ADD CONSTRAINT "knowledge_tags_updatedBy_fkey" FOREIGN KEY ("updatedBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "knowledge_versions" ADD CONSTRAINT "knowledge_versions_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "knowledge_documents"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "knowledge_versions" ADD CONSTRAINT "knowledge_versions_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "knowledge_search_history" ADD CONSTRAINT "knowledge_search_history_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "knowledge_usage_stats" ADD CONSTRAINT "knowledge_usage_stats_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- 創建多對多關聯的外鍵約束
ALTER TABLE "_DocumentTags" ADD CONSTRAINT "_DocumentTags_A_fkey" FOREIGN KEY ("A") REFERENCES "knowledge_documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_DocumentTags" ADD CONSTRAINT "_DocumentTags_B_fkey" FOREIGN KEY ("B") REFERENCES "knowledge_tags"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "_TemplateTags" ADD CONSTRAINT "_TemplateTags_A_fkey" FOREIGN KEY ("A") REFERENCES "knowledge_templates"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_TemplateTags" ADD CONSTRAINT "_TemplateTags_B_fkey" FOREIGN KEY ("B") REFERENCES "knowledge_tags"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "_CaseTags" ADD CONSTRAINT "_CaseTags_A_fkey" FOREIGN KEY ("A") REFERENCES "knowledge_cases"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "_CaseTags" ADD CONSTRAINT "_CaseTags_B_fkey" FOREIGN KEY ("B") REFERENCES "knowledge_tags"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- 創建索引
CREATE INDEX "knowledge_categories_parentId_idx" ON "knowledge_categories"("parentId");
CREATE INDEX "knowledge_categories_level_idx" ON "knowledge_categories"("level");
CREATE INDEX "knowledge_documents_categoryId_idx" ON "knowledge_documents"("categoryId");
CREATE INDEX "knowledge_documents_documentType_idx" ON "knowledge_documents"("documentType");
CREATE INDEX "knowledge_templates_categoryId_idx" ON "knowledge_templates"("categoryId");
CREATE INDEX "knowledge_cases_categoryId_idx" ON "knowledge_cases"("categoryId");
CREATE INDEX "knowledge_versions_documentId_idx" ON "knowledge_versions"("documentId");
CREATE INDEX "knowledge_search_history_userId_idx" ON "knowledge_search_history"("userId");
CREATE INDEX "knowledge_usage_stats_userId_idx" ON "knowledge_usage_stats"("userId");

-- 創建多對多關聯的唯一約束
CREATE UNIQUE INDEX "_DocumentTags_AB_unique" ON "_DocumentTags"("A", "B");
CREATE UNIQUE INDEX "_TemplateTags_AB_unique" ON "_TemplateTags"("A", "B");
CREATE UNIQUE INDEX "_CaseTags_AB_unique" ON "_CaseTags"("A", "B");

-- 插入初始數據
INSERT INTO "knowledge_categories" ("id", "name", "description", "level", "sortOrder", "isActive", "createdAt", "updatedAt", "createdBy", "updatedBy") VALUES
('cat-001', '法律文書', '各類法律文書模板和範本', 1, 1, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, (SELECT "id" FROM "User" LIMIT 1), (SELECT "id" FROM "User" LIMIT 1)),
('cat-002', '合約模板', '各類合約和協議模板', 1, 2, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, (SELECT "id" FROM "User" LIMIT 1), (SELECT "id" FROM "User" LIMIT 1)),
('cat-003', '訴訟文書', '訴訟相關文書和程序指南', 1, 3, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, (SELECT "id" FROM "User" LIMIT 1), (SELECT "id" FROM "User" LIMIT 1)),
('cat-004', '案例分析', '成功案例和判例分析', 1, 4, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, (SELECT "id" FROM "User" LIMIT 1), (SELECT "id" FROM "User" LIMIT 1)),
('cat-005', '最佳實踐', '辦案流程和效率提升方法', 1, 5, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, (SELECT "id" FROM "User" LIMIT 1), (SELECT "id" FROM "User" LIMIT 1));
