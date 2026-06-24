"use client";

import { useEffect, useState } from "react";
import { ChevronDown, Locate, MapPin } from "lucide-react";
import { getDistricts, getPincode, getStateNames } from "@/lib/india-locations";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface LocationData {
  state: string;
  district: string;
  pincode: string;
  latitude: number | null;
  longitude: number | null;
  method: "gps" | "manual" | null;
}

interface IndiaLocationPickerProps {
  onLocationChange?: (location: LocationData) => void;
  showCard?: boolean;
  compact?: boolean;
}

export function IndiaLocationPicker({
  onLocationChange,
  showCard = true,
  compact = false
}: IndiaLocationPickerProps) {
  const [mode, setMode] = useState<"idle" | "gps" | "manual">("idle");
  const [location, setLocation] = useState<LocationData>({
    state: "",
    district: "",
    pincode: "",
    latitude: null,
    longitude: null,
    method: null
  });
  const [gpsStatus, setGpsStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [gpsError, setGpsError] = useState<string>("");
  const [gpsLabel, setGpsLabel] = useState<string>("");
  const allStates = getStateNames();
  const districts = location.state ? getDistricts(location.state) : [];

  // Auto-detect GPS on mount
  useEffect(() => {
    if (navigator.geolocation) {
      setGpsStatus("loading");
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude, longitude } = pos.coords;
          try {
            // Use open-meteo for timezone/region name
            const res = await fetch(
              `https://api.open-meteo.com/v1/forecast?latitude=${latitude.toFixed(4)}&longitude=${longitude.toFixed(4)}&timezone=auto&forecast_days=1&current=temperature_2m`
            );
            const data = await res.json();
            const tz = data.timezone || "";
            const label = tz.replace("Asia/", "").replace(/_/g, " ");
            setGpsLabel(`${label} (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`);
          } catch {
            setGpsLabel(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
          }

          const newLoc: LocationData = {
            ...location,
            latitude,
            longitude,
            method: "gps"
          };
          setLocation(newLoc);
          setGpsStatus("success");
          setMode("gps");
          onLocationChange?.(newLoc);
        },
        (err) => {
          setGpsStatus("error");
          setGpsError(err.code === 1
            ? "Location access denied. Please allow location access or use manual entry."
            : "Could not detect location. Please use manual entry."
          );
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    } else {
      setGpsStatus("error");
      setGpsError("GPS not supported in this browser. Please use manual entry.");
    }
  }, []);

  function switchToManual() {
    setMode("manual");
    const newLoc: LocationData = { ...location, method: "manual", latitude: null, longitude: null };
    setLocation(newLoc);
  }

  function handleStateChange(state: string) {
    const newLoc: LocationData = {
      ...location,
      state,
      district: "",
      pincode: "",
      method: "manual"
    };
    setLocation(newLoc);
    onLocationChange?.(newLoc);
  }

  function handleDistrictChange(district: string) {
    const pincode = getPincode(location.state, district);
    const newLoc: LocationData = {
      ...location,
      district,
      pincode,
      method: "manual"
    };
    setLocation(newLoc);
    onLocationChange?.(newLoc);
  }

  function retryGps() {
    setGpsStatus("loading");
    setGpsError("");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setGpsLabel(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
        const newLoc: LocationData = { ...location, latitude, longitude, method: "gps" };
        setLocation(newLoc);
        setGpsStatus("success");
        setMode("gps");
        onLocationChange?.(newLoc);
      },
      () => {
        setGpsStatus("error");
        setGpsError("Still unable to detect GPS. Please use manual entry.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  const content = (
    <div className="grid gap-4">
      {/* GPS / Manual Toggle */}
      <div className="flex gap-2">
        <button
          onClick={() => mode !== "gps" && retryGps()}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-all ${
            mode === "gps"
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-background text-foreground hover:bg-muted"
          }`}
        >
          <Locate className="h-4 w-4" />
          {gpsStatus === "loading" ? "Detecting…" : "Live GPS"}
        </button>
        <button
          onClick={switchToManual}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-all ${
            mode === "manual"
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-background text-foreground hover:bg-muted"
          }`}
        >
          <MapPin className="h-4 w-4" />
          Manual Entry
        </button>
      </div>

      {/* GPS Mode */}
      {mode === "gps" && gpsStatus === "success" && gpsLabel && (
        <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
          <MapPin className="h-4 w-4 shrink-0" />
          <div>
            <p className="font-medium">Location Detected</p>
            <p className="text-xs opacity-80">{gpsLabel}</p>
          </div>
        </div>
      )}

      {/* GPS loading */}
      {gpsStatus === "loading" && (
        <div className="flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-3 text-sm text-blue-800 dark:bg-blue-950 dark:text-blue-200">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
          Detecting your location…
        </div>
      )}

      {/* GPS Error */}
      {gpsError && (
        <div className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-200">
          ⚠️ {gpsError}
        </div>
      )}

      {/* Manual Mode */}
      {mode === "manual" && (
        <div className="grid gap-3">
          {/* State selector */}
          <div className="grid gap-1.5">
            <label className="text-sm font-medium text-foreground">State / UT</label>
            <div className="relative">
              <select
                value={location.state}
                onChange={(e) => handleStateChange(e.target.value)}
                className="w-full appearance-none rounded-lg border border-input bg-background px-4 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="">-- Select State --</option>
                {allStates.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>

          {/* District selector */}
          {location.state && (
            <div className="grid gap-1.5">
              <label className="text-sm font-medium text-foreground">District</label>
              <div className="relative">
                <select
                  value={location.district}
                  onChange={(e) => handleDistrictChange(e.target.value)}
                  className="w-full appearance-none rounded-lg border border-input bg-background px-4 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="">-- Select District --</option>
                  {districts.map((d) => (
                    <option key={d.name} value={d.name}>{d.name}</option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              </div>
            </div>
          )}

          {/* Pincode auto-filled */}
          {location.district && location.pincode && (
            <div className="grid gap-1.5">
              <label className="text-sm font-medium text-foreground">Pincode</label>
              <div className="flex items-center gap-2 rounded-lg border border-input bg-muted px-4 py-2.5 text-sm text-foreground">
                <MapPin className="h-4 w-4 text-primary" />
                <span className="font-medium">{location.pincode}</span>
                <span className="text-muted-foreground">— {location.district}, {location.state}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );

  if (!showCard) return <div>{content}</div>;

  return (
    <Card>
      <CardHeader className={compact ? "pb-3" : undefined}>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5 text-primary" />
          Farm Location
        </CardTitle>
      </CardHeader>
      <CardContent>{content}</CardContent>
    </Card>
  );
}
