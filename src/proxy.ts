import { NextResponse, type NextRequest } from "next/server";

/**
 * Site operating mode, read from SITE_MODE at request time.
 *   maintenance (default, also for unset or unknown values)
 *   live        the application behaves normally
 *   moved       redirects to SITE_MOVED_URL; falls back to maintenance if invalid
 */
const HEADERS = {
  "Cache-Control": "no-store, max-age=0",
  "X-Robots-Tag": "noindex, nofollow",
};

const PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>We're making some changes.</title>
<style>
:root{color-scheme:light dark;--bg:#F0EDE6;--fg:#111009;--muted:#55524a}
@media (prefers-color-scheme:dark){:root{--bg:#111009;--fg:#F0EDE6;--muted:#bab6ac}}
*{box-sizing:border-box;margin:0}
body{min-height:100vh;min-height:100svh;display:grid;align-content:center;padding:2rem clamp(1.5rem,8vw,8rem);background:var(--bg);color:var(--fg);font:1.125rem/1.65 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:36rem}
h1{font-size:clamp(2rem,7vw,3.5rem);line-height:1.1;letter-spacing:-.02em;margin-bottom:1.5rem;text-wrap:balance}
p{color:var(--muted);margin-bottom:1rem}
.contact{margin-top:2.5rem;font-size:.95rem}
a{color:inherit;text-underline-offset:.2em;overflow-wrap:anywhere}
a:focus-visible{outline:2px solid var(--fg);outline-offset:4px}
</style>
</head>
<body>
<main>
<h1>We're making some changes.</h1>
<p>This website is temporarily offline as we work behind the scenes.</p>
<p>Thank you for your patience. We'll be back soon.</p>
<p class="contact"><a href="mailto:ikechukwualaeto@gmail.com">ikechukwualaeto@gmail.com</a></p>
</main>
</body>
</html>
`;

function destination(request: NextRequest): URL | null {
  try {
    const url = new URL(process.env.SITE_MOVED_URL ?? "");
    const sameHost = url.host === request.headers.get("host");
    if (url.protocol !== "https:" || url.username || url.password || sameHost) return null;
    return url;
  } catch {
    return null;
  }
}

function respond(request: NextRequest, status: number, type: string, body: string) {
  return new NextResponse(request.method === "HEAD" ? null : body, {
    status,
    headers: { ...HEADERS, "Content-Type": `${type}; charset=utf-8` },
  });
}

export function proxy(request: NextRequest) {
  const mode = process.env.SITE_MODE;
  if (mode === "live") return NextResponse.next();

  const { pathname, search } = request.nextUrl;

  // Crawling stays allowed so crawlers can see the 503 and noindex signals.
  if (pathname === "/robots.txt") {
    return respond(request, 200, "text/plain", "User-agent: *\nAllow: /\n");
  }

  const isApi = pathname === "/api" || pathname.startsWith("/api/");
  const target = mode === "moved" && !isApi ? destination(request) : null;
  if (target) {
    target.pathname = target.pathname.replace(/\/$/, "") + pathname;
    target.search = search;
    return NextResponse.redirect(target, { status: 308, headers: HEADERS });
  }

  if (isApi) {
    const error = { error: "service_unavailable", message: "This website is temporarily offline." };
    return respond(request, 503, "application/json", JSON.stringify(error));
  }

  return respond(request, 503, "text/html", PAGE);
}

export const config = {
  matcher: ["/((?!_next/static/|favicon\\.ico$).*)"],
};
