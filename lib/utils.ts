import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0
});

export const percent = new Intl.NumberFormat("en-IN", {
  style: "percent",
  maximumFractionDigits: 0
});

export function formatDate(value: string | Date) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short"
  }).format(new Date(value));
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function riskTone(risk: string) {
  switch (risk.toLowerCase()) {
    case "low":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200";
    case "medium":
      return "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200";
    case "high":
    case "critical":
      return "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200";
    default:
      return "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200";
  }
}

export function isCropMatch(detected: string, expected: string): boolean {
  const det = (detected || "").toLowerCase().trim();
  const exp = (expected || "").toLowerCase().trim();

  if (!det || !exp) return true;

  if (det.includes(exp) || exp.includes(det)) return true;

  const groups = [
    ["rice", "paddy", "dhan", "padi", "wari", "paddy crop", "rice plant", "వరి", "धान"],
    ["wheat", "gehu", "gehun", "godhuma", "wheat plant", "गेहूं", "గోధుమ"],
    ["maize", "corn", "makka", "makki", "makkajonna", "mazie", "mize", "मक्का"],
    ["cotton", "kapas", "patti", "cotton plant", "cotton boll", "పత్తి", "कपास"],
    ["chilli", "chili", "pepper", "mirchi", "mirapa", "chillies", "మిరప", "मिर्च"],
    ["tomato", "tamatar", "tomatoes", "tomato plant", "టమోటా", "टमाटर"],
    ["onion", "pyaaz", "pyaz", "ullipaya", "onions", "onion plant", "ఉల్లిపాయ", "प्याज़"]
  ];

  for (const group of groups) {
    const hasDet = group.some(item => det.includes(item) || item.includes(det));
    const hasExp = group.some(item => exp.includes(item) || item.includes(exp));
    if (hasDet && hasExp) return true;
  }

  return false;
}
