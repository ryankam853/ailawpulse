/*
  Warnings:

  - You are about to drop the column `opposingParty` on the `Case` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Case" DROP COLUMN "opposingParty",
ADD COLUMN     "opposingPartyId" TEXT;

-- AddForeignKey
ALTER TABLE "Case" ADD CONSTRAINT "Case_opposingPartyId_fkey" FOREIGN KEY ("opposingPartyId") REFERENCES "Client"("id") ON DELETE SET NULL ON UPDATE CASCADE;
