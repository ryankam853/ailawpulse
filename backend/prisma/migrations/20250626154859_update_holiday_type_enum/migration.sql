/*
  Warnings:

  - The values [PUBLIC,TRADITIONAL,SPECIAL] on the enum `HolidayType` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "HolidayType_new" AS ENUM ('GENERAL_PUBLIC', 'MANDATORY', 'CIVIL_SERVANT_EXEMPT', 'CIVIL_SERVANT_MAKEUP');
ALTER TABLE "MacauHoliday" ALTER COLUMN "type" DROP DEFAULT;
ALTER TABLE "MacauHoliday" ALTER COLUMN "type" TYPE "HolidayType_new" USING ("type"::text::"HolidayType_new");
ALTER TYPE "HolidayType" RENAME TO "HolidayType_old";
ALTER TYPE "HolidayType_new" RENAME TO "HolidayType";
DROP TYPE "HolidayType_old";
ALTER TABLE "MacauHoliday" ALTER COLUMN "type" SET DEFAULT 'GENERAL_PUBLIC';
COMMIT;

-- AlterTable
ALTER TABLE "MacauHoliday" ALTER COLUMN "type" SET DEFAULT 'GENERAL_PUBLIC';
