-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "AvatarId" ADD VALUE 'FANTASMA';
ALTER TYPE "AvatarId" ADD VALUE 'STREGA';
ALTER TYPE "AvatarId" ADD VALUE 'ALIENO';
ALTER TYPE "AvatarId" ADD VALUE 'FARFALLA';
ALTER TYPE "AvatarId" ADD VALUE 'SOLE';
ALTER TYPE "AvatarId" ADD VALUE 'PALLONCINO';
