import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PRIVATE_ROUTES = ['/dashboard', '/admin'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (PRIVATE_ROUTES.some((route) => pathname.startsWith(route))) {
    const hasSession = request.cookies.get('aurora-session');
    if (!hasSession) {
      const url = request.nextUrl.clone();
      url.pathname = '/suporte';
      url.searchParams.set('redirect', pathname);
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/admin/:path*']
};
