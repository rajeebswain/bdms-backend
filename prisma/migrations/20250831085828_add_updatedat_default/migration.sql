/*
  Warnings:

  - The values [IN_SERVICE,UNDER_MAINTENANCE] on the enum `BusStatus` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `address` on the `Location` table. All the data in the column will be lost.
  - You are about to drop the column `type` on the `Location` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `Location` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `Tenant` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `User` table. All the data in the column will be lost.
  - The primary key for the `UserLocation` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - A unique constraint covering the columns `[userId,locationId]` on the table `UserLocation` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `name` to the `Location` table without a default value. This is not possible if the table is not empty.
  - Made the column `tenantId` on table `User` required. This step will fail if there are existing NULL values in that column.
  - The required column `id` was added to the `UserLocation` table with a prisma-level default value. This is not possible if the table is not empty. Please add this column as optional, then populate it before making it required.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "public"."BusStatus_new" AS ENUM ('ACTIVE', 'INACTIVE', 'MAINTENANCE', 'RETIRED');
ALTER TABLE "public"."Bus" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "public"."Bus" ALTER COLUMN "status" TYPE "public"."BusStatus_new" USING ("status"::text::"public"."BusStatus_new");
ALTER TYPE "public"."BusStatus" RENAME TO "BusStatus_old";
ALTER TYPE "public"."BusStatus_new" RENAME TO "BusStatus";
DROP TYPE "public"."BusStatus_old";
ALTER TABLE "public"."Bus" ALTER COLUMN "status" SET DEFAULT 'ACTIVE';
COMMIT;

-- DropForeignKey
ALTER TABLE "public"."Bus" DROP CONSTRAINT "Bus_tenantId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Location" DROP CONSTRAINT "Location_tenantId_fkey";

-- DropForeignKey
ALTER TABLE "public"."User" DROP CONSTRAINT "User_tenantId_fkey";

-- DropForeignKey
ALTER TABLE "public"."UserLocation" DROP CONSTRAINT "UserLocation_locationId_fkey";

-- DropForeignKey
ALTER TABLE "public"."UserLocation" DROP CONSTRAINT "UserLocation_userId_fkey";

-- AlterTable
ALTER TABLE "public"."Bus" ADD COLUMN     "make" TEXT,
ADD COLUMN     "model" TEXT,
ADD COLUMN     "year" INTEGER;

-- AlterTable
ALTER TABLE "public"."Location" DROP COLUMN "address",
DROP COLUMN "type",
DROP COLUMN "updatedAt",
ADD COLUMN     "name" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "public"."Tenant" DROP COLUMN "updatedAt";

-- AlterTable
ALTER TABLE "public"."User" DROP COLUMN "updatedAt",
ALTER COLUMN "tenantId" SET NOT NULL;

-- AlterTable
ALTER TABLE "public"."UserLocation" DROP CONSTRAINT "UserLocation_pkey",
ADD COLUMN     "id" TEXT NOT NULL,
ADD CONSTRAINT "UserLocation_pkey" PRIMARY KEY ("id");

-- DropEnum
DROP TYPE "public"."LocationType";

-- CreateIndex
CREATE UNIQUE INDEX "UserLocation_userId_locationId_key" ON "public"."UserLocation"("userId", "locationId");

-- AddForeignKey
ALTER TABLE "public"."Location" ADD CONSTRAINT "Location_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "public"."Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."User" ADD CONSTRAINT "User_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "public"."Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."UserLocation" ADD CONSTRAINT "UserLocation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."UserLocation" ADD CONSTRAINT "UserLocation_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "public"."Location"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Bus" ADD CONSTRAINT "Bus_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "public"."Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
