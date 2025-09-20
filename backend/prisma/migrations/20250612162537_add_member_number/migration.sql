/*
  Warnings:

  - A unique constraint covering the columns `[memberNumber]` on the table `Client` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Client" ADD COLUMN     "memberNumber" SERIAL NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Client_memberNumber_key" ON "Client"("memberNumber");
