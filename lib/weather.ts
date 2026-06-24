import type { WeatherIntelligence } from "@/types/domain";
import { clamp } from "@/lib/utils";

// WMO Weather interpretation codes → human-readable condition
function wmoToCondition(code: number): string {
  if (code === 0) return "Clear";
  if (code <= 3) return "Partly cloudy";
  if (code <= 48) return "Foggy";
  if (code <= 57) return "Drizzle";
  if (code <= 67) return "Rain";
  if (code <= 77) return "Snow";
  if (code <= 82) return "Rain showers";
  if (code <= 86) return "Snow showers";
  if (code <= 99) return "Thunderstorm";
  return "Unknown";
}

const weatherCache = new Map<string, { data: WeatherIntelligence; timestamp: number }>();
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

export async function getWeatherForLocation(latitude: number, longitude: number): Promise<WeatherIntelligence> {
  // Round to 2 decimal places to share cache for extremely close locations (~1km)
  const cacheKey = `${latitude.toFixed(2)}:${longitude.toFixed(2)}`;
  const cached = weatherCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data;
  }

  try {
    const url = new URL("https://api.open-meteo.com/v1/forecast");
    url.searchParams.set("latitude", String(latitude));
    url.searchParams.set("longitude", String(longitude));
    url.searchParams.set("current", "temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation,weather_code,uv_index");
    url.searchParams.set("daily", "temperature_2m_max,temperature_2m_min,precipitation_sum,relative_humidity_2m_max,weather_code");
    url.searchParams.set("timezone", "auto");
    url.searchParams.set("forecast_days", "7");

    const response = await fetch(url.toString(), { next: { revalidate: 900 } });

    if (!response.ok) {
      throw new Error(`Open-Meteo responded with ${response.status}`);
    }

    const payload = await response.json();

    const c = payload.current ?? {};
    const daily = payload.daily ?? {};

    const current = {
      temperature: Math.round(c.temperature_2m ?? 31),
      humidity: Math.round(c.relative_humidity_2m ?? 68),
      windSpeed: Math.round(c.wind_speed_10m ?? 11),
      rainfall: Math.round((c.precipitation ?? 0) * 10) / 10,
      uvIndex: Math.round(c.uv_index ?? 6),
      condition: wmoToCondition(c.weather_code ?? 0)
    };

    const times: string[] = daily.time ?? [];
    const forecast = times.map((date: string, i: number) => ({
      date: new Date(date).toISOString(),
      temperatureMin: Math.round(daily.temperature_2m_min?.[i] ?? 24),
      temperatureMax: Math.round(daily.temperature_2m_max?.[i] ?? 33),
      rainfall: Math.round((daily.precipitation_sum?.[i] ?? 0) * 10) / 10,
      humidity: Math.round(daily.relative_humidity_2m_max?.[i] ?? 65),
      condition: wmoToCondition(daily.weather_code?.[i] ?? 0)
    }));

    const result = {
      current,
      forecast,
      recommendations: buildWeatherRecommendations(current, forecast),
      alerts: buildWeatherAlerts(current, forecast)
    };
    weatherCache.set(cacheKey, { data: result, timestamp: Date.now() });
    return result;
  } catch (error) {
    // Return a computed fallback when Open-Meteo is unreachable
    return buildFallback(latitude, longitude);
  }
}

function buildFallback(latitude: number, longitude: number): WeatherIntelligence {
  const offset = clamp(Math.round((latitude + longitude) % 4), -2, 3);
  const current = {
    temperature: 31 + offset,
    humidity: 68,
    windSpeed: 11,
    rainfall: Math.max(0, 7 + (offset > 0 ? 1 : 0)),
    uvIndex: 6,
    condition: "Partly cloudy"
  };
  const forecast = Array.from({ length: 7 }).map((_, i) => ({
    date: new Date(Date.now() + i * 86400000).toISOString(),
    temperatureMin: 24 + (i % 3),
    temperatureMax: 32 + (i % 4),
    rainfall: [7, 12, 4, 0, 18, 9, 3][i],
    humidity: [68, 72, 66, 61, 76, 70, 65][i],
    condition: ["Cloudy", "Rain", "Clear", "Sunny", "Rain", "Cloudy", "Clear"][i]
  }));
  return {
    current,
    forecast,
    recommendations: buildWeatherRecommendations(current, forecast),
    alerts: buildWeatherAlerts(current, forecast)
  };
}

function buildWeatherRecommendations(current: WeatherIntelligence["current"], forecast: WeatherIntelligence["forecast"]) {
  const totalRain = forecast.reduce((sum, day) => sum + day.rainfall, 0);
  const wetDays = forecast.filter((day) => day.rainfall >= 10).length;
  const recommendations = [
    totalRain > 40
      ? "Delay heavy irrigation and protect low-lying plots from waterlogging."
      : "Schedule light irrigation in the morning for water-sensitive crops.",
    current.humidity > 70
      ? "Increase disease scouting because humidity favors fungal spread."
      : "Current humidity is acceptable for normal crop operations.",
    wetDays >= 2
      ? "Use the coming rain window for sowing if seed beds are ready."
      : "Keep nursery watering consistent because rainfall support is limited."
  ];

  if (current.uvIndex >= 7) {
    recommendations.push("Avoid afternoon pesticide spraying and field work during peak UV.");
  }

  return recommendations;
}

function buildWeatherAlerts(current: WeatherIntelligence["current"], forecast: WeatherIntelligence["forecast"]) {
  const alerts: string[] = [];
  if (forecast.some((day) => day.rainfall >= 20)) {
    alerts.push("Heavy rain risk in the 7-day forecast");
  }
  if (current.windSpeed >= 20) {
    alerts.push("Wind speed may reduce spray accuracy");
  }
  if (current.uvIndex >= 8) {
    alerts.push("High UV risk for field workers");
  }
  return alerts.length ? alerts : ["No critical weather alerts"];
}
