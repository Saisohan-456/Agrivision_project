"use client";

import { useEffect, useRef, useState } from "react";
import { MapPin, Mic, Send, Volume2 } from "lucide-react";
import type { Language } from "@/types/domain";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

type SpeechRecognitionEventLike = { results: ArrayLike<ArrayLike<{ transcript: string }>> };
type SpeechRecognitionInstance = { lang: string; onresult: ((e: SpeechRecognitionEventLike) => void) | null; start: () => void };
type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  language: Language;
  createdAt: string;
}

export function ChatAssistant() {
  const [language, setLanguage] = useState<Language>("en");
  const [message, setMessage] = useState("");
  const [location, setLocation] = useState<string>("");
  const [history, setHistory] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: "Namaste! I'm AgriVision AI. Ask me anything about crops, pests, weather, irrigation, soil, market prices, or government schemes — in English, Hindi, or Telugu.",
      language: "en",
      createdAt: new Date().toISOString()
    }
  ]);
  const [loading, setLoading] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-detect location for richer context
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            const { latitude, longitude } = pos.coords;
            // Reverse geocode using Open-Meteo timezone info as a proxy
            const res = await fetch(
              `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&timezone=auto&forecast_days=1&current=temperature_2m`
            );
            const data = await res.json();
            const timezone = data.timezone || "";
            setLocation(`${latitude.toFixed(4)}, ${longitude.toFixed(4)} (${timezone})`);
          } catch {
            setLocation("India");
          }
        },
        () => setLocation("India")
      );
    }
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history]);

  async function sendMessage() {
    if (!message.trim()) return;

    const userMsg: ChatMessage = {
      role: "user",
      content: message.trim(),
      language,
      createdAt: new Date().toISOString()
    };

    setHistory((h) => [...h, userMsg]);
    setMessage("");
    setLoading(true);

    // Build history context (last 6 turns) to send to API
    const historyForApi = [...history, userMsg]
      .filter((m) => m.role === "user" || m.role === "assistant")
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }));

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg.content,
          language,
          location: location || "India",
          history: historyForApi
        })
      });
      const payload = await response.json();
      const answer =
        payload.data?.answer?.answer ||
        payload.error ||
        "I could not answer that right now. Please try again.";

      setHistory((h) => [
        ...h,
        { role: "assistant", content: answer, language, createdAt: new Date().toISOString() }
      ]);
    } catch {
      setHistory((h) => [
        ...h,
        {
          role: "assistant",
          content: "Network error. Please check your connection and try again.",
          language,
          createdAt: new Date().toISOString()
        }
      ]);
    }

    setLoading(false);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  function startVoice() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    recognitionRef.current = new SR();
    recognitionRef.current.lang = language === "hi" ? "hi-IN" : language === "te" ? "te-IN" : "en-IN";
    recognitionRef.current.onresult = (e) => setMessage(e.results[0][0].transcript);
    recognitionRef.current.start();
  }

  function speakLast() {
    const last = [...history].reverse().find((m) => m.role === "assistant");
    if (!last || !window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(last.content);
    utterance.lang = language === "hi" ? "hi-IN" : language === "te" ? "te-IN" : "en-IN";
    window.speechSynthesis.speak(utterance);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[0.75fr_1.25fr]">
      {/* Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Assistant Controls</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <label className="text-sm font-medium">Language</label>
            <Select value={language} onChange={(e) => setLanguage(e.target.value as Language)}>
              <option value="en">English</option>
              <option value="hi">हिंदी (Hindi)</option>
              <option value="te">తెలుగు (Telugu)</option>
            </Select>
          </div>

          {location && (
            <div className="flex items-center gap-2 rounded-md bg-muted p-3 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4 shrink-0 text-primary" />
              <span className="truncate">{location}</span>
            </div>
          )}

          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              language === "hi"
                ? "अपना सवाल यहाँ लिखें… (Enter से भेजें)"
                : language === "te"
                  ? "మీ ప్రశ్న ఇక్కడ రాయండి… (Enter నొక్కండి)"
                  : "Ask about crops, pests, weather, market… (Enter to send)"
            }
            className="min-h-[120px]"
          />

          <div className="flex flex-wrap gap-2">
            <Button onClick={sendMessage} disabled={loading || !message.trim()} className="flex-1">
              <Send className="h-4 w-4" />
              {loading ? "Thinking…" : "Send"}
            </Button>
            <Button variant="outline" onClick={startVoice} type="button" title="Voice input">
              <Mic className="h-4 w-4" />
            </Button>
            <Button variant="outline" onClick={speakLast} type="button" title="Read last answer aloud">
              <Volume2 className="h-4 w-4" />
            </Button>
          </div>

          <div className="rounded-md bg-muted p-3 text-xs text-muted-foreground space-y-1">
            <p className="font-semibold">You can ask about:</p>
            <p>🌾 Crop selection & sowing timing</p>
            <p>🐛 Pest & disease treatment</p>
            <p>🌧️ Irrigation & water management</p>
            <p>💰 MSP, mandi prices, selling tips</p>
            <p>🏛️ PM-KISAN, KCC, govt schemes</p>
          </div>
        </CardContent>
      </Card>

      {/* Conversation */}
      <Card className="flex flex-col">
        <CardHeader>
          <CardTitle>Conversation</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 overflow-y-auto max-h-[620px] pr-2">
          {history.map((item, index) => (
            <div
              key={`${item.createdAt}-${index}`}
              className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                item.role === "user"
                  ? "ml-auto bg-primary text-primary-foreground rounded-br-sm"
                  : "bg-muted text-foreground rounded-bl-sm"
              }`}
            >
              {item.content}
            </div>
          ))}
          {loading && (
            <div className="flex gap-1 bg-muted w-fit rounded-2xl px-4 py-3">
              <span className="h-2 w-2 rounded-full bg-muted-foreground animate-bounce [animation-delay:0ms]" />
              <span className="h-2 w-2 rounded-full bg-muted-foreground animate-bounce [animation-delay:150ms]" />
              <span className="h-2 w-2 rounded-full bg-muted-foreground animate-bounce [animation-delay:300ms]" />
            </div>
          )}
          <div ref={bottomRef} />
        </CardContent>
      </Card>
    </div>
  );
}
