import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { createRequire } from "module";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const prisma = new PrismaClient();

const farmLocations = [
  {
    id: "loc-demo-guntur",
    name: "Demo Farm",
    latitude: 16.3067,
    longitude: 80.4365,
    district: "Guntur",
    state: "Andhra Pradesh",
    soilType: "Black cotton soil",
    irrigationSource: "Canal + borewell"
  },
  {
    id: "loc-demo-warangal",
    name: "Red Soil Plot",
    latitude: 17.9689,
    longitude: 79.5941,
    district: "Warangal",
    state: "Telangana",
    soilType: "Red sandy loam",
    irrigationSource: "Drip irrigation"
  }
];

const forecast = Array.from({ length: 7 }).map((_, index) => ({
  date: new Date(Date.now() + index * 86400000).toISOString(),
  temperatureMin: 24 + (index % 3),
  temperatureMax: 32 + (index % 4),
  rainfall: [7, 12, 4, 0, 18, 9, 3][index],
  humidity: [68, 72, 66, 61, 76, 70, 65][index],
  condition: ["Cloudy", "Rain", "Clear", "Sunny", "Rain", "Cloudy", "Clear"][index]
}));

const recommendations = [
  {
    crop: "Rice",
    localName: "వరి / धान",
    season: "Kharif",
    suitabilityScore: 92,
    expectedYield: "5.2-6.4 t/ha",
    expectedProfit: 68000,
    marketDemand: "High",
    riskLevel: "Medium",
    waterNeed: "High",
    explanation: "Strong rainfall support, canal access, and mandi prices above MSP make rice a reliable Kharif option.",
    district: "Guntur",
    state: "Andhra Pradesh"
  },
  {
    crop: "Groundnut",
    localName: "వేరుశెనగ / मूंगफली",
    season: "Kharif",
    suitabilityScore: 88,
    expectedYield: "2.1-2.8 t/ha",
    expectedProfit: 52000,
    marketDemand: "Medium",
    riskLevel: "Low",
    waterNeed: "Medium",
    explanation: "Groundnut balances water use and price risk, especially in red sandy loam and moderate rainfall pockets.",
    district: "Guntur",
    state: "Andhra Pradesh"
  },
  {
    crop: "Cotton",
    localName: "పత్తి / कपास",
    season: "Kharif",
    suitabilityScore: 82,
    expectedYield: "1.8-2.4 t/ha",
    expectedProfit: 61000,
    marketDemand: "Medium",
    riskLevel: "High",
    waterNeed: "Medium",
    explanation: "Cotton has attractive prices, but pest monitoring and timely spray windows are essential.",
    district: "Warangal",
    state: "Telangana"
  }
];

const marketPrices = [
  {
    crop: "Rice",
    mandi: "Guntur",
    district: "Guntur",
    msp: 2300,
    marketPrice: 2520,
    trend: "Up",
    demand: "High",
    history: [
      { date: "2026-06-07", price: 2410, msp: 2300 },
      { date: "2026-06-08", price: 2440, msp: 2300 },
      { date: "2026-06-09", price: 2475, msp: 2300 },
      { date: "2026-06-10", price: 2480, msp: 2300 },
      { date: "2026-06-11", price: 2510, msp: 2300 },
      { date: "2026-06-12", price: 2520, msp: 2300 }
    ]
  },
  {
    crop: "Groundnut",
    mandi: "Kurnool",
    district: "Kurnool",
    msp: 6377,
    marketPrice: 6120,
    trend: "Stable",
    demand: "Medium",
    history: [
      { date: "2026-06-07", price: 6060, msp: 6377 },
      { date: "2026-06-08", price: 6100, msp: 6377 },
      { date: "2026-06-09", price: 6110, msp: 6377 },
      { date: "2026-06-10", price: 6140, msp: 6377 },
      { date: "2026-06-11", price: 6125, msp: 6377 },
      { date: "2026-06-12", price: 6120, msp: 6377 }
    ]
  },
  {
    crop: "Chilli",
    mandi: "Guntur",
    district: "Guntur",
    msp: 0,
    marketPrice: 15200,
    trend: "Down",
    demand: "High",
    history: [
      { date: "2026-06-07", price: 16100, msp: 0 },
      { date: "2026-06-08", price: 15900, msp: 0 },
      { date: "2026-06-09", price: 15840, msp: 0 },
      { date: "2026-06-10", price: 15580, msp: 0 },
      { date: "2026-06-11", price: 15350, msp: 0 },
      { date: "2026-06-12", price: 15200, msp: 0 }
    ]
  },
  {
    crop: "Cotton",
    mandi: "Warangal",
    district: "Warangal",
    msp: 7121,
    marketPrice: 7480,
    trend: "Up",
    demand: "Medium",
    history: [
      { date: "2026-06-07", price: 7200, msp: 7121 },
      { date: "2026-06-08", price: 7310, msp: 7121 },
      { date: "2026-06-09", price: 7350, msp: 7121 },
      { date: "2026-06-10", price: 7410, msp: 7121 },
      { date: "2026-06-11", price: 7435, msp: 7121 },
      { date: "2026-06-12", price: 7480, msp: 7121 }
    ]
  }
];

