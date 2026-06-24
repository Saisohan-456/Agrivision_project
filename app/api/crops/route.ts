import { apiHandler, parseJson } from "@/lib/api";
import { recommendCrops } from "@/lib/crops";
import { databaseEnabled, prisma } from "@/lib/prisma";
import { getWeatherForLocation } from "@/lib/weather";
import { cropRequestSchema } from "@/lib/validation";

function getCurrentSeason(): "Kharif" | "Rabi" | "Zaid" {
  const month = new Date().getMonth() + 1;
  if (month >= 6 && month <= 10) return "Kharif";
  if (month >= 11 || month <= 4) return "Rabi";
  return "Zaid";
}

export async function GET(request: Request) {
  return apiHandler(request, async () => {
    const url = new URL(request.url);
    const district = (url.searchParams.get("district") || "").trim();
    const state = (url.searchParams.get("state") || "").trim();

    if (databaseEnabled && district && state) {
      const cached = await prisma.cropRecommendation.findMany({
        where: { district, state },
        orderBy: { createdAt: "desc" },
        take: 4
      });
      if (cached.length >= 4) {
        return { recommendations: cached };
      }
    }

    const finalDistrict = district || "Guntur";
    const finalState = state || "Andhra Pradesh";
    const season = getCurrentSeason();

    const recommendations = await recommendCrops({
      district: finalDistrict,
      state: finalState,
      season,
      soilType: "Black cotton soil",
      irrigationSource: "Canal + borewell"
    });

    if (databaseEnabled && district && state && recommendations.length > 0) {
      try {
        await prisma.cropRecommendation.createMany({
          data: recommendations.map((r) => ({
            crop: r.crop,
            localName: r.localName,
            season: r.season,
            suitabilityScore: r.suitabilityScore,
            expectedYield: r.expectedYield,
            expectedProfit: r.expectedProfit,
            marketDemand: r.marketDemand,
            riskLevel: r.riskLevel,
            waterNeed: r.waterNeed,
            explanation: r.explanation,
            district: finalDistrict,
            state: finalState
          }))
        });
      } catch (e) {
        console.error("Failed to cache recommendations to DB:", e);
      }
    }

    return { recommendations };
  });
}

export async function POST(request: Request) {
  return apiHandler(request, async () => {
    const input = await parseJson(request, cropRequestSchema);

    // Try database cache first
    if (databaseEnabled) {
      const cached = await prisma.cropRecommendation.findMany({
        where: {
          district: input.district,
          state: input.state,
          season: input.season
        },
        orderBy: { createdAt: "desc" },
        take: 4
      });
      if (cached.length >= 4) {
        return { recommendations: cached };
      }
    }

    const weather =
      input.latitude && input.longitude ? await getWeatherForLocation(input.latitude, input.longitude) : undefined;
    const recommendations = await recommendCrops({ ...input, weather });

    if (databaseEnabled && recommendations.length > 0) {
      try {
        await prisma.cropRecommendation.createMany({
          data: recommendations.map((r) => ({
            crop: r.crop,
            localName: r.localName,
            season: r.season,
            suitabilityScore: r.suitabilityScore,
            expectedYield: r.expectedYield,
            expectedProfit: r.expectedProfit,
            marketDemand: r.marketDemand,
            riskLevel: r.riskLevel,
            waterNeed: r.waterNeed,
            explanation: r.explanation,
            district: input.district,
            state: input.state
          }))
        });
      } catch (e) {
        console.error("Failed to cache recommendations to DB:", e);
      }
    }

    return { recommendations, weather };
  });
}
