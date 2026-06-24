import { apiHandler, parseJson } from "@/lib/api";
import { resolveCoordinatesLocal, getPincode } from "@/lib/india-locations";
import { z } from "zod";

const resolveRequestSchema = z.object({
  latitude: z.number(),
  longitude: z.number()
});

export async function POST(request: Request) {
  return apiHandler(request, async () => {
    const { latitude, longitude } = await parseJson(request, resolveRequestSchema);

    // Resolve offline instantly using closest coordinates map
    const resolved = resolveCoordinatesLocal(latitude, longitude);
    const pincode = getPincode(resolved.state, resolved.district);

    return {
      state: resolved.state,
      district: resolved.district,
      pincode: pincode || "522001"
    };
  });
}
