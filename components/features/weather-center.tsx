"use client";

import { useEffect, useState } from "react";
import { CloudRain, Droplets, Locate, RefreshCw, Sun, Wind } from "lucide-react";
import type { WeatherIntelligence } from "@/types/domain";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import dynamic from "next/dynamic";

const ForecastChart = dynamic(() => import("@/components/features/forecast-chart").then((mod) => mod.ForecastChart), {
  ssr: false,
  loading: () => (
    <div className="h-48 w-full animate-pulse bg-emerald-950/20 dark:bg-emerald-900/10 rounded-xl border border-emerald-500/10 flex items-center justify-center text-sm text-emerald-400/50">
      <span>Loading Weather Forecast Chart...</span>
    </div>
  ),
});

export function WeatherCenter() {
  const [latitude, setLatitude] = useState(16.3067);
  const [longitude, setLongitude] = useState(80.4365);
  const [weather, setWeather] = useState<WeatherIntelligence | null>(null);
  const [loading, setLoading] = useState(false);
  const [locationLabel, setLocationLabel] = useState<string | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);

  // Auto-detect GPS on first load with cache lookup
  useEffect(() => {
    const cacheStr = typeof window !== "undefined" ? localStorage.getItem("av_weather_panel_cache") : null;
    let cachedData: any = null;
    if (cacheStr) {
      try {
        cachedData = JSON.parse(cacheStr);
        if (cachedData) {
          if (cachedData.latitude) setLatitude(cachedData.latitude);
          if (cachedData.longitude) setLongitude(cachedData.longitude);
          if (cachedData.locationLabel) setLocationLabel(cachedData.locationLabel);
          if (cachedData.weather) setWeather(cachedData.weather);
          if (cachedData.gpsError) setGpsError(cachedData.gpsError);
        }
      } catch (e) {
        console.error("Weather cache read error", e);
      }
    }
    detectGps(Boolean(cachedData));
  }, []);

  async function detectGps(silent = false) {
    if (!navigator.geolocation) {
      setGpsError("GPS not available in this browser.");
      refreshWeather(latitude, longitude, silent);
      return;
    }
    setGpsError(null);
    if (!silent) setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lon = Number(pos.coords.longitude.toFixed(6));
        setLatitude(lat);
        setLongitude(lon);

        let label = `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
        // Try to get location name
        try {
          const res = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&timezone=auto&forecast_days=1&current=temperature_2m`
          );
          const data = await res.json();
          label = data.timezone?.replace(/_/g, " ") || `${lat.toFixed(2)}, ${lon.toFixed(2)}`;
          setLocationLabel(label);
        } catch {
          setLocationLabel(label);
        }

        await refreshWeather(lat, lon, silent, label);
      },
      (err) => {
        const msg = "Could not detect GPS. Using default location. Allow browser location access for accurate weather.";
        setGpsError(msg);
        refreshWeather(latitude, longitude, silent);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  async function refreshWeather(lat = latitude, lon = longitude, silent = false, customLabel?: string) {
    if (!silent) setLoading(true);
    try {
      const response = await fetch(`/api/weather?latitude=${lat}&longitude=${lon}`);
      const payload = await response.json();
      if (payload.data) {
        setWeather(payload.data);
        localStorage.setItem(
          "av_weather_panel_cache",
          JSON.stringify({
            latitude: lat,
            longitude: lon,
            locationLabel: customLabel || locationLabel || `${lat.toFixed(4)}, ${lon.toFixed(4)}`,
            weather: payload.data,
            gpsError: gpsError
          })
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-5">
      <Card>
        <CardHeader>
          <CardTitle>Weather Source</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto_auto]">
            <div className="grid gap-2">
              <Label htmlFor="weather-latitude">Latitude</Label>
              <Input
                id="weather-latitude"
                type="number"
                value={latitude}
                step="0.0001"
                onChange={(e) => setLatitude(Number(e.target.value))}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="weather-longitude">Longitude</Label>
              <Input
                id="weather-longitude"
                type="number"
                value={longitude}
                step="0.0001"
                onChange={(e) => setLongitude(Number(e.target.value))}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={() => detectGps(false)} disabled={loading} variant="secondary" className="w-full gap-2">
                <Locate className="h-4 w-4" />
                My Location
              </Button>
            </div>
            <div className="flex items-end">
              <Button onClick={() => refreshWeather()} disabled={loading} className="w-full gap-2">
                <RefreshCw className="h-4 w-4" />
                {loading ? "Loading…" : "Refresh"}
              </Button>
            </div>
          </div>

          {locationLabel && (
            <p className="text-sm text-muted-foreground">📍 Detected location: <span className="font-medium text-foreground">{locationLabel}</span></p>
          )}
          {gpsError && (
            <p className="text-sm text-amber-700 dark:text-amber-300 rounded-md bg-amber-50 dark:bg-amber-950 px-3 py-2">
              ⚠️ {gpsError}
            </p>
          )}
        </CardContent>
      </Card>

      {weather && (
        <>
          <div className="grid gap-4 md:grid-cols-5">
            <WeatherMetric icon={<Sun className="h-5 w-5" />} label="Temperature" value={`${weather.current.temperature}°C`} />
            <WeatherMetric icon={<Droplets className="h-5 w-5" />} label="Humidity" value={`${weather.current.humidity}%`} />
            <WeatherMetric icon={<Wind className="h-5 w-5" />} label="Wind Speed" value={`${weather.current.windSpeed} km/h`} />
            <WeatherMetric icon={<CloudRain className="h-5 w-5" />} label="Rainfall" value={`${weather.current.rainfall} mm`} />
            <WeatherMetric icon={<Sun className="h-5 w-5" />} label="UV Index" value={String(weather.current.uvIndex)} />
          </div>

          <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
            <Card>
              <CardHeader><CardTitle>7-Day Forecast</CardTitle></CardHeader>
              <CardContent><ForecastChart data={weather.forecast} /></CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle>Recommendations</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                {weather.recommendations.map((item, i) => (
                  <p key={i} className="rounded-md border bg-background p-3 text-sm">{item}</p>
                ))}
                <div className="space-y-2">
                  {weather.alerts.map((alert, i) => (
                    <p key={i} className="rounded-md bg-amber-100 p-3 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-100">
                      ⚠️ {alert}
                    </p>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}

      {!weather && loading && (
        <Card><CardContent className="flex h-40 items-center justify-center">
          <p className="text-sm text-muted-foreground animate-pulse">Detecting location and fetching live weather…</p>
        </CardContent></Card>
      )}
    </div>
  );
}

function WeatherMetric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-3 p-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-secondary text-secondary-foreground">{icon}</div>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-lg font-semibold">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}
