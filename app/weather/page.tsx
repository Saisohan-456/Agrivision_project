import { AppShell } from "@/components/layout/app-shell";
import { WeatherCenter } from "@/components/features/weather-center";

export default function WeatherPage() {
  return (
    <AppShell title="Weather Center" subtitle="GPS/manual weather intelligence with 7-day farming recommendations.">
      <WeatherCenter />
    </AppShell>
  );
}
