import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Public routes that do NOT require authentication.
 * Uses prefix-matching so /api/auth/login, /api/auth/signup, etc. are all public.
 */
const PUBLIC_PREFIXES = ['/', '/login', '/signup', '/api/auth/'];

function isPublic(pathname: string): boolean {
  // Exact root match
  if (pathname === '/') return true;

  return PUBLIC_PREFIXES.some((prefix) => {
    if (prefix === '/') return false; // handled above
    return pathname === prefix || pathname.startsWith(prefix);
  });
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow all public routes through immediately
  if (isPublic(pathname)) {
    return NextResponse.next();
  }

  // ── Token extraction ──────────────────────────────────────────────────────
  // 1. Check HttpOnly / regular cookie named "av_token"
  const cookieToken = request.cookies.get('av_token')?.value;

  // 2. Fall back to Authorization header  (Bearer <token>)
  const authHeader = request.headers.get('authorization') ?? '';
  const bearerToken = authHeader.startsWith('Bearer ')
    ? authHeader.slice('Bearer '.length).trim()
    : null;

  const token = cookieToken || bearerToken;

  // ── Gate ──────────────────────────────────────────────────────────────────
  if (!token) {
    // For API routes return 401 JSON instead of redirect
    if (pathname.startsWith('/api/')) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('from', pathname); // preserve intended destination
    return NextResponse.redirect(loginUrl);
  }

  // Token present — let the request through.
  // Full cryptographic verification happens inside each API route handler.
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all routes EXCEPT:
     *  - Next.js internals (_next/static, _next/image, favicon.ico)
     *  - Top-level static files (*.png, *.svg, etc.)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|svg|ico|webp|woff2?|ttf|otf|mp4|pdf)$).*)',
  ],
};
