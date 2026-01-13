/*
  Warnings:

  - You are about to drop the column `authorId` on the `Offer` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Offer" DROP CONSTRAINT "Offer_authorId_fkey";

-- DropIndex
DROP INDEX "Offer_authorId_idx";

-- AlterTable
ALTER TABLE "Offer" DROP COLUMN "authorId",
ADD COLUMN     "userId" TEXT;

-- CreateIndex
CREATE INDEX "Offer_userId_idx" ON "Offer"("userId");

-- AddForeignKey
ALTER TABLE "Offer" ADD CONSTRAINT "Offer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
