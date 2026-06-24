import { apiHandler, requireFile } from "@/lib/api";
import { analyzeCropQuality } from "@/lib/quality";
import { databaseEnabled, prisma } from "@/lib/prisma";
import { qualityMock } from "@/lib/mock-data";

export const runtime = "nodejs";

export async function GET(request: Request) {
  return apiHandler(request, async () => {
    if (databaseEnabled) {
      const latest = await prisma.qualityReport.findFirst({ orderBy: { createdAt: "desc" } });
      if (latest) {
        return {
          report: {
            ...latest,
            diseaseSigns: JSON.parse(latest.diseaseSigns as string),
            confidenceBreakdown: JSON.parse(latest.confidenceBreakdown as string)
          }
        };
      }
    }
    return { report: qualityMock };
  });
}

export async function POST(request: Request) {
  return apiHandler(
    request,
    async () => {
      const formData = await request.formData();
      const file = requireFile(formData);
      const produce = String(formData.get("produce") || "Unknown produce");

      const { result, validationError, detectedProduce, produceMismatch } =
        await analyzeCropQuality(file, produce);

      if (!result || validationError) {
        return {
          error: true,
          message:
            validationError ||
            "Could not analyze image. Please upload a clear, well-lit photo of your produce."
        };
      }

      if (databaseEnabled) {
        try {
          await prisma.qualityReport.create({
            data: {
              produce: detectedProduce || produce,
              grade: result.grade,
              qualityScore: result.qualityScore,
              freshnessScore: result.freshnessScore,
              colorScore: result.colorScore,
              defectScore: result.defectScore,
              diseaseSigns: JSON.stringify(result.diseaseSigns),
              marketValueEstimate: result.marketValueEstimate,
              priceMultiplier: result.priceMultiplier,
              confidenceBreakdown: JSON.stringify(result.confidenceBreakdown)
            }
          });
        } catch {
          // DB save failure doesn't block response
        }
      }

      return {
        report: result,
        detectedProduce,
        produceMismatch,
        mismatchNote: produceMismatch
          ? `Note: You entered "${produce}" but the image appears to show "${detectedProduce}". Analysis was done for the detected produce.`
          : undefined
      };
    },
    { limit: 20 }
  );
}
