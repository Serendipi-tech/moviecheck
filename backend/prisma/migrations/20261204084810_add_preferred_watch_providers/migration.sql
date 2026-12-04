-- AlterTable
ALTER TABLE "User" ADD COLUMN     "preferredWatchProviderIds" INTEGER[] DEFAULT ARRAY[]::INTEGER[];