async function main() {
  const user = await prisma.user.upsert({
    where: { email: "farmer@example.com" },
    update: {},
    create: {
      email: "farmer@example.com",
      name: "Demo Farmer",
      passwordHash: await bcrypt.hash("password123", 10)
    }
  });

  for (const location of farmLocations) {
    await prisma.farmLocation.upsert({
      where: { id: location.id },
      update: { ...location, userId: user.id },
      create: { ...location, userId: user.id }
    });
  }

  await prisma.weatherData.create({
    data: {
      latitude: farmLocations[0].latitude,
      longitude: farmLocations[0].longitude,
      temperature: 31,
      humidity: 68,
      windSpeed: 11,
      rainfall: 7,
      uvIndex: 6,
      condition: "Partly cloudy",
      forecast: JSON.stringify(forecast),
      recommendations: JSON.stringify([
        "Plan sowing in the next 5-7 days if soil moisture remains above moderate.",
        "Reduce irrigation on rainfall days and resume light irrigation after 48 hours.",
        "Apply preventive fungicide or neem spray if humidity stays above 70% for two days."
      ]),
      alerts: JSON.stringify(["Moderate rain expected in 48 hours", "High UV during afternoon field work"])
    }
  });

  for (const recommendation of recommendations) {
    await prisma.cropRecommendation.create({ data: recommendation });
  }

  await prisma.pestReport.create({
    data: {
      crop: "Rice",
      pestName: "Brown Plant Hopper",
      localName: "గోధుమ రంగు దోమ / भूरा तना फुदका",
      scientificName: "Nilaparvata lugens",
      diseaseName: "Hopper burn risk",
      confidenceScore: 0.91,
      severityLevel: "High",
      symptoms: JSON.stringify(["Yellowing and drying patches near plant base", "Sticky honeydew and sooty mould"]),
      causes: JSON.stringify(["Dense canopy with high nitrogen use", "Standing water and humid weather"]),
      spreadInformation: "Adults migrate quickly across adjacent paddy plots during humid weather.",
      treatments: JSON.stringify({
        chemical: ["Use approved pymetrozine or buprofezin after extension guidance."],
        organic: ["Spray neem seed kernel extract at 5% during early infestation."],
        biological: ["Conserve spiders and mirid bugs by avoiding unnecessary insecticide."]
      }),
      preventiveMeasures: JSON.stringify(["Use balanced nitrogen", "Scout lower stem twice a week"]),
      confidenceBreakdown: JSON.stringify([
        { label: "Pest", value: 91 },
        { label: "Severity", value: 84 },
        { label: "Leaf pattern", value: 78 },
        { label: "Treatment match", value: 88 }
      ])
    }
  });

  await prisma.qualityReport.create({
    data: {
      produce: "Tomato",
      grade: "A",
      qualityScore: 94,
      freshnessScore: 96,
      colorScore: 92,
      defectScore: 8,
      diseaseSigns: JSON.stringify(["No visible rot", "Minor surface scarring only"]),
      marketValueEstimate: 35,
      priceMultiplier: 1.2,
      confidenceBreakdown: JSON.stringify([
        { label: "Freshness", value: 96 },
        { label: "Color", value: 92 },
        { label: "Defect control", value: 88 },
        { label: "Disease absence", value: 93 }
      ])
    }
  });

  for (const price of marketPrices) {
    await prisma.marketPrice.upsert({
      where: {
        crop_mandi_district: {
          crop: price.crop,
          mandi: price.mandi,
          district: price.district
        }
      },
      update: {
        msp: price.msp,
        marketPrice: price.marketPrice,
        trend: price.trend,
        demand: price.demand,
        history: JSON.stringify(price.history)
      },
      create: {
        crop: price.crop,
        mandi: price.mandi,
        district: price.district,
        msp: price.msp,
        marketPrice: price.marketPrice,
        trend: price.trend,
        demand: price.demand,
        history: JSON.stringify(price.history)
      }
    });
  }

  console.log("Seeding complete.");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
