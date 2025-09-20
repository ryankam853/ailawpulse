/*
  Warnings:

  - Added the required column `startDate` to the `Case` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Case" ADD COLUMN     "actualEndDate" TIMESTAMP(3),
ADD COLUMN     "coLawyerIds" TEXT[],
ADD COLUMN     "court" TEXT,
ADD COLUMN     "description" TEXT,
ADD COLUMN     "expectedEndDate" TIMESTAMP(3),
ADD COLUMN     "judge" TEXT,
ADD COLUMN     "paidAmount" DOUBLE PRECISION,
ADD COLUMN     "priority" "CasePriority" NOT NULL DEFAULT 'MEDIUM',
ADD COLUMN     "source" "CaseSource" NOT NULL DEFAULT 'WALK_IN',
ADD COLUMN     "startDate" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "totalFee" DOUBLE PRECISION;
