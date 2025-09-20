/*
  Warnings:

  - You are about to drop the `work_logs` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "work_logs" DROP CONSTRAINT "work_logs_caseId_fkey";

-- DropForeignKey
ALTER TABLE "work_logs" DROP CONSTRAINT "work_logs_userId_fkey";

-- AlterTable
ALTER TABLE "_MeetingParticipants" ADD CONSTRAINT "_MeetingParticipants_AB_pkey" PRIMARY KEY ("A", "B");

-- DropIndex
DROP INDEX "_MeetingParticipants_AB_unique";

-- DropTable
DROP TABLE "work_logs";

-- CreateTable
CREATE TABLE "WorkLog" (
    "id" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "workDate" TIMESTAMP(3) NOT NULL,
    "hours" DOUBLE PRECISION NOT NULL,
    "type" TEXT NOT NULL,
    "caseId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WorkLog_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "WorkLog" ADD CONSTRAINT "WorkLog_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkLog" ADD CONSTRAINT "WorkLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
