import { NextRequest, NextResponse } from "next/server";

// Password-protects the whole staff site with the browser's built-in login box.
// Change the login in Vercel: Settings → Environment Variables → STAFF_USERNAME / STAFF_PASSWORD.
export function middleware(req: NextRequest) {
  // The iPhone recording app uses its own API key (checked in lib/recorderAuth.ts), not the staff login.
  if (req.nextUrl.pathname.startsWith("/api/recorder/")) return NextResponse.next();
  const user = process.env.STAFF_USERNAME;
  const pass = process.env.STAFF_PASSWORD;
  // No login configured: keep the site locked rather than fall back to a default.
  if (!user || !pass) return new NextResponse("Site locked: set STAFF_USERNAME and STAFF_PASSWORD in Vercel.", { status: 503 });

  const header = req.headers.get("authorization");
  if (header?.startsWith("Basic ")) {
    try {
      const [u, ...rest] = atob(header.slice(6)).split(":");
      if (u === user && rest.join(":") === pass) return NextResponse.next();
    } catch {
      /* fall through to the login prompt */
    }
  }
  return new NextResponse("Login required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="TSP Staff", charset="UTF-8"' },
  });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
