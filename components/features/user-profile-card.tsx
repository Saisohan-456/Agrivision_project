"use client";

import { useEffect, useState } from "react";
import { User, Mail, Phone, Calendar, ShieldCheck, LogOut } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

interface UserInfo {
  id: string;
  name?: string;
  email: string;
  phone?: string;
  role?: string;
  createdAt?: string;
}

export function UserProfileCard() {
  const router = useRouter();
  const [user, setUser] = useState<UserInfo | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("av_user");
      if (stored) {
        setUser(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to parse user info", e);
    }
  }, []);

  function handleLogout() {
    localStorage.removeItem("av_token");
    localStorage.removeItem("av_user");
    document.cookie = "av_token=; path=/; max-age=0";
    router.push("/login");
  }

  if (!user) {
    return (
      <Card className="animate-pulse bg-emerald-950/20 border border-emerald-500/10 h-64 flex items-center justify-center">
        <span className="text-emerald-400/50 text-sm">Loading user profile...</span>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden border border-emerald-500/10 shadow-lg">
      <CardHeader className="bg-gradient-to-r from-emerald-900/40 via-emerald-850/20 to-transparent pb-6">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-white text-2xl font-bold shadow-md border-2 border-white dark:border-zinc-950">
            {user.name ? user.name[0].toUpperCase() : user.email[0].toUpperCase()}
          </div>
          <div className="text-center sm:text-left space-y-1">
            <CardTitle className="text-2xl font-semibold text-foreground">
              {user.name || "Farmer"}
            </CardTitle>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-400 border border-emerald-500/20">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified Farmer
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-6 grid gap-6">
        <div className="grid gap-4 sm:grid-cols-2">
          {/* Email */}
          <div className="flex items-center gap-3 p-3.5 rounded-xl bg-muted/30 border border-muted/50">
            <Mail className="h-5 w-5 text-emerald-500 shrink-0" />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Email Address</p>
              <p className="text-sm font-medium text-foreground truncate">{user.email}</p>
            </div>
          </div>

          {/* Phone */}
          <div className="flex items-center gap-3 p-3.5 rounded-xl bg-muted/30 border border-muted/50">
            <Phone className="h-5 w-5 text-emerald-500 shrink-0" />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Phone Number</p>
              <p className="text-sm font-medium text-foreground truncate">
                {user.phone || "+91 9876543210 (Default)"}
              </p>
            </div>
          </div>

          {/* Role */}
          <div className="flex items-center gap-3 p-3.5 rounded-xl bg-muted/30 border border-muted/50">
            <ShieldCheck className="h-5 w-5 text-emerald-500 shrink-0" />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Account Role</p>
              <p className="text-sm font-medium text-foreground truncate">
                {user.role || "Farmer"}
              </p>
            </div>
          </div>

          {/* Date Registered */}
          <div className="flex items-center gap-3 p-3.5 rounded-xl bg-muted/30 border border-muted/50">
            <Calendar className="h-5 w-5 text-emerald-500 shrink-0" />
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Date Registered</p>
              <p className="text-sm font-medium text-foreground truncate">
                {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "Recent"}
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button variant="destructive" onClick={handleLogout} className="flex items-center gap-2">
            <LogOut className="h-4 w-4" />
            Sign Out of Account
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
