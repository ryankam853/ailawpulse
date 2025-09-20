-- CreateEnum
CREATE TYPE "JudicialVacationType" AS ENUM ('CHRISTMAS_NEW_YEAR', 'LUNAR_NEW_YEAR', 'EASTER', 'SUMMER', 'ANNUAL', 'SPECIAL');

-- CreateTable
CREATE TABLE "JudicialVacation" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameEn" TEXT,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "type" "JudicialVacationType" NOT NULL DEFAULT 'ANNUAL',
    "description" TEXT,
    "year" INTEGER NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "JudicialVacation_pkey" PRIMARY KEY ("id")
);
