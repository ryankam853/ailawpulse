-- AlterTable
ALTER TABLE "Case" ADD COLUMN     "intermediaryId" TEXT;

-- AddForeignKey
ALTER TABLE "Case" ADD CONSTRAINT "Case_intermediaryId_fkey" FOREIGN KEY ("intermediaryId") REFERENCES "Intermediary"("id") ON DELETE SET NULL ON UPDATE CASCADE;
