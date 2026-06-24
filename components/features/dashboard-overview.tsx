"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CloudSun, IndianRupee, Leaf, MapPin, ScanSearch } from "lucide-react";
import type { CropRecommendation, FarmLocation, MarketPrice, PestDetectionResult, QualityAnalysisResult, WeatherIntelligence } from "@/types/domain";
import { inr, riskTone } from "@/lib/utils";
import { marketAdvice } from "@/lib/market";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

const DEFAULT_LAT = 16.3067;
const DEFAULT_LON = 80.4365;

export function DashboardOverview() {
  const [weather, setWeather] = useState<WeatherIntelligence | null>(null);
  const [crops, setCrops] = useState<CropRecommendation[]>([]);
  const [market, setMarket] = useState<MarketPrice[]>([]);
  const [location, setLocation] = useState<FarmLocation | null>(null);
  const [pest, setPest] = useState<PestDetectionResult | null>(null);
  const [quality, setQuality] = useState<QualityAnalysisResult | null>(null);
  const [loading, setLoading] = useState(true);

  const getHeaders = (extraHeaders: Record<string, string> = {}) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("av_token") : null;
    const headers: Record<string, string> = { ...extraHeaders };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    return headers;
  };

  useEffect(() => {
    const loadDashboard = async () => {
      // Check cache first
      const cacheStr = typeof window !== "undefined" ? localStorage.getItem("av_dashboard_cache") : null;
      let cachedData: any = null;
      if (cacheStr) {
        try {
          cachedData = JSON.parse(cacheStr);
          if (cachedData) {
            if (cachedData.weather) setWeather(cachedData.weather);
            if (cachedData.crops) setCrops(cachedData.crops);
            if (cachedData.market) setMarket(cachedData.market);
            if (cachedData.location) setLocation(cachedData.location);
            if (cachedData.pest) setPest(cachedData.pest);
            if (cachedData.quality) setQuality(cachedData.quality);
            setLoading(false); // Render cached layout instantly
          }
        } catch (e) {
          console.error("Dashboard cache read error", e);
        }
      }

      // If no cache, set loading to true
      if (!cachedData) {
        setLoading(true);
      }

      let lat = DEFAULT_LAT;
      let lon = DEFAULT_LON;
      let dbLocation: FarmLocation | null = cachedData?.location || null;
      let districtVal = cachedData?.location?.district || "Guntur";
      let stateVal = cachedData?.location?.state || "Andhra Pradesh";

      try {
        const locRes = await fetch("/api/location", { headers: getHeaders() }).then((r) => r.json());
        const locs = locRes?.data?.locations || [];
        if (locs.length > 0 && locs[0]) {
          const firstLoc = locs[0];
          dbLocation = firstLoc;
          setLocation(firstLoc);
          lat = firstLoc.latitude;
          lon = firstLoc.longitude;
          districtVal = firstLoc.district;
          stateVal = firstLoc.state;
        }
      } catch (e) {
        console.error("Failed to load DB location", e);
      }

      const fetchAllData = async (latitude: number, longitude: number, districtName?: string, stateName?: string) => {
        try {
          const distParam = districtName ? encodeURIComponent(districtName) : "";
          const stateParam = stateName ? encodeURIComponent(stateName) : "";
          const cropsUrl = `/api/crops?district=${distParam}&state=${stateParam}&latitude=${latitude}&longitude=${longitude}`;
          const marketUrl = `/api/market?district=${distParam}&state=${stateParam}`;

          const [weatherRes, cropsRes, marketRes, pestRes, qualRes] = await Promise.allSettled([
            fetch(`/api/weather?latitude=${latitude}&longitude=${longitude}`, { headers: getHeaders() }).then((r) => r.json()),
            fetch(cropsUrl, { headers: getHeaders() }).then((r) => r.json()),
            fetch(marketUrl, { headers: getHeaders() }).then((r) => r.json()),
            fetch("/api/pest-detection", { headers: getHeaders() }).then((r) => r.json()),
            fetch("/api/crop-quality", { headers: getHeaders() }).then((r) => r.json())
          ]);

          let w = cachedData?.weather || null;
          let c = cachedData?.crops || [];
          let m = cachedData?.market || [];
          let p = cachedData?.pest || null;
          let q = cachedData?.quality || null;

          if (weatherRes.status === "fulfilled" && weatherRes.value?.data) {
            w = weatherRes.value.data;
            setWeather(w);
          }
          if (cropsRes.status === "fulfilled" && cropsRes.value?.data?.recommendations?.length) {
            c = cropsRes.value.data.recommendations;
            setCrops(c);
          }
          if (marketRes.status === "fulfilled" && marketRes.value?.data?.prices?.length) {
            m = marketRes.value.data.prices;
            setMarket(m);
          }
          if (pestRes.status === "fulfilled" && pestRes.value?.data?.report) {
            p = pestRes.value.data.report;
            setPest(p);
          }
          if (qualRes.status === "fulfilled" && qualRes.value?.data?.report) {
            q = qualRes.value.data.report;
            setQuality(q);
          }

          // Cache the fresh data
          const cacheObj = {
            weather: w,
            crops: c,
            market: m,
            location: dbLocation,
            pest: p,
            quality: q
          };
          localStorage.setItem("av_dashboard_cache", JSON.stringify(cacheObj));
        } finally {
          setLoading(false);
        }
      };

      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (pos) => {
            const gpsLat = pos.coords.latitude;
            const gpsLon = pos.coords.longitude;

            let state = stateVal;
            let district = districtVal;

            try {
              const resolveRes = await fetch("/api/location/resolve", {
                method: "POST",
                headers: getHeaders({ "Content-Type": "application/json" }),
                body: JSON.stringify({ latitude: gpsLat, longitude: gpsLon })
              }).then((r) => r.json());
              if (resolveRes.data?.state && resolveRes.data?.district) {
                state = resolveRes.data.state;
                district = resolveRes.data.district;
              }
            } catch {}

            districtVal = district;
            stateVal = state;

            if (!dbLocation) {
              const autoLoc = {
                id: "",
                name: "Auto GPS Farm",
                latitude: gpsLat,
                longitude: gpsLon,
                district: district,
                state: state,
                soilType: "Black cotton soil",
                irrigationSource: "Canal + borewell"
              };
              try {
                const res = await fetch("/api/location", {
                  method: "POST",
                  headers: getHeaders({ "Content-Type": "application/json" }),
                  body: JSON.stringify(autoLoc)
                }).then((r) => r.json());
                if (res.data?.location) {
                  dbLocation = res.data.location;
                  setLocation(dbLocation);
                }
              } catch {}
            } else {
              dbLocation = {
                ...dbLocation,
                latitude: gpsLat,
                longitude: gpsLon,
                district,
                state
              };
              setLocation(dbLocation);
            }

            await fetchAllData(gpsLat, gpsLon, districtVal, stateVal);
          },
          async () => {
            await fetchAllData(lat, lon, districtVal, stateVal);
          },
          { enableHighAccuracy: true, timeout: 6000 }
        );
      } else {
        await fetchAllData(lat, lon, districtVal, stateVal);
      }
    };

    loadDashboard();
  }, []);

  const topCrop = crops[0];
  const topMarket = market[0];

  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="flex h-40 items-center justify-center">
              <div className="h-6 w-32 animate-pulse rounded bg-muted" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {/* Weather Card */}
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Current Weather</CardTitle>
          <CloudSun className="h-5 w-5 text-secondary" />
        </CardHeader>
        <CardContent className="space-y-4">
          {weather ? (
            <>
              <div>
                <p className="text-4xl font-semibold">{weather.current.temperature}°C</p>
                <p className="text-sm text-muted-foreground">{weather.current.condition}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <span>Humidity {weather.current.humidity}%</span>
                <span>Rain {weather.current.rainfall} mm</span>
                <span>Wind {weather.current.windSpeed} km/h</span>
                <span>UV {weather.current.uvIndex}</span>
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Fetching live weather…</p>
          )}
        </CardContent>
      </Card>

      {/* Farm Location Card */}
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Farm Location</CardTitle>
          <MapPin className="h-5 w-5 text-primary" />
        </CardHeader>
        <CardContent className="space-y-3">
          {location ? (
            <>
              <p className="text-2xl font-semibold">{location.district}</p>
              <p className="text-sm text-muted-foreground">{location.state}</p>
              <div className="rounded-md bg-muted p-3 text-sm">
                {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
              </div>
              <p className="text-sm text-muted-foreground">{location.soilType}</p>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">No farm location configured.</p>
          )}
        </CardContent>
      </Card>

      {/* Recommended Crops */}
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Recommended Crops</CardTitle>
          <Leaf className="h-5 w-5 text-primary" />
        </CardHeader>
        <CardContent className="space-y-4">
          {topCrop ? (
            <>
              <div>
                <div className="flex items-center justify-between">
                  <p className="text-2xl font-semibold">{topCrop.crop}</p>
                  <Badge className={riskTone(topCrop.riskLevel)}>{topCrop.riskLevel}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{topCrop.localName}</p>
              </div>
              <Progress value={topCrop.suitabilityScore} />
              <p className="text-sm">{topCrop.suitabilityScore}% suitability · {inr.format(topCrop.expectedProfit)} profit</p>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">No crop recommendations yet.</p>
          )}
        </CardContent>
      </Card>

      {/* Pest Alerts */}
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Latest Pest Alert</CardTitle>
          <AlertTriangle className="h-5 w-5 text-destructive" />
        </CardHeader>
        <CardContent className="space-y-3">
          {pest ? (
            <>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-semibold">{pest.pestName}</p>
                <Badge className={riskTone(pest.severityLevel)}>{pest.severityLevel}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{pest.diseaseName}</p>
              <Progress value={Math.round(pest.confidenceScore * 100)} />
              <p className="text-sm">{Math.round(pest.confidenceScore * 100)}% confidence</p>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">No pest reports yet. Upload a crop image to detect pests.</p>
          )}
        </CardContent>
      </Card>

      {/* Crop Quality Reports */}
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Crop Quality Reports</CardTitle>
          <ScanSearch className="h-5 w-5 text-secondary" />
        </CardHeader>
        <CardContent className="space-y-3">
          {quality ? (
            <>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-semibold">Grade {quality.grade}</p>
                <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
                  {quality.priceMultiplier}x
                </Badge>
              </div>
              <Progress value={quality.qualityScore} />
              <p className="text-sm">
                Freshness {quality.freshnessScore}% · {inr.format(quality.marketValueEstimate)}/kg
              </p>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">No quality reports yet. Upload a produce image to analyze.</p>
          )}
        </CardContent>
      </Card>

      {/* Market Insights */}
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Market Price Insights</CardTitle>
          <IndianRupee className="h-5 w-5 text-accent" />
        </CardHeader>
        <CardContent className="space-y-3">
          {topMarket ? (
            <>
              <p className="text-2xl font-semibold">{topMarket.crop}</p>
              <p className="text-sm text-muted-foreground">{topMarket.mandi} mandi</p>
              <div className="flex items-center justify-between">
                <p className="text-lg font-semibold">{inr.format(topMarket.marketPrice)}/qtl</p>
                <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200">
                  {marketAdvice(topMarket)}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">MSP {topMarket.msp ? inr.format(topMarket.msp) : "Not listed"}</p>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">No market data available.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
