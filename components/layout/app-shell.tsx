"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BarChart3,
  Bot,
  CloudSun,
  Gauge,
  Home,
  Leaf,
  LogOut,
  ScanSearch,
  ShieldAlert,
  User
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/weather", label: "Weather", icon: CloudSun },
  { href: "/crops", label: "Crops", icon: Leaf },
  { href: "/pest-detection", label: "Pest", icon: ShieldAlert },
  { href: "/quality", label: "Quality", icon: ScanSearch },
  { href: "/market", label: "Market", icon: BarChart3 },
  { href: "/chat", label: "Assistant", icon: Bot },
  { href: "/profile", label: "Profile", icon: User }
];

export function AppShell({ children, title, subtitle }: { children: React.ReactNode; title: string; subtitle?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [userName, setUserName] = useState<string | null>(null);

  // Read user from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("av_user");
      if (stored) {
        const user = JSON.parse(stored);
        setUserName(user.name || user.email || "Farmer");
      }
    } catch {
      setUserName("Farmer");
    }
  }, []);

  function handleLogout() {
    localStorage.removeItem("av_token");
    localStorage.removeItem("av_user");
    // Clear cookie
    document.cookie = "av_token=; path=/; max-age=0";
    router.push("/login");
  }

  return (
    <div className="min-h-screen bg-background">
      {/* ── Sidebar ── */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r bg-card/95 backdrop-blur lg:flex lg:flex-col">
        {/* Brand */}
        <div className="flex h-16 items-center gap-3 border-b px-5 shrink-0">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Gauge className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold leading-tight">AgriVision AI</p>
            <p className="text-xs text-muted-foreground">Smart Farming</p>
          </div>
        </div>

        {/* Nav items */}
        <nav className="grid gap-1 p-3 flex-1 overflow-y-auto">
          {navItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-all hover:bg-muted hover:text-foreground",
                  active && "bg-primary/10 text-primary hover:bg-primary/10 hover:text-primary font-semibold"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
                {active && (
                  <div className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* User + Logout */}
        <div className="border-t p-3 shrink-0">
          {userName && (
            <div className="flex items-center justify-between gap-2 rounded-lg bg-muted/60 px-3 py-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                  {userName[0]?.toUpperCase()}
                </div>
                <span className="truncate text-sm font-medium">{userName}</span>
              </div>
              <button
                onClick={handleLogout}
                title="Sign out"
                className="rounded-md p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* ── Main content ── */}
      <div className="lg:pl-64">
        {/* Top header */}
        <header className="sticky top-0 z-20 border-b bg-background/92 backdrop-blur">
          <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="min-w-0">
              <h1 className="truncate text-xl font-semibold sm:text-2xl">{title}</h1>
              {subtitle ? <p className="truncate text-sm text-muted-foreground">{subtitle}</p> : null}
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              {/* Mobile logout */}
              <Button
                variant="ghost"
                size="icon"
                onClick={handleLogout}
                title="Sign out"
                className="lg:hidden text-muted-foreground hover:text-destructive"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Mobile nav */}
          <nav className="flex gap-1 overflow-x-auto border-t px-4 py-2 lg:hidden">
            {navItems.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex min-w-max items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors",
                    active && "bg-primary text-primary-foreground"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </header>

        {/* Page content */}
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">{children}</main>
      </div>
    </div>
  );
}
