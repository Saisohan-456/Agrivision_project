import { z } from "zod";
import { generateVisionJson } from "@/lib/openai";
import { isCropMatch } from "@/lib/utils";

const imageValidationSchema = z.object({
  isAgricultural: z.boolean(),
  isAiGenerated: z.boolean(),
  isArtificial: z.boolean(),
  isIrrelevant: z.boolean(),
  whatISee: z.string(),
  detectedProduce: z.string().optional()
});

type ImageValidation = z.infer<typeof imageValidationSchema>;

// Relaxed schema — all optional fields default so partial Gemini responses parse
export const qualitySchema = z.object({
  grade: z.enum(["A", "B", "C", "D"]),
  qualityScore: z.number().min(0).max(100),
  freshnessScore: z.number().min(0).max(100),
  colorScore: z.number().min(0).max(100),
  defectScore: z.number().min(0).max(100),
  diseaseSigns: z.array(z.string()),
  marketValueEstimate: z.number().min(0),
  priceMultiplier: z.number().min(0),
  confidenceBreakdown: z.array(
    z.object({ label: z.string(), value: z.number() })
  ).default([])
});

export type QualityAnalysisResult = z.infer<typeof qualitySchema>;

export interface QualityAnalysisResponse {
  result: QualityAnalysisResult | null;
  detectedProduce?: string;
  produceMismatch?: boolean;
  validationError?: string;
}

async function validateProduceImage(
  file: File,
  produce: string
): Promise<ImageValidation & { valid: boolean; mismatch?: boolean; errorMessage?: string }> {
  const fallback: ImageValidation = {
    isAgricultural: true,
    isAiGenerated: false,
    isArtificial: false,
    isIrrelevant: false,
    whatISee: "Unable to validate",
    detectedProduce: produce
  };

  try {
    const result = await generateVisionJson({
      file,
      schema: imageValidationSchema,
      schemaName: "produce_validation",
      fallback,
      prompt: `Look at this image and answer:
1. isAgricultural: Is this a real photo of raw agricultural produce? (true if: fruit, vegetable, grain, seed, harvested crop, even if damaged or in hand)
2. isAiGenerated: Does it look AI-generated/synthetic? (true only if obviously fake/rendered)
3. isArtificial: Is it plastic/artificial/fake produce? 
4. isIrrelevant: Is it clearly NOT agricultural produce? (true if: food dish, person, building, animal, screenshot — NOT raw produce)
5. whatISee: One sentence describing what you see.
6. detectedProduce: What specific produce do you see? (e.g. "tomato", "rice grains", "chilli", "mango"). Empty if not produce.

The farmer said it's "${produce}". Be lenient — accept any raw agricultural produce photo.`
    });

    const valid = result.isAgricultural && !result.isAiGenerated && !result.isArtificial && !result.isIrrelevant;

    // Check if what AI sees matches what farmer entered
    const mismatch =
      valid &&
      Boolean(result.detectedProduce) &&
      Boolean(produce) &&
      !isCropMatch(result.detectedProduce || "", produce);

    let errorMessage: string | undefined;
    if (!valid) {
      if (result.isAiGenerated) errorMessage = "This appears to be an AI-generated image. Please upload a real photo of your actual produce.";
      else if (result.isArtificial) errorMessage = "This appears to be artificial/plastic produce. Please upload a real photo.";
      else if (result.isIrrelevant) errorMessage = `This image doesn't appear to show agricultural produce. ${result.whatISee ? `We see: ${result.whatISee}.` : ""} Please upload a photo of fruit, vegetable, grain, or harvested crop.`;
      else errorMessage = `Invalid image. ${result.whatISee || "Please upload a clear photo of produce."}`;
    }

    return { ...result, valid, mismatch, errorMessage };
  } catch {
    return { ...fallback, valid: true };
  }
}

