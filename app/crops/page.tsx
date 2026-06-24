import { AppShell } from "@/components/layout/app-shell";
import { CropRecommendationPanel } from "@/components/features/crop-recommendation-panel";

export default function CropsPage() {
  return (
    <AppShell title="Crop Recommendations" subtitle="Profit optimizer using soil, season, weather, water, MSP, and market prices.">
      <CropRecommendationPanel />
    </AppShell>
  );
}
