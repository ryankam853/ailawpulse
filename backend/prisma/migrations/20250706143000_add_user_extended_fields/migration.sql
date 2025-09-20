-- CreateEnum
-- This migration adds extended fields to the User table

-- Add new fields to User table
ALTER TABLE "User" ADD COLUMN "birthDate" TIMESTAMP(3);
ALTER TABLE "User" ADD COLUMN "contactAddress" TEXT;
ALTER TABLE "User" ADD COLUMN "phoneNumbers" TEXT[];
ALTER TABLE "User" ADD COLUMN "idNumber" TEXT;
ALTER TABLE "User" ADD COLUMN "idType" TEXT; 