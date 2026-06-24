"use client";

import { useEffect, useState } from "react";
import { RefreshCw, TrendingUp, ChevronDown } from "lucide-react";
import type { CropRecommendation, Season } from "@/types/domain";
import { getDistricts, getStateNames } from "@/lib/india-locations";
import { inr, riskTone } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";

export function CropRecommendationPanel() {
  const [form, setForm] = useState({
    district: "Guntur",
    state: "Andhra Pradesh",
    season: "Kharif" as Season,
    soilType: "Black cotton soil",
    irrigationSource: "Canal + borewell"
  });
  const [recommendations, setRecommendations] = useState<CropRecommendation[]>([]);
  const [loading, setLoading] = useState(false);

  const allStates = getStateNames();
  const districts = form.state ? getDistricts(form.state) : [];

  function handleStateChange(state: string) {
    const newDistricts = getDistricts(state);
    const firstDistrict = newDistricts[0]?.name || "";
    setForm({ ...form, state, district: firstDistrict });
  }

  useEffect(() => {
    const cacheStr = typeof window !== "undefined" ? localStorage.getItem("av_crops_panel_cache") : null;
    if (cacheStr) {
      try {
        const cached = JSON.parse(cacheStr);
        if (cached) {
          if (cached.form) setForm(cached.form);
          if (cached.recommendations) setRecommendations(cached.recommendations);
          return;
        }
      } catch (e) {
        console.error("Crops cache read error", e);
      }
    }
    generateRecommendations();
  }, []);

  async function generateRecommendations() {
    setLoading(true);
    try {
      const response = await fetch("/api/crops", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const payload = await response.json();
      if (payload.data) {
        setRecommendations(payload.data.recommendations);
        localStorage.setItem(
          "av_crops_panel_cache",
          JSON.stringify({
            form,
            recommendations: payload.data.recommendations
          })
        );
      }
    } catch (e) {
      console.error("Failed to generate recommendations", e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-5">
      <Card>
        <CardHeader>
          <CardTitle>Crop Optimizer Inputs</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          {/* State */}
          <div className="grid gap-2">
            <Label htmlFor="crop-state">State</Label>
            <div className="relative">
              <select
                id="crop-state"
                value={form.state}
                onChange={(e) => handleStateChange(e.target.value)}
                className="w-full appearance-none rounded-lg border border-input bg-background px-4 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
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
            <Label htmlFor="crop-district">District</Label>
            <div className="relative">
              <select
                id="crop-district"
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
                disabled={!form.state}
                className="w-full appearance-none rounded-lg border border-input bg-background px-4 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
              >
                <option value="">-- Select District --</option>
                {districts.map((d) => (
                  <option key={d.name} value={d.name}>{d.name}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="season">Season</Label>
            <Select id="season" value={form.season} onChange={(event) => setForm({ ...form, season: event.target.value as Season })}>
              <option>Kharif</option>
              <option>Rabi</option>
              <option>Zaid</option>
            </Select>
          </div>
          <div className="grid gap-2 md:col-span-2">
            <Label htmlFor="soil-type">Soil type</Label>
            <Input id="soil-type" value={form.soilType} onChange={(event) => setForm({ ...form, soilType: event.target.value })} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="irrigation">Water source</Label>
            <Input
              id="irrigation"
              value={form.irrigationSource}
              onChange={(event) => setForm({ ...form, irrigationSource: event.target.value })}
            />
          </div>
          <div className="md:col-span-3">
            <Button onClick={generateRecommendations} disabled={loading}>
              <RefreshCw className="h-4 w-4" />
              {loading ? "Optimizing" : "Generate Recommendations"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {recommendations.map((crop, index) => (
          <Card key={`${crop.crop}-${index}`}>
            <CardHeader>
              <div className="flex items-center justify-between gap-3">
                <CardTitle>{crop.crop}</CardTitle>
                <Badge className={riskTone(crop.riskLevel)}>{crop.riskLevel}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{crop.localName}</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span>Suitability</span>
                  <span className="font-semibold">{crop.suitabilityScore}%</span>
                </div>
                <Progress value={crop.suitabilityScore} />
              </div>
              <div className="grid gap-2 text-sm">
                <p>Yield: {crop.expectedYield}</p>
                <p>Profit: {inr.format(crop.expectedProfit)}</p>
                <p>Demand: {crop.marketDemand}</p>
                <p>Water: {crop.waterNeed}</p>
              </div>
              <p className="rounded-md bg-muted p-3 text-sm">{crop.explanation}</p>
              <div className="flex items-center gap-2 text-sm font-medium text-primary">
                <TrendingUp className="h-4 w-4" />
                Profit Potential {crop.expectedProfit > 60000 ? "High" : "Medium"}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
