import Link from "next/link";
import { ArrowRight, BarChart3, CloudSun, Leaf, ScanSearch, ShieldAlert } from "lucide-react";
import { ThemeToggle } from "@/components/layout/theme-toggle";

const features = [
  { title: "Crop Intelligence", icon: Leaf, text: "Profit-aware recommendations using soil, weather, water, season, and market signals." },
  { title: "Pest Detection", icon: ShieldAlert, text: "Leaf and plant image analysis with severity, local names, treatments, and prevention." },
  { title: "Weather Decisions", icon: CloudSun, text: "GPS or manual weather tracking with irrigation, sowing, rain, and harvest alerts." },
  { title: "Quality Grading", icon: ScanSearch, text: "Freshness, defects, grade, confidence, and price multiplier for produce images." },
  { title: "Market Insights", icon: BarChart3, text: "MSP versus mandi prices, trends, and sell-or-hold guidance." }
];

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-background">
      <header className="fixed inset-x-0 top-0 z-30 border-b bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="text-base font-semibold">
            AgriVision AI
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/dashboard" className="hidden rounded-md px-3 py-2 text-sm font-medium hover:bg-muted sm:inline-flex">
              Dashboard
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <section
        className="relative flex min-h-[92vh] items-end bg-cover bg-center"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(8, 24, 18, 0.82), rgba(8, 24, 18, 0.38)), url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1800&q=80')"
        }}
      >
        <div className="mx-auto w-full max-w-7xl px-4 pb-16 pt-28 text-white sm:px-6">
          <div className="max-w-3xl">
            <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-amber-200">SDG 2 · SDG 13</p>
            <h1 className="text-5xl font-semibold leading-tight sm:text-7xl">AgriVision AI</h1>
            <p className="mt-5 max-w-2xl text-lg text-white/86">
              A smart farming assistant for crop planning, pest diagnosis, weather decisions, quality grading, market timing,
              and multilingual farmer support.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              >
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/pest-detection"
                className="inline-flex items-center gap-2 rounded-md border border-white/40 px-5 py-3 text-sm font-semibold text-white hover:bg-white/12"
              >
                Analyze Crop Image
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-4 px-4 py-10 sm:px-6 md:grid-cols-5">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <article key={feature.title} className="rounded-lg border bg-card p-5 shadow-panel">
              <Icon className="h-6 w-6 text-primary" />
              <h2 className="mt-4 text-base font-semibold">{feature.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{feature.text}</p>
            </article>
          );
        })}
      </section>
    </main>
  );
}
