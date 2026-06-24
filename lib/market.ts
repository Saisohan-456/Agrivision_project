import { z } from "zod";
import type { MarketPrice } from "@/types/domain";
import { generateJson } from "@/lib/openai";
import { logger } from "@/lib/logger";
import { marketPrices as mockMarketPrices } from "@/lib/mock-data";

export function marketAdvice(price: MarketPrice): string {
  const premiumOverMsp = price.msp ? (price.marketPrice - price.msp) / price.msp : 0;
  if (price.trend === "Down" && (price.msp === 0 || premiumOverMsp > 0.06)) return "Sell Now";
  if (price.trend === "Up" && price.demand !== "Low") return "Hold for Better Price";
  if (price.msp > 0 && price.marketPrice < price.msp) return "Use MSP procurement if available";
  return "Sell in batches";
}

// ── AI-powered market intelligence ────────────────────────────────────────
const marketAiSchema = z.object({
  prices: z.array(
    z.object({
      crop: z.string(),
      mandi: z.string(),
      district: z.string(),
      msp: z.preprocess((val) => {
        if (typeof val === "string") {
          const num = parseFloat(val);
          return isNaN(num) ? 0 : num;
        }
        return val === null ? 0 : val;
      }, z.number().default(0)) as z.ZodType<number>,
      marketPrice: z.preprocess((val) => {
        if (typeof val === "string") {
          const num = parseFloat(val);
          return isNaN(num) ? 0 : num;
        }
        return val === null ? 0 : val;
      }, z.number().default(0)) as z.ZodType<number>,
      trend: z.enum(["Up", "Stable", "Down"]),
      demand: z.enum(["Low", "Medium", "High"])
    })
  )
});

export async function getAIMarketPrices(
  district: string,
  state: string,
  crops: string[]
): Promise<MarketPrice[]> {
  const cropList = crops.length > 0 ? crops.join(", ") : "major crops grown in this district";
  const today = new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" });

  let prices = [];
  try {
    const result = await generateJson({
      schema: marketAiSchema,
      schemaName: "market_prices",
      fallback: { prices: [] },
      system:
        "You are an expert on Indian agricultural commodity markets, APMC mandis, and MSP rates. Provide accurate, realistic market data.",
      prompt: `Provide current mandi (APMC market) prices for ${district} district, ${state}, India for ${today}.

Crops to price: ${cropList}

For EACH crop, provide:
- crop: crop name in English
- mandi: the main mandi/APMC market name for ${district} district
- district: "${district}"
- msp: Government MSP in INR per quintal (use current 2024-25 MSP rates). If there is no MSP for this crop (e.g. Chilli, Onion, Tomato, Turmeric), return 0.
- marketPrice: Current modal/average mandi price in INR per quintal (realistic, may be above or below MSP)
- trend: "Up", "Down", or "Stable" based on seasonal patterns for ${today}
- demand: "Low", "Medium", or "High"
- unit: "quintal"

Use real 2024-25 MSP values:
- Paddy/Rice: MSP ₹2,300/quintal
- Wheat: MSP ₹2,275/quintal
- Maize: MSP ₹2,090/quintal
- Groundnut: MSP ₹6,783/quintal
- Soybean: MSP ₹4,892/quintal
- Cotton (Medium): MSP ₹7,121/quintal
- Sunflower: MSP ₹7,280/quintal
- Sorghum/Jowar: MSP ₹3,371/quintal
- Bajra/Pearl Millet: MSP ₹2,625/quintal
- Chilli: No MSP, market price typically ₹8,000-25,000/quintal
- Onion: No MSP, market price ₹500-3,000/quintal
- Tomato: No MSP, market price ₹500-4,000/quintal
- Turmeric: No MSP, typically ₹8,000-18,000/quintal
- Sugarcane: FRP ₹340/quintal
- Ragi/Finger millet: MSP ₹3,846/quintal
- Moong Dal: MSP ₹8,682/quintal
- Tur/Arhar Dal: MSP ₹7,550/quintal
- Urad Dal: MSP ₹7,400/quintal

Market prices should reflect realistic seasonal variations for ${today} and regional factors of ${state}.

Your response MUST be a JSON object containing a single "prices" key, whose value is an array of crop objects matching the schema. Do not return a plain array.
Example format:
{
  "prices": [
    {
      "crop": "Paddy",
      "mandi": "Mandi Name",
      "district": "${district}",
      "msp": 2300,
      "marketPrice": 2450,
      "trend": "Up",
      "demand": "High"
    }
  ]
}
`
    });
    prices = result.prices;
  } catch (error) {
    logger.warn({ error }, "get_ai_market_prices_error_using_mock");
    prices = crops.map((cropName) => {
      const matched = mockMarketPrices.find((m) => m.crop.toLowerCase() === cropName.toLowerCase());
      if (matched) {
        return {
          crop: matched.crop,
          mandi: matched.mandi,
          district: district,
          msp: matched.msp,
          marketPrice: matched.marketPrice,
          trend: matched.trend,
          demand: matched.demand
        };
      }
      return {
        crop: cropName,
        mandi: `${district} Mandi`,
        district: district,
        msp: 0,
        marketPrice: 2000,
        trend: "Stable" as const,
        demand: "Medium" as const
      };
    });
  }

  return prices.map((p) => ({
    ...p,
    id: `ai-${p.crop}-${p.district}`,
    history: generatePriceHistory(p.marketPrice, p.trend),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }));
}

function generatePriceHistory(
  currentPrice: number,
  trend: "Up" | "Down" | "Stable"
): Array<{ date: string; price: number; msp?: number }> {
  const history = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i * 5);
    const variation = trend === "Up" ? -i * 0.02 : trend === "Down" ? i * 0.02 : 0;
    const price = Math.round(currentPrice * (1 + variation + (Math.random() - 0.5) * 0.03));
    history.push({ date: d.toISOString().split("T")[0], price });
  }
  return history;
}
