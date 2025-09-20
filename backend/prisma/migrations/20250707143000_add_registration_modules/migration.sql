-- CreateEnum
CREATE TYPE "LetterStatus" AS ENUM ('RECEIVED', 'PROCESSING', 'COMPLETED', 'ARCHIVED', 'URGENT');

-- CreateEnum
CREATE TYPE "LetterPriority" AS ENUM ('LOW', 'NORMAL', 'HIGH', 'URGENT');

-- CreateEnum
CREATE TYPE "ConsultationType" AS ENUM ('WALK_IN', 'PHONE', 'ONLINE', 'REFERRAL', 'OTHER');

-- CreateEnum
CREATE TYPE "ConsultationStatus" AS ENUM ('PENDING', 'IN_PROGRESS', 'COMPLETED', 'FOLLOW_UP', 'CONVERTED', 'CLOSED');

-- CreateTable
CREATE TABLE "LetterRegistration" (
    "id" TEXT NOT NULL,
    "letterNumber" TEXT NOT NULL,
    "issuingDepartment" TEXT NOT NULL,
    "caseNumber" TEXT,
    "recipient" TEXT NOT NULL,
    "recordBy" TEXT NOT NULL,
    "receivedDate" TIMESTAMP(3) NOT NULL,
    "receivedTime" TIMESTAMP(3) NOT NULL,
    "description" TEXT,
    "status" "LetterStatus" NOT NULL DEFAULT 'RECEIVED',
    "priority" "LetterPriority" NOT NULL DEFAULT 'NORMAL',
    "notes" TEXT,
    "createdById" TEXT,
    "updatedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LetterRegistration_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LegalConsultationRegistration" (
    "id" TEXT NOT NULL,
    "clientName" TEXT NOT NULL,
    "idNumber" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "consultationType" "ConsultationType" NOT NULL DEFAULT 'WALK_IN',
    "consultationMatter" TEXT NOT NULL,
    "notes" TEXT,
    "status" "ConsultationStatus" NOT NULL DEFAULT 'PENDING',
    "followUpDate" TIMESTAMP(3),
    "followUpNotes" TEXT,
    "potentialClient" BOOLEAN NOT NULL DEFAULT false,
    "convertedToClient" BOOLEAN NOT NULL DEFAULT false,
    "convertedCaseId" TEXT,
    "createdById" TEXT,
    "updatedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LegalConsultationRegistration_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "LetterRegistration_letterNumber_key" ON "LetterRegistration"("letterNumber");

-- AddForeignKey
ALTER TABLE "LetterRegistration" ADD CONSTRAINT "LetterRegistration_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LetterRegistration" ADD CONSTRAINT "LetterRegistration_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LetterRegistration" ADD CONSTRAINT "LetterRegistration_caseNumber_fkey" FOREIGN KEY ("caseNumber") REFERENCES "Case"("caseNumber") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LegalConsultationRegistration" ADD CONSTRAINT "LegalConsultationRegistration_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LegalConsultationRegistration" ADD CONSTRAINT "LegalConsultationRegistration_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LegalConsultationRegistration" ADD CONSTRAINT "LegalConsultationRegistration_convertedCaseId_fkey" FOREIGN KEY ("convertedCaseId") REFERENCES "Case"("id") ON DELETE SET NULL ON UPDATE CASCADE; 