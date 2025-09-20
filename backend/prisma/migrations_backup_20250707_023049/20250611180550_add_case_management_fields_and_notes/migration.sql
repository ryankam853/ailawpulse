-- CreateEnum
CREATE TYPE "CasePriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'URGENT');

-- CreateEnum
CREATE TYPE "CaseSource" AS ENUM ('REFERRAL', 'WALK_IN', 'WEBSITE', 'SOCIAL_MEDIA', 'OTHER');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "CaseStatus" ADD VALUE 'PENDING';
ALTER TYPE "CaseStatus" ADD VALUE 'IN_PROGRESS';
ALTER TYPE "CaseStatus" ADD VALUE 'ON_HOLD';

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "CaseType" ADD VALUE 'CORPORATE';
ALTER TYPE "CaseType" ADD VALUE 'FAMILY';
ALTER TYPE "CaseType" ADD VALUE 'INTELLECTUAL_PROPERTY';
ALTER TYPE "CaseType" ADD VALUE 'LABOR';
