-- CreateEnum
CREATE TYPE "TirePosition" AS ENUM ('FRONT_LEFT', 'FRONT_RIGHT', 'REAR_LEFT', 'REAR_RIGHT');

-- CreateEnum
CREATE TYPE "TireSetType" AS ENUM ('ALL_SEASON', 'WINTER');

-- CreateEnum
CREATE TYPE "TireEventType" AS ENUM ('INSTALL', 'UNINSTALL', 'ROTATION', 'SEASON_SWAP');

-- CreateTable
CREATE TABLE "Car" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "name" TEXT NOT NULL,
    "make" TEXT,
    "model" TEXT,
    "year" INTEGER,
    "vin" TEXT,
    "currentTireSetId" TEXT,

    CONSTRAINT "Car_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TireSet" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "carId" TEXT NOT NULL,
    "type" "TireSetType" NOT NULL,
    "name" TEXT NOT NULL,
    "size" TEXT NOT NULL,
    "purchaseDate" TIMESTAMP(3),
    "initialInstall" TIMESTAMP(3),
    "isActive" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "TireSet_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TireEvent" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "date" TIMESTAMP(3) NOT NULL,
    "odometer" INTEGER NOT NULL,
    "type" "TireEventType" NOT NULL,
    "carId" TEXT NOT NULL,
    "tireSetId" TEXT,
    "details" JSONB,
    "notes" TEXT,

    CONSTRAINT "TireEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Car_vin_key" ON "Car"("vin");

-- CreateIndex
CREATE UNIQUE INDEX "Car_currentTireSetId_key" ON "Car"("currentTireSetId");

-- CreateIndex
CREATE INDEX "TireSet_carId_idx" ON "TireSet"("carId");

-- CreateIndex
CREATE INDEX "TireSet_isActive_idx" ON "TireSet"("isActive");

-- CreateIndex
CREATE INDEX "TireEvent_carId_date_idx" ON "TireEvent"("carId", "date");

-- CreateIndex
CREATE INDEX "TireEvent_tireSetId_idx" ON "TireEvent"("tireSetId");

-- CreateIndex
CREATE INDEX "TireEvent_type_idx" ON "TireEvent"("type");

-- AddForeignKey
ALTER TABLE "Car" ADD CONSTRAINT "Car_currentTireSetId_fkey" FOREIGN KEY ("currentTireSetId") REFERENCES "TireSet"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TireSet" ADD CONSTRAINT "TireSet_carId_fkey" FOREIGN KEY ("carId") REFERENCES "Car"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TireEvent" ADD CONSTRAINT "TireEvent_carId_fkey" FOREIGN KEY ("carId") REFERENCES "Car"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TireEvent" ADD CONSTRAINT "TireEvent_tireSetId_fkey" FOREIGN KEY ("tireSetId") REFERENCES "TireSet"("id") ON DELETE SET NULL ON UPDATE CASCADE;