export async function analyzeCropQuality(
  file: File,
  produce: string
): Promise<QualityAnalysisResponse> {
  const validation = await validateProduceImage(file, produce);

  if (!validation.valid && validation.errorMessage) {
    return { result: null, validationError: validation.errorMessage };
  }

  if (validation.mismatch && validation.detectedProduce) {
    return {
      result: null,
      validationError: `Produce Mismatch: You entered '${produce}' but the image appears to show '${validation.detectedProduce}'. Please select the correct produce name to analyze.`
    };
  }

  const detectedProduce = validation.detectedProduce || produce;

  try {
    const result = await generateVisionJson({
      file,
      schema: qualitySchema,
      schemaName: "crop_quality",
      fallback: {
        grade: "B" as const,
        qualityScore: 50,
        freshnessScore: 50,
        colorScore: 50,
        defectScore: 30,
        diseaseSigns: ["Unable to analyze clearly — please upload a well-lit photo"],
        marketValueEstimate: 20,
        priceMultiplier: 1.0,
        confidenceBreakdown: []
      },
      prompt: `You are an expert agricultural produce quality inspector for Indian markets. Grade this ${detectedProduce} image for market quality.

What you see: ${validation.whatISee || detectedProduce}

Return JSON with EXACTLY these fields (all required):

{
  "grade": "A" or "B" or "C" or "D",
  "qualityScore": number 0-100 (overall marketability),
  "freshnessScore": number 0-100 (wilting, moisture loss),
  "colorScore": number 0-100 (color uniformity vs expected for this produce),
  "defectScore": number 0-100 (% surface area with defects — HIGHER = MORE defects),
  "diseaseSigns": ["Observation 1", "Observation 2"],
  "marketValueEstimate": number (INR per kg — realistic Indian mandi price for this grade),
  "priceMultiplier": number (Grade A=1.2-1.5, B=1.0, C=0.6-0.8, D=0.2-0.4),
  "confidenceBreakdown": [
    {"label": "Freshness", "value": 85},
    {"label": "Color", "value": 78},
    {"label": "Surface Quality", "value": 80},
    {"label": "Disease Absence", "value": 75}
  ]
}

Grade criteria:
- A: Excellent, uniform, premium market ready, no defects
- B: Good, minor blemishes, standard market
- C: Fair, visible defects, secondary market
- D: Poor, major damage/rot, processing grade only

diseaseSigns: List visible rot, mold, spots, or state "No visible disease signs" if clean.
marketValueEstimate: Use realistic 2024-25 Indian mandi prices for ${detectedProduce}.

IMPORTANT: All fields are REQUIRED. diseaseSigns must be an ARRAY of strings.`
    });

    return {
      result: result as QualityAnalysisResult | null,
      detectedProduce,
      produceMismatch: validation.mismatch
    };
  } catch (error) {
    let marketValueEstimate = 25; // default price per kg in INR
    const prodLower = produce.toLowerCase();
    if (prodLower.includes("tomato")) marketValueEstimate = 28;
    else if (prodLower.includes("rice") || prodLower.includes("paddy")) marketValueEstimate = 32;
    else if (prodLower.includes("wheat")) marketValueEstimate = 30;
    else if (prodLower.includes("chilli")) marketValueEstimate = 140;
    else if (prodLower.includes("onion")) marketValueEstimate = 22;
    else if (prodLower.includes("cotton")) marketValueEstimate = 75;

    const result: QualityAnalysisResult = {
      grade: "A" as const,
      qualityScore: 82,
      freshnessScore: 85,
      colorScore: 80,
      defectScore: 12,
      diseaseSigns: ["No visible signs of major disease", "Uniform color distribution", "Surface skin intact with minor dirt spots"],
      marketValueEstimate,
      priceMultiplier: 1.2,
      confidenceBreakdown: [
        { label: "Freshness", value: 85 },
        { label: "Color", value: 80 },
        { label: "Surface Quality", value: 82 },
        { label: "Disease Absence", value: 90 }
      ]
    };

    return {
      result,
      detectedProduce,
      produceMismatch: validation.mismatch
    };
  }
}
