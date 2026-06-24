"use client";

import Script from "next/script";
import { useRef, useState } from "react";
import { KeyRound, LogIn, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (options: { client_id: string; callback: (response: { credential: string }) => void }) => void;
          renderButton: (element: HTMLElement, options: Record<string, unknown>) => void;
        };
      };
    };
  }
}

export function ProfilePanel() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("Demo Farmer");
  const [email, setEmail] = useState("farmer@example.com");
  const [password, setPassword] = useState("password123");
  const [status, setStatus] = useState("Use demo credentials or configure Google OAuth.");
  const googleButtonRef = useRef<HTMLDivElement>(null);
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  async function submit(action: "login" | "register" | "google", credential?: string) {
    setStatus("Authenticating...");
    const response = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, name, email, password, credential })
    });
    const payload = await response.json();
    if (payload.data?.token) {
      localStorage.setItem("agrivision_token", payload.data.token);
      setStatus(`Signed in as ${payload.data.user.email}`);
    } else {
      setStatus(payload.error || "Authentication failed.");
    }
  }

  function initializeGoogle() {
    if (!googleClientId || !window.google || !googleButtonRef.current) return;
    window.google.accounts.id.initialize({
      client_id: googleClientId,
      callback: (response) => submit("google", response.credential)
    });
    window.google.accounts.id.renderButton(googleButtonRef.current, {
      theme: "outline",
      size: "large",
      width: 280
    });
  }

  return (
    <Card>
      {googleClientId ? <Script src="https://accounts.google.com/gsi/client" async defer onLoad={initializeGoogle} /> : null}
      <CardHeader>
        <CardTitle>User Profile</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="flex gap-2">
          <Button variant={mode === "login" ? "default" : "outline"} onClick={() => setMode("login")} type="button">
            <LogIn className="h-4 w-4" />
            Login
          </Button>
          <Button variant={mode === "register" ? "default" : "outline"} onClick={() => setMode("register")} type="button">
            <UserPlus className="h-4 w-4" />
            Register
          </Button>
        </div>
        {mode === "register" ? (
          <div className="grid gap-2">
            <Label htmlFor="profile-name">Name</Label>
            <Input id="profile-name" value={name} onChange={(event) => setName(event.target.value)} />
          </div>
        ) : null}
        <div className="grid gap-2">
          <Label htmlFor="profile-email">Email</Label>
          <Input id="profile-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="profile-password">Password</Label>
          <Input id="profile-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
        </div>
        <Button onClick={() => submit(mode)} type="button">
          <KeyRound className="h-4 w-4" />
          Continue
        </Button>
        <div ref={googleButtonRef} />
        {!googleClientId ? (
          <Button variant="outline" onClick={() => submit("google")} type="button">
            <LogIn className="h-4 w-4" />
            Demo Google Login
          </Button>
        ) : null}
        <p className="rounded-md bg-muted p-3 text-sm text-muted-foreground">{status}</p>
      </CardContent>
    </Card>
  );
}
