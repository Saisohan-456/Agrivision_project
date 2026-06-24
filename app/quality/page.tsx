import { AppShell } from "@/components/layout/app-shell";
import { QualityAnalyzerTool } from "@/components/features/quality-analyzer-tool";

export default function QualityPage() {
  return (
    <AppShell title="Crop Quality Analyzer" subtitle="Grade produce and estimate freshness, defects, price multiplier, and market value.">
      <QualityAnalyzerTool />
    </AppShell>
  );
}
