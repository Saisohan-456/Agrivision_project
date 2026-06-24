export type Language = "en" | "hi" | "te";
export type Season = "Kharif" | "Rabi" | "Zaid";
export type RiskLevel = "Low" | "Medium" | "High";
export type Severity = "Low" | "Medium" | "High" | "Critical";
export type QualityGrade = "A" | "B" | "C" | "D";

export interface FarmLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  district: string;
  state: string;
  soilType: string;
  irrigationSource: string;
}

export interface WeatherCurrent {
  temperature: number;
  humidity: number;
  windSpeed: number;
  rainfall: number;
  uvIndex: number;
  condition: string;
}

export interface ForecastDay {
  date: string;
  temperatureMin: number;
  temperatureMax: number;
  rainfall: number;
  humidity: number;
  condition: string;
}

export interface WeatherIntelligence {
  current: WeatherCurrent;
  forecast: ForecastDay[];
  recommendations: string[];
  alerts: string[];
}

export interface MarketPrice {
  crop: string;
  mandi: string;
  district: string;
  msp: number;
  marketPrice: number;
  trend: "Up" | "Stable" | "Down";
  demand: "Low" | "Medium" | "High";
  history: Array<{ date: string; price: number; msp?: number }>;
}

export interface CropRecommendation {
  crop: string;
  localName: string;
  season: Season;
  suitabilityScore: number;
  expectedYield: string;
  expectedProfit: number;
  marketDemand: "Low" | "Medium" | "High";
  riskLevel: RiskLevel;
  waterNeed: "Low" | "Medium" | "High";
  explanation: string;
}

export interface PestDetectionResult {
  pestName: string;
  localName: string;
  scientificName?: string;
  diseaseName?: string;
  confidenceScore: number;
  severityLevel: Severity;
  symptoms: string[];
  causes?: string[];
  spreadInformation?: string;
  treatments: {
    chemical: string[];
    organic: string[];
    biological?: string[];
  };
  preventiveMeasures?: string[];
  confidenceBreakdown?: Array<{ label: string; value: number }>;
}

export interface QualityAnalysisResult {
  grade: QualityGrade;
  qualityScore: number;
  freshnessScore: number;
  colorScore: number;
  defectScore: number;
  diseaseSigns: string[];
  marketValueEstimate: number;
  priceMultiplier: number;
  confidenceBreakdown?: Array<{ label: string; value: number }>;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  language: Language;
  createdAt: string;
}
