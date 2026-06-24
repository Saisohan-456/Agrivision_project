"use client";

import { useEffect, useState } from "react";
import { MapPinned, Save, Crosshair } from "lucide-react";
import type { FarmLocation } from "@/types/domain";
import { getDistricts, getStateNames, getPincode, getCoordinates } from "@/lib/india-locations";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ChevronDown } from "lucide-react";

const DEFAULT_LOCATION: FarmLocation = {
  id: "",
  name: "My Farm",
  latitude: 16.3067,
  longitude: 80.4365,
  district: "Guntur",
  state: "Andhra Pradesh",
  soilType: "Black cotton soil",
  irrigationSource: "Canal + borewell"
};

export function LocationManager() {
  const [location, setLocation] = useState<FarmLocation>(DEFAULT_LOCATION);
  const [status, setStatus] = useState("Loading saved location…");
  const [gpsLoading, setGpsLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const allStates = getStateNames();
  const districts = location.state ? getDistricts(location.state) : [];

  function getHeaders(extraHeaders: Record<string, string> = {}) {
    const token = typeof window !== "undefined" ? localStorage.getItem("av_token") : null;
    const headers: Record<string, string> = { ...extraHeaders };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    return headers;
  }

  async function detectGpsAndAutoSave() {
    if (!navigator.geolocation) {
      setStatus("GPS not available in this browser. Please select manually.");
      return;
    }
    setGpsLoading(true);
    setStatus("Auto-detecting live GPS location...");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        
        let state = "Andhra Pradesh";
        let district = "Guntur";

        try {
          const resolveRes = await fetch("/api/location/resolve", {
            method: "POST",
            headers: getHeaders({ "Content-Type": "application/json" }),
            body: JSON.stringify({ latitude: lat, longitude: lng })
          }).then((r) => r.json());
          if (resolveRes.data?.state && resolveRes.data?.district) {
            state = resolveRes.data.state;
            district = resolveRes.data.district;
          }
        } catch (e) {
          console.error("Failed to resolve GPS coordinates", e);
        }

        const autoLoc: FarmLocation = {
          id: "",
          name: "Auto GPS Farm",
          latitude: lat,
          longitude: lng,
          district,
          state,
          soilType: "Black cotton soil",
          irrigationSource: "Canal + borewell"
        };

        try {
          const res = await fetch("/api/location", {
            method: "POST",
            headers: getHeaders({ "Content-Type": "application/json" }),
            body: JSON.stringify(autoLoc)
          });
          const payload = await res.json();
          if (payload.data?.location) {
            setLocation(payload.data.location);
            setStatus(`✅ Live GPS location auto-detected and saved: ${district}, ${state}`);
          } else {
            setLocation(autoLoc);
            setStatus("GPS detected. Please choose state/district and click 'Save'.");
          }
        } catch {
          setLocation(autoLoc);
          setStatus("GPS detected. Please choose state/district and click 'Save'.");
        }
        setGpsLoading(false);
      },
      () => {
        setStatus("GPS access denied/failed. Please configure state/district manually.");
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  function detectGps() {
    if (!navigator.geolocation) {
      setStatus("GPS not available in this browser.");
      return;
    }
    setGpsLoading(true);
    setStatus("Detecting GPS…");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        
        try {
          setStatus("Resolving GPS coordinates…");
          const resolveRes = await fetch("/api/location/resolve", {
            method: "POST",
            headers: getHeaders({ "Content-Type": "application/json" }),
            body: JSON.stringify({ latitude: lat, longitude: lng })
          }).then((r) => r.json());
          
          if (resolveRes.data?.state && resolveRes.data?.district) {
            setLocation((cur) => ({
              ...cur,
              latitude: lat,
              longitude: lng,
              state: resolveRes.data.state,
              district: resolveRes.data.district
            }));
            setStatus(`GPS detected and resolved: ${resolveRes.data.district}, ${resolveRes.data.state}`);
          } else {
            setLocation((cur) => ({
              ...cur,
              latitude: lat,
              longitude: lng
            }));
            setStatus(`GPS detected: ${lat}, ${lng} (could not resolve state/district)`);
          }
        } catch {
          setLocation((cur) => ({
            ...cur,
            latitude: lat,
            longitude: lng
          }));
          setStatus(`GPS detected: ${lat}, ${lng} (could not resolve state/district)`);
        }
        setGpsLoading(false);
      },
      () => {
        setStatus("GPS denied. Please select location manually.");
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  useEffect(() => {
    fetch("/api/location", {
      headers: getHeaders()
    })
      .then((r) => r.json())
      .then((payload) => {
        const locs = payload?.data?.locations;
        if (locs && locs.length > 0) {
          setLocation(locs[0]);
          setStatus("Loaded saved farm location.");
        } else {
          setStatus("No saved location found.");
          detectGpsAndAutoSave();
        }
      })
      .catch(() => setStatus("Could not load location."));
  }, []);

  function handleStateChange(state: string) {
    const newDistricts = getDistricts(state);
    const firstDistrict = newDistricts[0]?.name || "";
    const coords = getCoordinates(state, firstDistrict);
    setLocation((cur) => ({
      ...cur,
      state,
      district: firstDistrict,
      latitude: coords.lat,
      longitude: coords.lon
    }));
    setStatus(`State changed to ${state}. Select your district.`);
  }

  function handleDistrictChange(district: string) {
    const coords = getCoordinates(location.state, district);
    setLocation((cur) => ({
      ...cur,
      district,
      latitude: coords.lat,
      longitude: coords.lon
    }));
  }

  async function saveLocation() {
    setSaving(true);
    setStatus("Saving…");
    try {
      const res = await fetch("/api/location", {
        method: "POST",
        headers: getHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify(location)
      });
      const payload = await res.json();
      if (payload.data) {
        setLocation(payload.data.location);
        setStatus("✅ Farm location saved successfully.");
      } else {
        setStatus(payload.error || "Could not save location.");
      }
    } catch {
      setStatus("Save failed. Please try again.");
    }
    setSaving(false);
  }

  function selectOnMap(event: React.MouseEvent<HTMLButtonElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const lat = 8 + (1 - y) * 29;
    const lng = 68 + x * 29;
    setLocation((cur) => ({
      ...cur,
      latitude: Number(lat.toFixed(6)),
      longitude: Number(lng.toFixed(6))
    }));
    setStatus(`Map point selected: ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.1fr]">
      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPinned className="h-5 w-5 text-primary" />
            Farm Location
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          {/* Farm name */}
          <div className="grid gap-2">
            <Label htmlFor="farm-name">Farm name</Label>
            <Input
              id="farm-name"
              value={location.name}
              onChange={(e) => setLocation({ ...location, name: e.target.value })}
              placeholder="My Farm"
            />
          </div>

          {/* State */}
          <div className="grid gap-2">
            <Label htmlFor="farm-state">State / UT</Label>
            <div className="relative">
              <select
                id="farm-state"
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

          {/* District */}
          <div className="grid gap-2">
            <Label htmlFor="farm-district">District</Label>
            <div className="relative">
              <select
                id="farm-district"
                value={location.district}
                onChange={(e) => handleDistrictChange(e.target.value)}
                disabled={!location.state}
                className="w-full appearance-none rounded-lg border border-input bg-background px-4 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
              >
                <option value="">-- Select District --</option>
                {districts.map((d) => (
                  <option key={d.name} value={d.name}>{d.name}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>

          {/* Pincode auto-filled */}
          <div className="grid gap-2">
            <Label>District HQ Pincode</Label>
            <div className="flex items-center gap-2 rounded-lg border bg-muted/50 px-4 py-2.5 text-sm text-foreground">
              <MapPinned className="h-4 w-4 text-primary" />
              <span className="font-semibold">
                {location.state && location.district 
                  ? getPincode(location.state, location.district) || "N/A"
                  : "Select State & District"}
              </span>
            </div>
          </div>

          {/* GPS coords (auto-filled or GPS) */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="latitude">Latitude</Label>
              <Input
                id="latitude"
                type="number"
                step="0.000001"
                value={location.latitude}
                onChange={(e) => setLocation({ ...location, latitude: Number(e.target.value) })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="longitude">Longitude</Label>
              <Input
                id="longitude"
                type="number"
                step="0.000001"
                value={location.longitude}
                onChange={(e) => setLocation({ ...location, longitude: Number(e.target.value) })}
              />
            </div>
          </div>

          {/* Soil + Water */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="soil">Soil type</Label>
              <Input
                id="soil"
                value={location.soilType}
                onChange={(e) => setLocation({ ...location, soilType: e.target.value })}
                placeholder="Black cotton, Red loamy..."
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="water">Water source</Label>
              <Input
                id="water"
                value={location.irrigationSource}
                onChange={(e) => setLocation({ ...location, irrigationSource: e.target.value })}
                placeholder="Canal, Borewell, Rain-fed..."
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-2">
            <Button onClick={detectGps} type="button" variant="secondary" disabled={gpsLoading}>
              <Crosshair className="h-4 w-4" />
              {gpsLoading ? "Detecting…" : "Detect GPS"}
            </Button>
            <Button onClick={saveLocation} type="button" disabled={saving}>
              <Save className="h-4 w-4" />
              {saving ? "Saving…" : "Save Location"}
            </Button>
          </div>

          <p className="text-sm text-muted-foreground">{status}</p>
        </CardContent>
      </Card>

      {/* Map */}
      <Card>
        <CardHeader>
          <CardTitle>Click map to pick coordinates</CardTitle>
        </CardHeader>
        <CardContent>
          <button
            type="button"
            onClick={selectOnMap}
            className="map-grid relative h-[420px] w-full overflow-hidden rounded-lg border bg-muted text-left cursor-crosshair"
            aria-label="Select farm point on map"
          >
            {/* Marker */}
            <div
              className="absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-white bg-primary shadow-lg transition-all duration-300"
              style={{
                left: `${Math.max(0, Math.min(100, ((location.longitude - 68) / 29) * 100))}%`,
                top: `${Math.max(0, Math.min(100, (1 - (location.latitude - 8) / 29) * 100))}%`
              }}
            />
            {/* Info badge */}
            <div className="absolute bottom-4 left-4 rounded-xl bg-card/90 backdrop-blur-sm px-4 py-2.5 text-sm shadow-lg border">
              <div className="flex items-center gap-2 font-semibold">
                <MapPinned className="h-4 w-4 text-primary" />
                {location.district || "–"}, {location.state || "–"}
              </div>
              <p className="text-muted-foreground mt-0.5 text-xs">
                {location.latitude.toFixed(4)}°N, {location.longitude.toFixed(4)}°E
              </p>
            </div>
          </button>
        </CardContent>
      </Card>
    </div>
  );
}
