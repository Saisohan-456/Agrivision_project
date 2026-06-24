import { ApiError, apiHandler, requireFile } from "@/lib/api";
import { analyzePestImage } from "@/lib/pest";
import { databaseEnabled, prisma } from "@/lib/prisma";
import { pestMock } from "@/lib/mock-data";
import type { Language } from "@/types/domain";

export const runtime = "nodejs";

export async function GET(request: Request) {
  return apiHandler(request, async () => {
    if (databaseEnabled) {
      const latest = await prisma.pestReport.findFirst({ orderBy: { createdAt: "desc" } });
      if (latest) {
        return {
          report: {
            ...latest,
            symptoms: JSON.parse(latest.symptoms as string),
            causes: JSON.parse(latest.causes as string),
            treatments: JSON.parse(latest.treatments as string),
            preventiveMeasures: JSON.parse(latest.preventiveMeasures as string),
            confidenceBreakdown: JSON.parse(latest.confidenceBreakdown as string)
          }
        };
      }
    }
    return { report: pestMock };
  });
}

export async function POST(request: Request) {
  return apiHandler(
    request,
    async () => {
      const formData = await request.formData();
      const file = requireFile(formData);
      const crop = String(formData.get("crop") || "Unknown crop");
      const language = String(formData.get("language") || "en") as Language;

      if (!["en", "hi", "te"].includes(language)) {
        throw new ApiError("Unsupported language", 422);
      }

      const { result, validationError, validationNote } = await analyzePestImage(file, crop, language);

      // Image failed validation
      if (!result || validationError) {
        return {
          error: true,
          message: validationError || "Could not analyze image. Please upload a clear photo of your crop."
        };
      }

      // Save to DB
      if (databaseEnabled) {
        try {
          await prisma.pestReport.create({
            data: {
              crop,
              pestName: result.pestName,
              localName: result.localName,
              scientificName: result.scientificName || "N/A",
              diseaseName: result.diseaseName || "",
              confidenceScore: result.confidenceScore,
              severityLevel: result.severityLevel,
              symptoms: JSON.stringify(result.symptoms),
              causes: JSON.stringify(result.causes),
              spreadInformation: result.spreadInformation || "",
              treatments: JSON.stringify(result.treatments),
              preventiveMeasures: JSON.stringify(result.preventiveMeasures),
              confidenceBreakdown: JSON.stringify(result.confidenceBreakdown)
            }
          });
        } catch {
          // DB save failure doesn't block response
        }
      }

      return { report: result, note: validationNote };
    },
    { limit: 20 }
  );
}
