/*
  Warnings:

  - You are about to drop the column `shareholderId` on the `Case` table. All the data in the column will be lost.
  - You are about to drop the `fund_transactions` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `operational_funds` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `shareholder_dividends` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `shareholder_revenues` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `shareholders` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "FundExpenseCategory" AS ENUM ('EQUIPMENT', 'UTILITIES', 'SALARIES', 'OFFICE_SUPPLIES', 'PROFESSIONAL_SERVICES', 'MAINTENANCE', 'INSURANCE', 'TRAVEL', 'TRAINING', 'MARKETING', 'LEGAL_FEES', 'ACCOUNTING_FEES', 'RENT_DEPOSIT', 'OTHER');

-- DropForeignKey
ALTER TABLE "Case" DROP CONSTRAINT "Case_shareholderId_fkey";

-- DropForeignKey
ALTER TABLE "fund_transactions" DROP CONSTRAINT "fund_transactions_caseId_fkey";

-- DropForeignKey
ALTER TABLE "fund_transactions" DROP CONSTRAINT "fund_transactions_createdById_fkey";

-- DropForeignKey
ALTER TABLE "fund_transactions" DROP CONSTRAINT "fund_transactions_fundId_fkey";

-- DropForeignKey
ALTER TABLE "operational_funds" DROP CONSTRAINT "operational_funds_createdById_fkey";

-- DropForeignKey
ALTER TABLE "operational_funds" DROP CONSTRAINT "operational_funds_updatedById_fkey";

-- DropForeignKey
ALTER TABLE "shareholder_dividends" DROP CONSTRAINT "shareholder_dividends_createdById_fkey";

-- DropForeignKey
ALTER TABLE "shareholder_dividends" DROP CONSTRAINT "shareholder_dividends_shareholderId_fkey";

-- DropForeignKey
ALTER TABLE "shareholder_revenues" DROP CONSTRAINT "shareholder_revenues_caseId_fkey";

-- DropForeignKey
ALTER TABLE "shareholder_revenues" DROP CONSTRAINT "shareholder_revenues_createdById_fkey";

-- DropForeignKey
ALTER TABLE "shareholder_revenues" DROP CONSTRAINT "shareholder_revenues_shareholderId_fkey";

-- DropForeignKey
ALTER TABLE "shareholders" DROP CONSTRAINT "shareholders_createdById_fkey";

-- DropForeignKey
ALTER TABLE "shareholders" DROP CONSTRAINT "shareholders_updatedById_fkey";

-- AlterTable
ALTER TABLE "Case" DROP COLUMN "shareholderId";

-- DropTable
DROP TABLE "fund_transactions";

-- DropTable
DROP TABLE "operational_funds";

-- DropTable
DROP TABLE "shareholder_dividends";

-- DropTable
DROP TABLE "shareholder_revenues";

-- DropTable
DROP TABLE "shareholders";

-- DropEnum
DROP TYPE "DividendStatus";

-- DropEnum
DROP TYPE "DividendType";

-- DropEnum
DROP TYPE "FundTransactionType";

-- DropEnum
DROP TYPE "FundType";

-- DropEnum
DROP TYPE "ShareholderType";

-- CreateTable
CREATE TABLE "Shareholder" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "investment" DOUBLE PRECISION NOT NULL,
    "usedAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "dividendRate" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Shareholder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MonthlyFund" (
    "id" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "month" INTEGER NOT NULL,
    "totalIncome" DOUBLE PRECISION NOT NULL,
    "rentAmount" DOUBLE PRECISION NOT NULL,
    "operationalFundAmount" DOUBLE PRECISION NOT NULL,
    "accumulatedFundBalance" DOUBLE PRECISION NOT NULL,
    "rentPaid" BOOLEAN NOT NULL DEFAULT false,
    "rentPaidDate" TIMESTAMP(3),
    "rentPaidAmount" DOUBLE PRECISION,
    "rentNotes" TEXT,
    "isCalculated" BOOLEAN NOT NULL DEFAULT false,
    "calculatedAt" TIMESTAMP(3),
    "calculatedById" TEXT,
    "isApproved" BOOLEAN NOT NULL DEFAULT false,
    "approvedAt" TIMESTAMP(3),
    "approvedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdById" TEXT,
    "updatedById" TEXT,

    CONSTRAINT "MonthlyFund_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OperationalFundExpense" (
    "id" TEXT NOT NULL,
    "monthlyFundId" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "description" TEXT NOT NULL,
    "category" "FundExpenseCategory" NOT NULL,
    "expenseDate" TIMESTAMP(3) NOT NULL,
    "vendor" TEXT,
    "receiptNumber" TEXT,
    "notes" TEXT,
    "isApproved" BOOLEAN NOT NULL DEFAULT false,
    "approvedAt" TIMESTAMP(3),
    "approvedById" TEXT,
    "approvalNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdById" TEXT,
    "updatedById" TEXT,

    CONSTRAINT "OperationalFundExpense_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "MonthlyFund_year_month_key" ON "MonthlyFund"("year", "month");

-- AddForeignKey
ALTER TABLE "MonthlyFund" ADD CONSTRAINT "MonthlyFund_calculatedById_fkey" FOREIGN KEY ("calculatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MonthlyFund" ADD CONSTRAINT "MonthlyFund_approvedById_fkey" FOREIGN KEY ("approvedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MonthlyFund" ADD CONSTRAINT "MonthlyFund_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MonthlyFund" ADD CONSTRAINT "MonthlyFund_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OperationalFundExpense" ADD CONSTRAINT "OperationalFundExpense_monthlyFundId_fkey" FOREIGN KEY ("monthlyFundId") REFERENCES "MonthlyFund"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OperationalFundExpense" ADD CONSTRAINT "OperationalFundExpense_approvedById_fkey" FOREIGN KEY ("approvedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OperationalFundExpense" ADD CONSTRAINT "OperationalFundExpense_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OperationalFundExpense" ADD CONSTRAINT "OperationalFundExpense_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
