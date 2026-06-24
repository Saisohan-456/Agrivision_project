import { apiHandler } from "@/lib/api";
import { getAIMarketPrices, marketAdvice } from "@/lib/market";
import { databaseEnabled, prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  return apiHandler(request, async () => {
    const url = new URL(request.url);
    const district = (url.searchParams.get("district") ?? "").trim();
    const crop = (url.searchParams.get("crop") ?? "").trim();
    const state = (url.searchParams.get("state") ?? "").trim();

    // ── 1. Try DB first ───────────────────────────────────────────────────
    if (databaseEnabled) {
      const allPrices = await prisma.marketPrice.findMany({
        orderBy: { updatedAt: "desc" },
        take: 50
      });

      const prices = allPrices.filter((price) => {
        const districtOk = district
          ? price.district.toLowerCase().includes(district.toLowerCase())
          : true;
        const cropOk = crop
          ? price.crop.toLowerCase().includes(crop.toLowerCase())
          : true;
        return districtOk && cropOk;
      });

      if (prices.length > 0) {
        return {
          prices: prices.map((price) => ({
            ...price,
            history: JSON.parse(price.history as string),
            advice: marketAdvice({
              crop: price.crop,
              mandi: price.mandi,
              district: price.district,
              msp: price.msp,
              marketPrice: price.marketPrice,
              trend: price.trend as "Up" | "Stable" | "Down",
              demand: price.demand as "Low" | "Medium" | "High",
              history: JSON.parse(price.history as string)
            })
          })),
          source: "database"
        };
      }
    }

    // ── 2. AI fallback — generate market intelligence for any district ────
    if (!district) {
      // No filter at all and no DB data → return empty with helpful message
      return {
        prices: [],
        source: "empty",
        hint: "Enter a district name to get market prices"
      };
    }

    // Determine state from district if not provided
    const stateForAI = state || "India";
    const cropsForAI = crop ? [crop] : [];

    // If no specific crop, fetch prices for common crops in this region
    const defaultCrops = cropsForAI.length > 0
      ? cropsForAI
      : ["Rice", "Wheat", "Cotton", "Groundnut", "Chilli", "Maize", "Soybean", "Onion"];

    let aiPrices = [];
    let isFallback = false;

    try {
      aiPrices = await getAIMarketPrices(district, stateForAI, defaultCrops);
    } catch (e) {
      isFallback = true;
      aiPrices = defaultCrops.map((c) => {
        let msp = 0;
        let marketPrice = 2000;
        const cropLower = c.toLowerCase();
        if (cropLower === "rice" || cropLower === "paddy") { msp = 2300; marketPrice = 2450; }
        else if (cropLower === "wheat") { msp = 2275; marketPrice = 2380; }
        else if (cropLower === "cotton") { msp = 7121; marketPrice = 7350; }
        else if (cropLower === "groundnut") { msp = 6783; marketPrice = 6900; }
        else if (cropLower === "chilli") { msp = 0; marketPrice = 16000; }
        else if (cropLower === "onion") { msp = 0; marketPrice = 1800; }
        
        return {
          crop: c,
          mandi: `${district} Mandi`,
          district,
          state: stateForAI,
          msp,
          marketPrice,
          trend: "Stable" as const,
          demand: "Medium" as const,
          history: [
            { date: "2026-06-10", price: marketPrice - 50, msp },
            { date: "2026-06-12", price: marketPrice, msp }
          ]
        };
      });
    }

    if (databaseEnabled && aiPrices.length > 0) {
      try {
        for (const p of aiPrices) {
          await prisma.marketPrice.upsert({
            where: {
              crop_mandi_district: {
                crop: p.crop,
                mandi: p.mandi,
                district: p.district
              }
            },
            update: {
              marketPrice: p.marketPrice,
              msp: p.msp,
              trend: p.trend,
              demand: p.demand,
              history: JSON.stringify(p.history),
              updatedAt: new Date()
            },
            create: {
              crop: p.crop,
              mandi: p.mandi,
              district: p.district,
              marketPrice: p.marketPrice,
              msp: p.msp,
              trend: p.trend,
              demand: p.demand,
              history: JSON.stringify(p.history)
            }
          });
        }
      } catch (e) {
        console.error("Failed to cache AI prices to DB:", e);
      }
    }

    const filteredAiPrices = crop
      ? aiPrices.filter((p) =>
          p.crop.toLowerCase().includes(crop.toLowerCase()) ||
          crop.toLowerCase().includes(p.crop.toLowerCase())
        )
      : aiPrices;

    return {
      prices: filteredAiPrices.map((price) => ({
        ...price,
        advice: marketAdvice(price)
      })),
      source: isFallback ? "local_estimate" : "ai_estimate",
      disclaimer: "Prices are estimates based on 2024-25 MSP rates and seasonal patterns. Verify at your local mandi before selling."
    };
  });
}
