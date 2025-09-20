/*
  Warnings:

  - You are about to drop the `CaseWorkLog` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "CaseWorkLog" DROP CONSTRAINT "CaseWorkLog_caseId_fkey";

-- DropForeignKey
ALTER TABLE "CaseWorkLog" DROP CONSTRAINT "CaseWorkLog_userId_fkey";

-- DropTable
DROP TABLE "CaseWorkLog";

-- CreateTable
CREATE TABLE "work_logs" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "workDate" TIMESTAMP(3) NOT NULL,
    "workHours" DOUBLE PRECISION NOT NULL,
    "caseId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "work_logs_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "work_logs" ADD CONSTRAINT "work_logs_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "work_logs" ADD CONSTRAINT "work_logs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
