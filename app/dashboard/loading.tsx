import { AppShell } from "@/components/layout/app-shell";

export default function Loading() {
  return (
    <AppShell title="Loading…">
      <div className="grid gap-6 animate-pulse">
        {/* Stats row */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 rounded-xl bg-muted" />
          ))}
        </div>
        {/* Charts */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-64 rounded-xl bg-muted" />
          <div className="h-64 rounded-xl bg-muted" />
        </div>
        <div className="h-48 rounded-xl bg-muted" />
      </div>
    </AppShell>
  );
}
