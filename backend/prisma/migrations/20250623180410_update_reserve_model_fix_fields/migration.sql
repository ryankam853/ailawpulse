-- AlterTable
ALTER TABLE "Reserve" ADD COLUMN     "notes" TEXT,
ADD COLUMN     "returnedAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "returnedDate" TIMESTAMP(3);
