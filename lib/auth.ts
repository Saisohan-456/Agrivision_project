import crypto from 'crypto';

const SECRET = process.env.JWT_SECRET || 'agrivision-local-jwt-secret-key-12345';

// ---------------------------------------------------------------------------
// Password helpers
// ---------------------------------------------------------------------------

/**
 * Hash a password using scryptSync with a random 16-byte salt.
 * Returns a string in the format  "salt_hex:hash_hex"
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

/**
 * Verify a plain-text password against the stored "salt:hash" string.
 */
export function verifyPassword(password: string, stored: string): boolean {
  const [salt, storedHash] = stored.split(':');
  if (!salt || !storedHash) return false;
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  // Use timingSafeEqual to prevent timing attacks
  try {
    return crypto.timingSafeEqual(
      Buffer.from(hash, 'hex'),
      Buffer.from(storedHash, 'hex')
    );
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// JWT helpers  (HS256, base64url, pure crypto — no jose / jsonwebtoken)
// ---------------------------------------------------------------------------

type TokenPayload = {
  userId: string;
  email: string;
  name?: string;
};

function base64urlEncode(input: string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
}

function base64urlDecode(input: string): string {
  // Pad back to standard base64
  const padded = input + '='.repeat((4 - (input.length % 4)) % 4);
  return Buffer.from(padded.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
}

function hmacSign(data: string): string {
  return crypto
    .createHmac('sha256', SECRET)
    .update(data)
    .digest('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
}

/**
 * Create a signed HS256 JWT that expires in 7 days.
 */
export function signToken(payload: TokenPayload): string {
  const header = base64urlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const now = Math.floor(Date.now() / 1000);
  const claims = base64urlEncode(
    JSON.stringify({
      ...payload,
      iat: now,
      exp: now + 7 * 24 * 60 * 60, // 7 days
    })
  );
  const signature = hmacSign(`${header}.${claims}`);
  return `${header}.${claims}.${signature}`;
}

/**
 * Verify a JWT token. Returns the payload if valid, null otherwise.
 */
export function verifyToken(token: string): TokenPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [header, claims, signature] = parts;
    const expectedSig = hmacSign(`${header}.${claims}`);

    // Constant-time comparison
    if (
      expectedSig.length !== signature.length ||
      !crypto.timingSafeEqual(Buffer.from(expectedSig), Buffer.from(signature))
    ) {
      return null;
    }

    const payload = JSON.parse(base64urlDecode(claims));
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now) return null; // Expired

    return {
      userId: payload.userId,
      email: payload.email,
      name: payload.name,
    };
  } catch {
    return null;
  }
}

/**
 * Extract the Bearer token from an Authorization header.
 */
export function getBearerToken(request: Request): string | null {
  const header = request.headers.get('authorization');
  if (!header?.startsWith('Bearer ')) return null;
  return header.slice('Bearer '.length);
}

/**
 * Get userId from request cookies or Authorization header.
 */
export function getUserIdFromRequest(request: Request): string | null {
  const authHeader = request.headers.get('authorization');
  let token = authHeader?.startsWith('Bearer ') ? authHeader.slice('Bearer '.length).trim() : null;

  if (!token) {
    const cookieHeader = request.headers.get('cookie') || '';
    const cookies = Object.fromEntries(
      cookieHeader.split(';').map((c) => {
        const parts = c.trim().split('=');
        return [parts[0], parts.slice(1).join('=')];
      })
    );
    token = cookies['av_token'] || null;
  }

  if (!token) return null;
  const payload = verifyToken(token);
  return payload ? payload.userId : null;
}
