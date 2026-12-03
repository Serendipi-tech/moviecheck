/*
  Warnings:

  - The `avatarId` column on the `User` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "AvatarId" AS ENUM ('CIAK', 'POPCORN', 'CINEPRESA', 'TESCHIO', 'CORONA', 'ASTRONAUTA', 'ROBOT', 'GATTO_NERO', 'GUFO');

-- AlterTable
ALTER TABLE "User" DROP COLUMN "avatarId",
ADD COLUMN     "avatarId" "AvatarId";
