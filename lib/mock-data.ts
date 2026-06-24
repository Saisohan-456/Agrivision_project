import type {
  CropRecommendation,
  FarmLocation,
  MarketPrice,
  PestDetectionResult,
  QualityAnalysisResult,
  WeatherIntelligence
} from "@/types/domain";

export const defaultLocation: FarmLocation = {
  id: "loc-demo-guntur",
  name: "Demo Farm",
  latitude: 16.3067,
  longitude: 80.4365,
  district: "Guntur",
  state: "Andhra Pradesh",
  soilType: "Black cotton soil",
  irrigationSource: "Canal + borewell"
};

export const farmLocations: FarmLocation[] = [
  defaultLocation,
  {
    id: "loc-demo-warangal",
    name: "Red Soil Plot",
    latitude: 17.9689,
    longitude: 79.5941,
    district: "Warangal",
    state: "Telangana",
    soilType: "Red sandy loam",
    irrigationSource: "Drip irrigation"
  }
];

export const weatherMock: WeatherIntelligence = {
  current: {
    temperature: 31,
    humidity: 68,
    windSpeed: 11,
    rainfall: 7,
    uvIndex: 6,
    condition: "Partly cloudy"
  },
  forecast: Array.from({ length: 7 }).map((_, index) => ({
    date: new Date(Date.now() + index * 86400000).toISOString(),
    temperatureMin: 24 + (index % 3),
    temperatureMax: 32 + (index % 4),
    rainfall: [7, 12, 4, 0, 18, 9, 3][index],
    humidity: [68, 72, 66, 61, 76, 70, 65][index],
    condition: ["Cloudy", "Rain", "Clear", "Sunny", "Rain", "Cloudy", "Clear"][index]
  })),
  recommendations: [
    "Plan sowing in the next 5-7 days if soil moisture remains above moderate.",
    "Reduce irrigation on rainfall days and resume light irrigation after 48 hours.",
    "Apply preventive fungicide or neem spray if humidity stays above 70% for two days.",
    "Avoid pesticide spray during high wind periods to reduce drift."
  ],
  alerts: ["Moderate rain expected in 48 hours", "High UV during afternoon field work"]
};

export const marketPrices: MarketPrice[] = [
  {
    crop: "Rice",
    mandi: "Guntur",
    district: "Guntur",
    msp: 2300,
    marketPrice: 2520,
    trend: "Up",
    demand: "High",
    history: [
      { date: "2026-06-07", price: 2410, msp: 2300 },
      { date: "2026-06-08", price: 2440, msp: 2300 },
      { date: "2026-06-09", price: 2475, msp: 2300 },
      { date: "2026-06-10", price: 2480, msp: 2300 },
      { date: "2026-06-11", price: 2510, msp: 2300 },
      { date: "2026-06-12", price: 2520, msp: 2300 }
    ]
  },
  {
    crop: "Groundnut",
    mandi: "Kurnool",
    district: "Kurnool",
    msp: 6377,
    marketPrice: 6120,
    trend: "Stable",
    demand: "Medium",
    history: [
      { date: "2026-06-07", price: 6060, msp: 6377 },
      { date: "2026-06-08", price: 6100, msp: 6377 },
      { date: "2026-06-09", price: 6110, msp: 6377 },
      { date: "2026-06-10", price: 6140, msp: 6377 },
      { date: "2026-06-11", price: 6125, msp: 6377 },
      { date: "2026-06-12", price: 6120, msp: 6377 }
    ]
  },
  {
    crop: "Chilli",
    mandi: "Guntur",
    district: "Guntur",
    msp: 0,
    marketPrice: 15200,
    trend: "Down",
    demand: "High",
    history: [
      { date: "2026-06-07", price: 16100, msp: 0 },
      { date: "2026-06-08", price: 15900, msp: 0 },
      { date: "2026-06-09", price: 15840, msp: 0 },
      { date: "2026-06-10", price: 15580, msp: 0 },
      { date: "2026-06-11", price: 15350, msp: 0 },
      { date: "2026-06-12", price: 15200, msp: 0 }
    ]
  },
  {
    crop: "Cotton",
    mandi: "Warangal",
    district: "Warangal",
    msp: 7121,
    marketPrice: 7480,
    trend: "Up",
    demand: "Medium",
    history: [
      { date: "2026-06-07", price: 7200, msp: 7121 },
      { date: "2026-06-08", price: 7310, msp: 7121 },
      { date: "2026-06-09", price: 7350, msp: 7121 },
      { date: "2026-06-10", price: 7410, msp: 7121 },
      { date: "2026-06-11", price: 7435, msp: 7121 },
      { date: "2026-06-12", price: 7480, msp: 7121 }
    ]
  }
];

