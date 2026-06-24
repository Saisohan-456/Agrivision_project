import { z } from "zod";
import type { CropRecommendation, Season, WeatherIntelligence } from "@/types/domain";
import { baselineRecommendations } from "@/lib/mock-data";
import { generateJson } from "@/lib/openai";
import { logger } from "@/lib/logger";

type CropRequest = {
  district: string;
  state: string;
  season: Season;
  soilType: string;
  irrigationSource: string;
  weather?: WeatherIntelligence;
};

const cropAiSchema = z.object({
  recommendations: z.array(
    z.object({
      crop: z.string(),
      localName: z.string(),
      season: z.enum(["Kharif", "Rabi", "Zaid"]),
      suitabilityScore: z.number(),
      expectedYield: z.string(),
      expectedProfit: z.number(),
      marketDemand: z.enum(["Low", "Medium", "High"]),
      riskLevel: z.enum(["Low", "Medium", "High"]),
      waterNeed: z.enum(["Low", "Medium", "High"]),
      explanation: z.string()
    })
  )
});

export async function recommendCrops(input: CropRequest): Promise<CropRecommendation[]> {
  const today = new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  const weatherAlerts = input.weather?.alerts?.join(", ") || "none";
  const rainInfo = input.weather 
    ? `Current temperature is ${input.weather.current.temperature}°C, rainfall sum is ${input.weather.current.rainfall}mm.`
    : "No current live weather data.";

  const prompt = `You are a crop planning and agronomy expert for India. Provide custom crop recommendations for the following farming inputs:
State: "${input.state}"
District: "${input.district}"
Season: "${input.season}"
Soil Type: "${input.soilType}"
Water/Irrigation Source: "${input.irrigationSource}"
Weather Context: ${rainInfo} Weather alerts: ${weatherAlerts}.

Suggest exactly 4 highly profitable and suitable crops that a farmer can sow in these conditions.
For EACH recommended crop, provide:
1. crop: Crop name in English
2. localName: Local name in Hindi or Telugu/local language + English (e.g. 'Paddy / धान' or 'Groundnut / వేరుశెనగ')
3. season: Must be exactly "${input.season}"
4. suitabilityScore: 0 to 100 based on fit with soil, season, and irrigation
5. expectedYield: Expected output range (e.g. '4.5-5.8 t/ha' or '15-22 q/acre')
6. expectedProfit: Realistic expected profit per acre in INR (number value only)
7. marketDemand: "Low", "Medium", or "High"
8. riskLevel: "Low", "Medium", or "High"
9. waterNeed: "Low", "Medium", or "High"
10. explanation: 1-2 sentence explanation of why this crop is recommended for this district and soil.

Your response MUST be a JSON object containing a single "recommendations" key, whose value is an array of crop objects matching the schema.
Example format:
{
  "recommendations": [
    {
      "crop": "Paddy",
      "localName": "Paddy / धान",
      "season": "${input.season}",
      "suitabilityScore": 92,
      "expectedYield": "20-25 q/acre",
      "expectedProfit": 38000,
      "marketDemand": "High",
      "riskLevel": "Low",
      "waterNeed": "High",
      "explanation": "Paddy is recommended because clayey loam soil and canal irrigation provide optimal conditions."
    }
  ]
}`;

  try {
    const result = await generateJson({
      schema: cropAiSchema,
      schemaName: "crop_recommendations",
      fallback: { recommendations: [] },
      system: "You are an expert Indian agronomist assisting farmers with profit-optimized crop selection based on location, weather, and soil.",
      prompt
    });

    if (result.recommendations && result.recommendations.length > 0) {
      return result.recommendations;
    }
  } catch (error) {
    logger.warn({ error }, "recommend_crops_error_using_baseline");
  }

  // Fallback to baseline recommendations filtered by season
  return baselineRecommendations.filter(r => r.season === input.season).slice(0, 4);
}
