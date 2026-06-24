import { z } from "zod";
import { ApiError, apiHandler, parseJson } from "@/lib/api";
import { databaseEnabled, prisma } from "@/lib/prisma";
import { getWeatherForLocation } from "@/lib/weather";

const weatherRequestSchema = z.object({
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180)
});

export async function GET(request: Request) {
  return apiHandler(request, async () => {
    const url = new URL(request.url);
    const parsed = weatherRequestSchema.safeParse({
      latitude: url.searchParams.get("latitude"),
      longitude: url.searchParams.get("longitude")
    });

    if (!parsed.success) {
      throw new ApiError("Latitude and longitude are required", 422);
    }

    const weather = await getWeatherForLocation(parsed.data.latitude, parsed.data.longitude);
    return weather;
  });
}

export async function POST(request: Request) {
  return apiHandler(request, async () => {
    const input = await parseJson(request, weatherRequestSchema);
    const weather = await getWeatherForLocation(input.latitude, input.longitude);

    if (databaseEnabled) {
      await prisma.weatherData.create({
        data: {
          latitude: input.latitude,
          longitude: input.longitude,
          temperature: weather.current.temperature,
          humidity: weather.current.humidity,
          windSpeed: weather.current.windSpeed,
          rainfall: weather.current.rainfall,
          uvIndex: weather.current.uvIndex,
          condition: weather.current.condition,
          forecast: JSON.stringify(weather.forecast),
          recommendations: JSON.stringify(weather.recommendations),
          alerts: JSON.stringify(weather.alerts)
        }
      });
    }

    return weather;
  });
}
