/*
  Warnings:

  - You are about to drop the column `opposingClient` on the `Case` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Case" DROP COLUMN "opposingClient",
ADD COLUMN     "opposingParty" TEXT;
