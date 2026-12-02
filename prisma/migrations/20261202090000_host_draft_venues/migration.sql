-- CreateEnum
CREATE TYPE "VenueStatus" AS ENUM ('draft');

-- CreateEnum
CREATE TYPE "Amenity" AS ENUM ('parking', 'fast_wifi', 'quiet', 'phone_booth');

-- CreateEnum
CREATE TYPE "SpaceType" AS ENUM ('hot_desk', 'private_office', 'meeting_room');

-- CreateEnum
CREATE TYPE "BookingLength" AS ENUM ('hourly', 'half_day', 'full_day');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "hostTermsAcceptedAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "Venue" (
    "id" TEXT NOT NULL,
    "hostId" TEXT NOT NULL,
    "status" "VenueStatus" NOT NULL DEFAULT 'draft',
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "addressLine1" TEXT NOT NULL,
    "addressLine2" TEXT,
    "city" TEXT NOT NULL,
    "postcode" TEXT NOT NULL,
    "localAuthority" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "amenities" "Amenity"[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Venue_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OpeningHours" (
    "id" TEXT NOT NULL,
    "venueId" TEXT NOT NULL,
    "dayOfWeek" INTEGER NOT NULL,
    "opensAt" INTEGER NOT NULL,
    "closesAt" INTEGER NOT NULL,

    CONSTRAINT "OpeningHours_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Space" (
    "id" TEXT NOT NULL,
    "venueId" TEXT NOT NULL,
    "type" "SpaceType" NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "deskCount" INTEGER,
    "capacity" INTEGER,
    "minimumNoticeHours" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Space_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SpacePrice" (
    "id" TEXT NOT NULL,
    "spaceId" TEXT NOT NULL,
    "bookingLength" "BookingLength" NOT NULL,
    "pricePence" INTEGER NOT NULL,

    CONSTRAINT "SpacePrice_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Venue_hostId_idx" ON "Venue"("hostId");

-- CreateIndex
CREATE UNIQUE INDEX "OpeningHours_venueId_dayOfWeek_key" ON "OpeningHours"("venueId", "dayOfWeek");

-- CreateIndex
CREATE INDEX "Space_venueId_idx" ON "Space"("venueId");

-- CreateIndex
CREATE UNIQUE INDEX "SpacePrice_spaceId_bookingLength_key" ON "SpacePrice"("spaceId", "bookingLength");

-- AddForeignKey
ALTER TABLE "Venue" ADD CONSTRAINT "Venue_hostId_fkey" FOREIGN KEY ("hostId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OpeningHours" ADD CONSTRAINT "OpeningHours_venueId_fkey" FOREIGN KEY ("venueId") REFERENCES "Venue"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Space" ADD CONSTRAINT "Space_venueId_fkey" FOREIGN KEY ("venueId") REFERENCES "Venue"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpacePrice" ADD CONSTRAINT "SpacePrice_spaceId_fkey" FOREIGN KEY ("spaceId") REFERENCES "Space"("id") ON DELETE CASCADE ON UPDATE CASCADE;

