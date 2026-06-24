-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT,
    "googleId" TEXT,
    "role" TEXT NOT NULL DEFAULT 'FARMER',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "FarmLocation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "latitude" REAL NOT NULL,
    "longitude" REAL NOT NULL,
    "district" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "soilType" TEXT NOT NULL,
    "irrigationSource" TEXT NOT NULL,
    "userId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "FarmLocation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "WeatherData" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "latitude" REAL NOT NULL,
    "longitude" REAL NOT NULL,
    "temperature" REAL NOT NULL,
    "humidity" REAL NOT NULL,
    "windSpeed" REAL NOT NULL,
    "rainfall" REAL NOT NULL,
    "uvIndex" REAL NOT NULL,
    "condition" TEXT NOT NULL,
    "forecast" TEXT NOT NULL,
    "recommendations" TEXT NOT NULL,
    "alerts" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "CropRecommendation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "crop" TEXT NOT NULL,
    "localName" TEXT NOT NULL,
    "season" TEXT NOT NULL,
    "suitabilityScore" INTEGER NOT NULL,
    "expectedYield" TEXT NOT NULL,
    "expectedProfit" INTEGER NOT NULL,
    "marketDemand" TEXT NOT NULL,
    "riskLevel" TEXT NOT NULL,
    "waterNeed" TEXT NOT NULL,
    "explanation" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "PestReport" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "crop" TEXT NOT NULL,
    "pestName" TEXT NOT NULL,
    "localName" TEXT NOT NULL,
    "scientificName" TEXT NOT NULL,
    "diseaseName" TEXT NOT NULL,
    "confidenceScore" REAL NOT NULL,
    "severityLevel" TEXT NOT NULL,
    "symptoms" TEXT NOT NULL,
    "causes" TEXT NOT NULL,
    "spreadInformation" TEXT NOT NULL,
    "treatments" TEXT NOT NULL,
    "preventiveMeasures" TEXT NOT NULL,
    "confidenceBreakdown" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "QualityReport" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "produce" TEXT NOT NULL,
    "grade" TEXT NOT NULL,
    "qualityScore" INTEGER NOT NULL,
    "freshnessScore" INTEGER NOT NULL,
    "colorScore" INTEGER NOT NULL,
    "defectScore" INTEGER NOT NULL,
    "diseaseSigns" TEXT NOT NULL,
    "marketValueEstimate" REAL NOT NULL,
    "priceMultiplier" REAL NOT NULL,
    "confidenceBreakdown" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "MarketPrice" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "crop" TEXT NOT NULL,
    "mandi" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "msp" INTEGER NOT NULL,
    "marketPrice" INTEGER NOT NULL,
    "trend" TEXT NOT NULL,
    "demand" TEXT NOT NULL,
    "history" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "ChatHistory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT,
    "role" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "language" TEXT NOT NULL,
    "metadata" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ChatHistory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "FarmLocation_district_state_idx" ON "FarmLocation"("district", "state");

-- CreateIndex
CREATE INDEX "WeatherData_latitude_longitude_idx" ON "WeatherData"("latitude", "longitude");

-- CreateIndex
CREATE INDEX "CropRecommendation_crop_district_season_idx" ON "CropRecommendation"("crop", "district", "season");

-- CreateIndex
CREATE INDEX "PestReport_crop_severityLevel_idx" ON "PestReport"("crop", "severityLevel");

-- CreateIndex
CREATE INDEX "QualityReport_produce_grade_idx" ON "QualityReport"("produce", "grade");

-- CreateIndex
CREATE INDEX "MarketPrice_crop_district_idx" ON "MarketPrice"("crop", "district");

-- CreateIndex
CREATE UNIQUE INDEX "MarketPrice_crop_mandi_district_key" ON "MarketPrice"("crop", "mandi", "district");

-- CreateIndex
CREATE INDEX "ChatHistory_userId_createdAt_idx" ON "ChatHistory"("userId", "createdAt");
