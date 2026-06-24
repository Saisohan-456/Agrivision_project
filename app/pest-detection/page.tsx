import { AppShell } from "@/components/layout/app-shell";
import { PestDetectionTool } from "@/components/features/pest-detection-tool";

export default function PestDetectionPage() {
  return (
    <AppShell title="Pest Detection" subtitle="AI-powered leaf and crop image diagnosis with treatment plans.">
      <PestDetectionTool />
    </AppShell>
  );
}
