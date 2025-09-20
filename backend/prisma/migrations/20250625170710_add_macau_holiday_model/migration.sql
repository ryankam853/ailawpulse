-- CreateEnum
CREATE TYPE "HolidayType" AS ENUM ('PUBLIC', 'TRADITIONAL', 'SPECIAL');

-- CreateTable
CREATE TABLE "MacauHoliday" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameEn" TEXT,
    "date" TIMESTAMP(3) NOT NULL,
    "type" "HolidayType" NOT NULL DEFAULT 'PUBLIC',
    "isRecurring" BOOLEAN NOT NULL DEFAULT false,
    "description" TEXT,
    "year" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MacauHoliday_pkey" PRIMARY KEY ("id")
);
