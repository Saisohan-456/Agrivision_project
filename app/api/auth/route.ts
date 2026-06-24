import { ApiError, apiHandler, parseJson } from "@/lib/api";
import { hashPassword, verifyPassword, signToken } from "@/lib/auth";
import { databaseEnabled, prisma } from "@/lib/prisma";
import { authRequestSchema } from "@/lib/validation";

export async function POST(request: Request) {
  return apiHandler(request, async () => {
    const input = await parseJson(request, authRequestSchema);

    if (input.action === "google") {
      const googleUser = await verifyGoogleCredential(input.credential);
      const user = googleUser ?? {
        id: "demo-google-user",
        email: input.email,
        name: input.name ?? "Demo Farmer"
      };
      const token = signToken({ userId: user.id, email: user.email, name: user.name ?? undefined });
      return { token, user, provider: "google" };
    }

    if (!input.password) {
      throw new ApiError("Password is required", 422);
    }

    if (!databaseEnabled) {
      const user = {
        id: "demo-user",
        email: input.email,
        name: input.name ?? "Demo Farmer"
      };
      const token = signToken({ userId: user.id, email: user.email, name: user.name ?? undefined });
      return { token, user, mode: "demo" };
    }

    if (input.action === "register") {
      const existing = await prisma.user.findUnique({ where: { email: input.email } });
      if (existing) {
        throw new ApiError("User already exists", 409);
      }
      const user = await prisma.user.create({
        data: {
          email: input.email,
          name: input.name,
          passwordHash: hashPassword(input.password)
        }
      });
      const token = signToken({ userId: user.id, email: user.email, name: user.name ?? undefined });
      return { token, user: sanitizeUser(user) };
    }

    const user = await prisma.user.findUnique({ where: { email: input.email } });
    if (!user?.passwordHash || !verifyPassword(input.password, user.passwordHash)) {
      throw new ApiError("Invalid email or password", 401);
    }

    const token = signToken({ userId: user.id, email: user.email, name: user.name ?? undefined });
    return { token, user: sanitizeUser(user) };
  });
}

function sanitizeUser<T extends { passwordHash?: string | null }>(user: T) {
  const safeUser = { ...user };
  delete safeUser.passwordHash;
  return safeUser;
}

async function verifyGoogleCredential(credential?: string) {
  if (!credential || !process.env.GOOGLE_CLIENT_ID) {
    return null;
  }

  const url = new URL("https://oauth2.googleapis.com/tokeninfo");
  url.searchParams.set("id_token", credential);
  const response = await fetch(url);
  if (!response.ok) {
    throw new ApiError("Invalid Google credential", 401);
  }

  const payload = await response.json();
  if (payload.aud !== process.env.GOOGLE_CLIENT_ID) {
    throw new ApiError("Google credential audience mismatch", 401);
  }

  if (!databaseEnabled) {
    return {
      id: payload.sub,
      email: payload.email,
      name: payload.name
    };
  }

  const user = await prisma.user.upsert({
    where: { email: payload.email },
    update: {
      name: payload.name,
      googleId: payload.sub
    },
    create: {
      email: payload.email,
      name: payload.name,
      googleId: payload.sub
    }
  });

  return {
    id: user.id,
    email: user.email,
    name: user.name
  };
}
