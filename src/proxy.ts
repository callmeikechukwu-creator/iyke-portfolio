import { NextResponse, type NextRequest } from "next/server";

const RESPONSE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
  "X-Robots-Tag": "noindex, nofollow",
};

type SiteMode = "maintenance" | "live" | "moved";

function getMode(value: string | undefined): SiteMode {
  return value === "live" || value === "moved" ? value : "maintenance";
}

function getMoveDestination(request: NextRequest): URL | null {
  try {
    const destination = new URL(process.env.SITE_MOVED_URL ?? "");
    if (
      destination.protocol !== "https:" ||
      destination.username ||
      destination.password ||
      destination.origin === request.nextUrl.origin
    ) {
      return null;
    }
    return destination;
  } catch {
    return null;
  }
}

function respond(request: NextRequest, status: number, contentType: string, body: string) {
  return new NextResponse(request.method === "HEAD" ? null : body, {
    status,
    headers: {
      ...RESPONSE_HEADERS,
      "Content-Type": `${contentType}; charset=utf-8`,
    },
  });
}

export function proxy(request: NextRequest) {
  const mode = getMode(process.env.SITE_MODE);
  const { pathname, search } = request.nextUrl;

  // The internal render target must not become a second public entry point.
  if (pathname === "/maintenance") {
    return new NextResponse(null, { status: 404, headers: RESPONSE_HEADERS });
  }

  if (pathname === "/robots.txt") {
    if (mode === "live") return NextResponse.next();
    return respond(request, 200, "text/plain", "User-agent: *\nAllow: /\n");
  }

  const isApi = pathname === "/api" || pathname.startsWith("/api/");
  if (isApi) {
    return respond(
      request,
      503,
      "application/json",
      JSON.stringify({
        error: "service_unavailable",
        message: "This website is temporarily offline.",
      }),
    );
  }

  if (mode === "live") return NextResponse.next();

  if (mode === "moved") {
    const destination = getMoveDestination(request);
    if (destination) {
      const basePath = destination.pathname.replace(/\/$/, "");
      destination.pathname = `${basePath}${pathname}`;
      destination.search = search;
      return NextResponse.redirect(destination, {
        status: 308,
        headers: RESPONSE_HEADERS,
      });
    }
  }

  return NextResponse.rewrite(new URL("/maintenance", request.url), {
    status: 503,
    headers: RESPONSE_HEADERS,
  });
}

export const config = {
  matcher: [
    "/((?!_next/static/|_next/image(?:/|$)|favicon\\.ico$|.*\\.(?:avif|css|gif|ico|jpe?g|js|json|map|png|svg|webmanifest|webp|woff2?)$).*)",
  ],
};