export const baselineRecommendations: CropRecommendation[] = [
  {
    crop: "Rice",
    localName: "వరి / धान",
    season: "Kharif",
    suitabilityScore: 92,
    expectedYield: "5.2-6.4 t/ha",
    expectedProfit: 68000,
    marketDemand: "High",
    riskLevel: "Medium",
    waterNeed: "High",
    explanation: "Strong rainfall support, canal access, and mandi prices above MSP make rice a reliable Kharif option."
  },
  {
    crop: "Groundnut",
    localName: "వేరుశెనగ / मूंगफली",
    season: "Kharif",
    suitabilityScore: 88,
    expectedYield: "2.1-2.8 t/ha",
    expectedProfit: 52000,
    marketDemand: "Medium",
    riskLevel: "Low",
    waterNeed: "Medium",
    explanation: "Groundnut balances water use and price risk, especially in red sandy loam and moderate rainfall pockets."
  },
  {
    crop: "Cotton",
    localName: "పత్తి / कपास",
    season: "Kharif",
    suitabilityScore: 82,
    expectedYield: "1.8-2.4 t/ha",
    expectedProfit: 61000,
    marketDemand: "Medium",
    riskLevel: "High",
    waterNeed: "Medium",
    explanation: "Cotton has attractive prices, but pest monitoring and timely spray windows are essential."
  }
];

export const pestMock: PestDetectionResult = {
  pestName: "Brown Plant Hopper",
  localName: "గోధుమ రంగు దోమ / भूरा तना फुदका",
  scientificName: "Nilaparvata lugens",
  diseaseName: "Hopper burn risk",
  confidenceScore: 0.91,
  severityLevel: "High",
  symptoms: [
    "Yellowing and drying patches near plant base",
    "Sticky honeydew and sooty mould",
    "Plants wilt in circular field patches"
  ],
  causes: [
    "Dense canopy with high nitrogen use",
    "Standing water and humid weather",
    "Delayed field scouting after rainfall"
  ],
  spreadInformation: "Adults migrate quickly across adjacent paddy plots, especially when wind and humidity are high.",
  treatments: {
    chemical: [
      "Use recommended dose of pymetrozine or buprofezin after local extension approval.",
      "Avoid repeated broad-spectrum sprays that kill natural predators."
    ],
    organic: [
      "Spray neem seed kernel extract at 5% during early infestation.",
      "Drain excess water for 2-3 days to disturb hopper habitat."
    ],
    biological: [
      "Conserve spiders and mirid bugs by avoiding unnecessary insecticide.",
      "Install light traps away from the field edge to monitor adult movement."
    ]
  },
  preventiveMeasures: [
    "Use balanced nitrogen and avoid dense transplanting.",
    "Scout lower stem twice a week during humid weather.",
    "Maintain field bund hygiene and remove volunteer hosts."
  ],
  confidenceBreakdown: [
    { label: "Pest", value: 91 },
    { label: "Severity", value: 84 },
    { label: "Leaf pattern", value: 78 },
    { label: "Treatment match", value: 88 }
  ]
};

export const qualityMock: QualityAnalysisResult = {
  grade: "A",
  qualityScore: 94,
  freshnessScore: 96,
  colorScore: 92,
  defectScore: 8,
  diseaseSigns: ["No visible rot", "Minor surface scarring only"],
  marketValueEstimate: 35,
  priceMultiplier: 1.2,
  confidenceBreakdown: [
    { label: "Freshness", value: 96 },
    { label: "Color", value: 92 },
    { label: "Defect control", value: 88 },
    { label: "Disease absence", value: 93 }
  ]
};

export const knowledgeBase = [
  {
    topic: "rice",
    content:
      "Rice performs best with assured water, clay loam to black soils, and warm humid weather. Key risks are blast, sheath blight, and brown plant hopper."
  },
  {
    topic: "groundnut",
    content:
      "Groundnut suits red sandy loam soils with good drainage. Avoid waterlogging and monitor for leaf spot and collar rot."
  },
  {
    topic: "weather",
    content:
      "Rainfall above 15 mm in a day usually allows irrigation skipping. High humidity for two days increases fungal disease risk."
  },
  {
    topic: "market",
    content:
      "Sell quickly when market price is above MSP and trend is falling. Hold only when storage quality is good and price trend is rising."
  },
  {
    topic: "organic pest",
    content:
      "Neem seed kernel extract, pheromone traps, sticky traps, and biological predators are useful for integrated pest management."
  }
];
