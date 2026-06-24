"use client";

import { useEffect, useState } from "react";
import { Bot, ChevronDown, Loader2, Search, AlertCircle } from "lucide-react";
import type { MarketPrice } from "@/types/domain";
import { marketAdvice } from "@/lib/market";
import { getDistricts, getStateNames } from "@/lib/india-locations";
import { inr } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import dynamic from "next/dynamic";

const MarketChart = dynamic(() => import("@/components/features/market-chart").then((mod) => mod.MarketChart), {
  ssr: false,
  loading: () => (
    <div className="h-72 w-full animate-pulse bg-emerald-950/20 dark:bg-emerald-900/10 rounded-xl border border-emerald-500/10 flex items-center justify-center text-sm text-emerald-400/50">
      <span>Loading Market Trends Chart...</span>
    </div>
  ),
});

const COMMON_CROPS = [
  "Rice", "Wheat", "Maize", "Sorghum", "Bajra", "Cotton", "Groundnut", "Soybean",
  "Sunflower", "Sugarcane", "Chilli", "Tomato", "Onion", "Potato", "Turmeric",
  "Tur Dal", "Moong Dal", "Urad Dal", "Ragi", "Banana"
];

export function MarketIntelligencePanel() {
  const allStates = getStateNames();
  const [selectedState, setSelectedState] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [crop, setCrop] = useState("");
  const [prices, setPrices] = useState<(MarketPrice & { advice?: string })[]>([]);
  const [loading, setLoading] = useState(false);
  const [source, setSource] = useState<"database" | "ai_estimate" | "empty" | null>(null);
  const [disclaimer, setDisclaimer] = useState<string | null>(null);
  const [searchedOnce, setSearchedOnce] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const districts = selectedState ? getDistricts(selectedState) : [];

  useEffect(() => {
    const cacheStr = typeof window !== "undefined" ? localStorage.getItem("av_market_panel_cache") : null;
    if (cacheStr) {
      try {
        const cached = JSON.parse(cacheStr);
        if (cached) {
          if (cached.selectedState) setSelectedState(cached.selectedState);
          if (cached.selectedDistrict) setSelectedDistrict(cached.selectedDistrict);
          if (cached.crop) setCrop(cached.crop);
          if (cached.prices) setPrices(cached.prices);
          if (cached.source) setSource(cached.source);
          if (cached.disclaimer) setDisclaimer(cached.disclaimer);
          if (cached.searchedOnce) setSearchedOnce(cached.searchedOnce);
        }
      } catch (e) {
        console.error("Market cache read error", e);
      }
    }
  }, []);

  async function loadPrices() {
    if (!selectedDistrict && !selectedState) {
      alert("Please select a state and district first.");
      return;
    }
    setLoading(true);
    setSearchedOnce(true);
    setError(null);
    const params = new URLSearchParams();
    const districtParam = selectedDistrict || selectedState;
    if (districtParam) params.set("district", districtParam);
    if (selectedState) params.set("state", selectedState);
    if (crop) params.set("crop", crop);

    try {
      const response = await fetch(`/api/market?${params.toString()}`);
      const payload = await response.json();
      if (payload.error) {
        setError(payload.error);
        setPrices([]);
        setSource(null);
        setDisclaimer(null);
      } else if (payload.data) {
        const prs = payload.data.prices || [];
        const src = payload.data.source || null;
        const disc = payload.data.disclaimer || null;
        setPrices(prs);
        setSource(src);
        setDisclaimer(disc);
        localStorage.setItem(
          "av_market_panel_cache",
          JSON.stringify({
            selectedState,
            selectedDistrict,
            crop,
            prices: prs,
            source: src,
            disclaimer: disc,
            searchedOnce: true
          })
        );
      }
    } catch {
      setError("Failed to fetch market prices. Please try again.");
      setPrices([]);
      setSource(null);
      setDisclaimer(null);
    }
    setLoading(false);
  }

  const selected = prices[0] ?? null;

  return (
    <div className="grid gap-5">
      {/* Search Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Market Price Search</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-4 md:grid-cols-3">
            {/* State */}
            <div className="grid gap-2">
              <Label htmlFor="market-state">State / UT</Label>
              <div className="relative">
                <select
                  id="market-state"
                  value={selectedState}
                  onChange={(e) => { setSelectedState(e.target.value); setSelectedDistrict(""); }}
                  className="w-full appearance-none rounded-lg border border-input bg-background px-4 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="">-- Select State --</option>
                  {allStates.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              </div>
            </div>

            {/* District */}
            <div className="grid gap-2">
              <Label htmlFor="market-district">District</Label>
              <div className="relative">
                <select
                  id="market-district"
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  disabled={!selectedState}
                  className="w-full appearance-none rounded-lg border border-input bg-background px-4 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
                >
                  <option value="">-- Select District --</option>
                  {districts.map((d) => (
                    <option key={d.name} value={d.name}>{d.name}</option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              </div>
            </div>

            {/* Crop */}
            <div className="grid gap-2">
              <Label htmlFor="market-crop">Crop (optional)</Label>
              <div className="relative">
                <select
                  id="market-crop"
                  value={crop}
                  onChange={(e) => setCrop(e.target.value)}
                  className="w-full appearance-none rounded-lg border border-input bg-background px-4 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="">All major crops</option>
                  {COMMON_CROPS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <Button onClick={loadPrices} disabled={loading} className="gap-2">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
              {loading ? "Fetching prices…" : "Get Market Prices"}
            </Button>
            {source === "ai_estimate" && (
              <div className="flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2 text-sm text-blue-800 dark:bg-blue-950 dark:text-blue-200">
                <Bot className="h-4 w-4" />
                AI-estimated prices (2024-25 MSP rates)
              </div>
            )}
            {source === "database" && (
              <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-2 text-sm text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
                ✅ Live mandi data
              </div>
            )}
          </div>

          {disclaimer && (
            <p className="text-xs text-muted-foreground rounded-lg bg-muted px-3 py-2">
              ℹ️ {disclaimer}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Error Alert */}
      {error && (
        <Card className="border-destructive/30 bg-destructive/10">
          <CardContent className="flex items-center gap-3 p-5 text-destructive">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <p className="text-sm font-medium">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* Results */}
      {loading && (
        <Card>
          <CardContent className="flex h-40 items-center justify-center gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Fetching current market prices…</p>
          </CardContent>
        </Card>
      )}

      {!loading && selected && (
        <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
          <Card>
            <CardHeader>
              <CardTitle>{selected.crop} Price Trend — {selected.mandi}</CardTitle>
            </CardHeader>
            <CardContent>
              <MarketChart price={selected} />
            </CardContent>
          </Card>

          <div className="grid gap-4 content-start">
            {prices.map((price) => {
              const advice = price.advice || marketAdvice(price);
              const adviceColor =
                advice === "Sell Now"
                  ? "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200"
                  : advice === "Hold for Better Price"
                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
                    : "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200";

              return (
                <Card key={`${price.crop}-${price.mandi}`}>
                  <CardContent className="grid gap-3 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-lg font-semibold">{price.crop}</p>
                        <p className="text-sm text-muted-foreground">{price.mandi} · {price.district}</p>
                      </div>
                      <Badge className={adviceColor}>{advice}</Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-3 text-sm">
                      <div>
                        <p className="text-muted-foreground text-xs">Market Price</p>
                        <p className="font-bold text-base">{inr.format(price.marketPrice)}</p>
                        <p className="text-xs text-muted-foreground">per quintal</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">MSP / FRP</p>
                        <p className="font-semibold">{price.msp ? inr.format(price.msp) : "No MSP"}</p>
                        <p className={`text-xs ${price.msp && price.marketPrice >= price.msp ? "text-emerald-600" : "text-red-500"}`}>
                          {price.msp
                            ? price.marketPrice >= price.msp
                              ? `+${inr.format(price.marketPrice - price.msp)} above MSP`
                              : `${inr.format(price.msp - price.marketPrice)} below MSP`
                            : ""}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs">Trend</p>
                        <p className={`font-semibold ${price.trend === "Up" ? "text-emerald-600" : price.trend === "Down" ? "text-red-500" : ""}`}>
                          {price.trend === "Up" ? "↑ Rising" : price.trend === "Down" ? "↓ Falling" : "→ Stable"}
                        </p>
                        <p className="text-xs text-muted-foreground">Demand: {price.demand}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {!loading && searchedOnce && prices.length === 0 && (
        <Card>
          <CardContent className="flex h-40 items-center justify-center text-center">
            <div>
              <p className="text-sm font-medium">No prices found.</p>
              <p className="text-sm text-muted-foreground mt-1">Please select a state and district and try again.</p>
            </div>
          </CardContent>
        </Card>
      )}

      {!loading && !searchedOnce && (
        <Card>
          <CardContent className="flex h-40 items-center justify-center">
            <p className="text-sm text-muted-foreground">Select your state and district above, then click "Get Market Prices"</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
