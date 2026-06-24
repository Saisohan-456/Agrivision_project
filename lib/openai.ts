import OpenAI from "openai";
import { z } from "zod";
import { logger } from "@/lib/logger";
import { ApiError } from "@/lib/api";

let cachedClient: OpenAI | null = null;

export function getAIClient() {
  const geminiKey = process.env.GEMINI_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  if (geminiKey) {
    if (!cachedClient) {
      cachedClient = new OpenAI({
        apiKey: geminiKey,
        baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/"
      });
    }
    return cachedClient;
  }

  if (openaiKey) {
    if (!cachedClient) {
      cachedClient = new OpenAI({ apiKey: openaiKey });
    }
    return cachedClient;
  }

  return null;
}

export const getOpenAIClient = getAIClient;
export const openAIModel = process.env.OPENAI_MODEL || "gemini-2.5-flash";

// Attempt to extract JSON from a string that may have markdown fences
function extractJson(text: string): string {
  // Remove ```json ... ``` or ``` ... ``` wrappers Gemini sometimes adds
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenced) return fenced[1].trim();
  // Try to find the first { ... } block
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start !== -1 && end !== -1) return text.slice(start, end + 1);
  return text;
}

export async function generateJson<T>({
  system,
  prompt,
  schema,
  schemaName,
  fallback
}: {
  system: string;
  prompt: string;
  schema: z.ZodType<T>;
  schemaName: string;
  fallback: T;
}): Promise<T> {
  const client = getAIClient();
  if (!client) {
    logger.warn({ schemaName }, "no_ai_key_configured");
    throw new Error("No AI Key configured");
  }

  let attempts = 0;
  const maxAttempts = 3;
  let delay = 1000;

  while (attempts < maxAttempts) {
    try {
      attempts++;
      const response = await client.chat.completions.create({
        model: openAIModel,
        messages: [
          { role: "system", content: system },
          {
            role: "user",
            content: `${prompt}\n\nYou MUST respond with ONLY a valid JSON object (no markdown, no explanation) that matches this schema: ${schemaName}`
          }
        ]
      });

      const output = response.choices[0]?.message?.content;
      if (!output) {
        throw new Error("Empty response from AI client");
      }

      const parsed = schema.safeParse(JSON.parse(extractJson(output)));
      if (!parsed.success) {
        logger.warn({ schemaName, error: parsed.error }, "ai_json_schema_mismatch");
        throw new Error("JSON schema parsing mismatch");
      }
      return parsed.data;
    } catch (error: any) {
      if (error?.status === 429 && attempts < maxAttempts) {
        logger.warn({ schemaName, attempt: attempts, delay }, "gemini_rate_limit_retry");
        await new Promise((resolve) => setTimeout(resolve, delay));
        delay *= 2;
        continue;
      }
      if (error?.status === 429) {
        throw new ApiError("Gemini AI API rate limit exceeded. Please wait a moment and try again.", 429);
      }
      logger.error({ error, schemaName }, "generateJson failed");
      throw error;
    }
  }
  throw new Error(`Max attempts reached for generateJson: ${schemaName}`);
}

export async function generateVisionJson<T>({
  file,
  prompt,
  schema,
  schemaName,
  fallback
}: {
  file: File;
  prompt: string;
  schema: z.ZodType<T>;
  schemaName: string;
  fallback: T;
}) {
  const client = getAIClient();
  if (!client) {
    logger.warn({ schemaName }, "no_ai_key_configured");
    throw new Error("No AI Key configured");
  }

  let attempts = 0;
  const maxAttempts = 3;
  let delay = 1500; // slightly longer for vision

  const arrayBuffer = await file.arrayBuffer();
  const base64Image = Buffer.from(arrayBuffer).toString("base64");
  const mimeType = file.type || "image/jpeg";

  while (attempts < maxAttempts) {
    try {
      attempts++;
      const response = await client.chat.completions.create({
        model: openAIModel,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "image_url",
                image_url: { url: `data:${mimeType};base64,${base64Image}` }
              },
              {
                type: "text",
                text: `${prompt}\n\nYou MUST respond with ONLY a valid JSON object (no markdown, no explanation) that matches this schema: ${schemaName}`
              }
            ]
          }
        ]
      });

      const output = response.choices[0]?.message?.content;
      if (!output) {
        throw new Error("Empty response from AI client");
      }

      const parsed = schema.safeParse(JSON.parse(extractJson(output)));
      if (!parsed.success) {
        logger.warn({ schemaName, error: parsed.error }, "ai_vision_schema_mismatch");
        throw new Error("JSON schema parsing mismatch");
      }
      return parsed.data;
    } catch (error: any) {
      if (error?.status === 429 && attempts < maxAttempts) {
        logger.warn({ schemaName, attempt: attempts, delay }, "gemini_vision_rate_limit_retry");
        await new Promise((resolve) => setTimeout(resolve, delay));
        delay *= 2;
        continue;
      }
      if (error?.status === 429) {
        throw new ApiError("Gemini AI API rate limit exceeded. Please wait a moment and try again.", 429);
      }
      logger.error({ error, schemaName }, "generateVisionJson failed");
      throw error;
    }
  }
  throw new Error(`Max attempts reached for generateVisionJson: ${schemaName}`);
}
