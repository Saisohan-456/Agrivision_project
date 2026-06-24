import { AppShell } from "@/components/layout/app-shell";
import { LocationManager } from "@/components/features/location-manager";
import { UserProfileCard } from "@/components/features/user-profile-card";

export default function ProfilePage() {
  return (
    <AppShell title="User Profile" subtitle="Profile details, farm locations, soil, and water source management.">
      <div className="grid gap-5">
        <UserProfileCard />
        <LocationManager />
      </div>
    </AppShell>
  );
}
