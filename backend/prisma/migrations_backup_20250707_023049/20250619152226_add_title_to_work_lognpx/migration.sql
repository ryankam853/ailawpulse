/*
  Warnings:

  - Added the required column `title` to the `work_logs` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable: 添加 title 欄位並為現有記錄設定預設值
ALTER TABLE "work_logs" ADD COLUMN "title" TEXT;

-- 為現有記錄設定預設標題
UPDATE "work_logs" SET "title" = '工作記錄' WHERE "title" IS NULL;

-- 將 title 欄位設為 NOT NULL
ALTER TABLE "work_logs" ALTER COLUMN "title" SET NOT NULL;
