/*
  Warnings:

  - You are about to drop the column `opposingPartyId` on the `Case` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Case" DROP CONSTRAINT "Case_opposingPartyId_fkey";

-- AlterTable
ALTER TABLE "Case" DROP COLUMN "opposingPartyId",
ADD COLUMN     "opposingParty" TEXT;
