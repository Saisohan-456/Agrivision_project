import { apiHandler, parseJson } from "@/lib/api";
import { getUserIdFromRequest } from "@/lib/auth";
import { farmLocations } from "@/lib/mock-data";
import { databaseEnabled, prisma } from "@/lib/prisma";
import { locationSchema } from "@/lib/validation";

export async function GET(request: Request) {
  return apiHandler(request, async () => {
    if (!databaseEnabled) {
      return { locations: farmLocations };
    }

    const userId = getUserIdFromRequest(request);
    if (!userId) {
      return { locations: [] };
    }

    const locations = await prisma.farmLocation.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 20
    });

    return { locations };
  });
}

export async function POST(request: Request) {
  return apiHandler(request, async () => {
    const input = await parseJson(request, locationSchema);
    const userId = getUserIdFromRequest(request);

    if (!databaseEnabled) {
      return {
        location: {
          id: `loc-${Date.now()}`,
          userId,
          ...input
        }
      };
    }

    const location = await prisma.farmLocation.create({
      data: {
        ...input,
        userId: userId || undefined
      }
    });

    return { location };
  });
}
