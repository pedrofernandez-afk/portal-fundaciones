import { NextResponse } from 'next/server';

// Protege /admin con usuario cualquiera + ADMIN_PASSWORD (autenticación básica).
export function proxy(req) {
  const [, b64 = ''] = (req.headers.get('authorization') || '').split(' ');
  const pass = atob(b64).split(':').slice(1).join(':');
  if (process.env.ADMIN_PASSWORD && pass === process.env.ADMIN_PASSWORD) return NextResponse.next();
  return new NextResponse('Acceso restringido', { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="admin"' } });
}
export const config = { matcher: ['/admin/:path*'] };
