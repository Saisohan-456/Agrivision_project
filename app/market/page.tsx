import { AppShell } from "@/components/layout/app-shell";
import { MarketIntelligencePanel } from "@/components/features/market-intelligence-panel";

export default function MarketPage() {
  return (
    <AppShell title="Market Intelligence" subtitle="Track mandi prices, MSP comparisons, trends, and sell-or-hold guidance.">
      <MarketIntelligencePanel />
    </AppShell>
  );
}
