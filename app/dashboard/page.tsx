import { AppShell } from "@/components/layout/app-shell";
import { DashboardOverview } from "@/components/features/dashboard-overview";

export default function DashboardPage() {
  return (
    <AppShell title="Dashboard" subtitle="Current weather, location, crop, pest, quality, and market signals.">
      <DashboardOverview />
    </AppShell>
  );
}
