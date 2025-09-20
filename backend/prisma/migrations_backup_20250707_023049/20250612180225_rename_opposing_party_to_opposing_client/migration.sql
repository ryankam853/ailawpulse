/*
  Warnings:

  - You are about to drop the column `opposingParty` on the `Case` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Case" DROP COLUMN "opposingParty",
ADD COLUMN     "opposingClient" TEXT;
