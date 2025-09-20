/*
  Warnings:

  - You are about to drop the `Shareholder` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "ShareholderType" AS ENUM ('FOUNDING_LAWYER', 'PARTNER_LAWYER', 'ASSOCIATE_LAWYER', 'INVESTOR', 'STAFF_SHAREHOLDER');

-- CreateEnum
CREATE TYPE "FundType" AS ENUM ('RENT_FUND', 'OPERATIONAL');

-- CreateEnum
CREATE TYPE "FundTransactionType" AS ENUM ('DEPOSIT', 'WITHDRAWAL', 'DIVIDEND', 'TRANSFER', 'ADJUSTMENT');

-- CreateEnum
CREATE TYPE "DividendType" AS ENUM ('OPERATIONAL_SURPLUS', 'PROFIT_SHARING', 'SPECIAL_BONUS');

-- CreateEnum
CREATE TYPE "DividendStatus" AS ENUM ('PENDING', 'DISTRIBUTED', 'CANCELLED');

-- AlterTable
ALTER TABLE "Case" ADD COLUMN     "shareholderId" TEXT;

-- DropTable
DROP TABLE "Shareholder";

-- CreateTable
CREATE TABLE "shareholders" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "shareholderType" "ShareholderType" NOT NULL,
    "isLawyer" BOOLEAN NOT NULL DEFAULT false,
    "phone" TEXT,
    "email" TEXT,
    "investment" DOUBLE PRECISION NOT NULL,
    "usedAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "dividendRate" DOUBLE PRECISION NOT NULL,
    "personalRevenueRate" DOUBLE PRECISION,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "joinDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdById" TEXT,
    "updatedById" TEXT,

    CONSTRAINT "shareholders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "operational_funds" (
    "id" TEXT NOT NULL,
    "type" "FundType" NOT NULL,
    "currentAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "thresholdAmount" DOUBLE PRECISION,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdById" TEXT,
    "updatedById" TEXT,

    CONSTRAINT "operational_funds_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fund_transactions" (
    "id" TEXT NOT NULL,
    "fundId" TEXT NOT NULL,
    "type" "FundTransactionType" NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "description" TEXT NOT NULL,
    "balanceBefore" DOUBLE PRECISION NOT NULL,
    "balanceAfter" DOUBLE PRECISION NOT NULL,
    "relatedRecordId" TEXT,
    "caseId" TEXT,
    "period" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdById" TEXT,

    CONSTRAINT "fund_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shareholder_dividends" (
    "id" TEXT NOT NULL,
    "shareholderId" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "rate" DOUBLE PRECISION NOT NULL,
    "baseAmount" DOUBLE PRECISION NOT NULL,
    "period" TEXT NOT NULL,
    "dividendType" "DividendType" NOT NULL DEFAULT 'OPERATIONAL_SURPLUS',
    "status" "DividendStatus" NOT NULL DEFAULT 'PENDING',
    "distributedAt" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdById" TEXT,

    CONSTRAINT "shareholder_dividends_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shareholder_revenues" (
    "id" TEXT NOT NULL,
    "shareholderId" TEXT NOT NULL,
    "caseId" TEXT NOT NULL,
    "revenueAmount" DOUBLE PRECISION NOT NULL,
    "originalAmount" DOUBLE PRECISION NOT NULL,
    "rentDeduction" DOUBLE PRECISION NOT NULL,
    "operationalDeduction" DOUBLE PRECISION NOT NULL,
    "intermediaryCommission" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "finalRevenue" DOUBLE PRECISION NOT NULL,
    "calculatedAt" TIMESTAMP(3) NOT NULL,
    "period" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdById" TEXT,

    CONSTRAINT "shareholder_revenues_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Case" ADD CONSTRAINT "Case_shareholderId_fkey" FOREIGN KEY ("shareholderId") REFERENCES "shareholders"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shareholders" ADD CONSTRAINT "shareholders_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shareholders" ADD CONSTRAINT "shareholders_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "operational_funds" ADD CONSTRAINT "operational_funds_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "operational_funds" ADD CONSTRAINT "operational_funds_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fund_transactions" ADD CONSTRAINT "fund_transactions_fundId_fkey" FOREIGN KEY ("fundId") REFERENCES "operational_funds"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fund_transactions" ADD CONSTRAINT "fund_transactions_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fund_transactions" ADD CONSTRAINT "fund_transactions_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shareholder_dividends" ADD CONSTRAINT "shareholder_dividends_shareholderId_fkey" FOREIGN KEY ("shareholderId") REFERENCES "shareholders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shareholder_dividends" ADD CONSTRAINT "shareholder_dividends_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shareholder_revenues" ADD CONSTRAINT "shareholder_revenues_shareholderId_fkey" FOREIGN KEY ("shareholderId") REFERENCES "shareholders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shareholder_revenues" ADD CONSTRAINT "shareholder_revenues_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "Case"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shareholder_revenues" ADD CONSTRAINT "shareholder_revenues_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
