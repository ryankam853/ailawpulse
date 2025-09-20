/*
  Warnings:

  - You are about to drop the column `coLawyerIds` on the `Case` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Case" DROP COLUMN "coLawyerIds",
ADD COLUMN     "externalLawyers" TEXT[];

-- CreateTable
CREATE TABLE "_CaseCoLawyers" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_CaseCoLawyers_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_CaseCoLawyers_B_index" ON "_CaseCoLawyers"("B");

-- AddForeignKey
ALTER TABLE "_CaseCoLawyers" ADD CONSTRAINT "_CaseCoLawyers_A_fkey" FOREIGN KEY ("A") REFERENCES "Case"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CaseCoLawyers" ADD CONSTRAINT "_CaseCoLawyers_B_fkey" FOREIGN KEY ("B") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
