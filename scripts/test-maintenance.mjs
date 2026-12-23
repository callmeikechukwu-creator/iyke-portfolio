// Run after `npm run build`: npm run test:maintenance
import { spawn } from "node:child_process";
import { readdirSync } from "node:fs";
import http from "node:http";

let port = Number(process.env.MAINTENANCE_TEST_PORT ?? 3217);
let passed = 0;
let failed = 0;

function check(name, condition, detail = "") {
  if (condition) {
    passed += 1;
    return;
  }
  failed += 1;
  console.error(`FAIL ${name}${detail ? `: ${detail}` : ""}`);
}

function request(path, method = "GET") {
  return new Promise((resolve, reject) => {
    const req = http.request({ port, path, method }, (res) => {
      const chunks = [];
      res.on("data", (chunk) => chunks.push(chunk));
      res.on("end", () => resolve({
        status: res.statusCode,
        headers: res.headers,
        body: Buffer.concat(chunks).toString("utf8"),
      }));
    });
    req.setTimeout(12000, () => req.destroy(new Error("request timeout")));
    req.on("error", reject);
    req.end();
  });
}

async function waitForServer(child) {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (child.exitCode !== null) throw new Error(`next start exited: ${child.exitCode}`);
    try {
      await request("/robots.txt");
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }
  throw new Error("next start did not become ready");
}

async function withServer(env, run) {
  port += 1;
  const childEnv = { ...process.env, ...env };
  if (!Object.hasOwn(env, "SITE_MODE")) delete childEnv.SITE_MODE;
  const child = spawn("node_modules/.bin/next", ["start", "-p", String(port)], {
    env: childEnv,
    stdio: "ignore",
  });
  try {
    await waitForServer(child);
    await run();
  } finally {
    child.kill("SIGTERM");
  }
}

const hasNoStoreSignals = (response) =>
  /no-store/.test(response.headers["cache-control"] ?? "") &&
  /noindex/.test(response.headers["x-robots-tag"] ?? "");

async function maintenanceChecks() {
  for (const path of ["/", "/about", "/projects", "/blog", "/admin/login", "/not-a-route"]) {
    const response = await request(path);
    check(`503 page ${path}`, response.status === 503, String(response.status));
    check(`HTML response ${path}`, /text\/html/.test(response.headers["content-type"] ?? ""));
    check(`no-store/noindex ${path}`, hasNoStoreSignals(response));
    check(`maintenance copy ${path}`, response.body.includes("A new chapter"));
  }

  const head = await request("/", "HEAD");
  check("HEAD preserves 503", head.status === 503);
  check("HEAD has no body", head.body.length === 0);

  const direct = await request("/maintenance");
  check("internal maintenance route is not a public endpoint", direct.status === 404);

  for (const path of ["/api", "/api/contact", "/api/admin/login", "/api/cron/keep-alive"]) {
    const response = await request(path, "POST");
    check(`API remains unavailable ${path}`, response.status === 503);
    check(`API returns JSON ${path}`, /application\/json/.test(response.headers["content-type"] ?? ""));
    check(`API no-store ${path}`, hasNoStoreSignals(response));
  }

  const robots = await request("/robots.txt");
  check("robots endpoint is reachable", robots.status === 200);
  check("robots allows crawler to see temporary 503", robots.body.includes("Allow: /"));

  const favicon = await request("/favicon.ico");
  check("favicon bypasses maintenance proxy", favicon.status === 200);

  const publicAsset = await request("/brand/3d-about.png");
  check("public image bypasses maintenance proxy", publicAsset.status === 200);

  const chunk = readdirSync(".next/static/chunks").find((file) => file.endsWith(".js"));
  if (chunk) {
    const asset = await request(`/_next/static/chunks/${chunk}`);
    check("Next static chunk bypasses proxy", asset.status === 200);
  } else {
    check("Next static chunk exists", false);
  }

  const image = await request("/_next/image?url=%2Fbrand%2F3d-about.png&w=64&q=75");
  check("Next image optimizer bypasses proxy", image.status !== 503, String(image.status));
}

await withServer({}, maintenanceChecks);
await withServer({ SITE_MODE: "maintenance" }, maintenanceChecks);
await withServer({ SITE_MODE: "unknown" }, maintenanceChecks);

await withServer({ SITE_MODE: "live" }, async () => {
  const home = await request("/");
  check("live mode serves application", home.status === 200 && !home.body.includes("A new chapter"));
  const internal = await request("/maintenance");
  check("internal maintenance route is hidden in live mode", internal.status === 404);
  const robots = await request("/robots.txt");
  check("live robots endpoint remains reachable", robots.status === 200);
});

for (const invalid of ["", "not a URL", "http://new.example", "javascript:alert(1)", "https://user:pass@new.example"]) {
  await withServer({ SITE_MODE: "moved", SITE_MOVED_URL: invalid }, async () => {
    const response = await request("/about");
    check(`invalid move destination falls back to 503 (${invalid || "empty"})`, response.status === 503);
  });
}

await withServer({ SITE_MODE: "moved", SITE_MOVED_URL: "https://new.example/archive/" }, async () => {
  const response = await request("/about?source=test");
  check("moved mode redirects", response.status === 308);
  check("moved mode preserves base path and query", response.headers.location === "https://new.example/archive/about?source=test", response.headers.location);
  const api = await request("/api/contact", "POST");
  check("moved mode does not redirect APIs", api.status === 503);
});

console.log(`Maintenance tests: ${passed} passed, ${failed} failed`);
process.exitCode = failed === 0 ? 0 : 1;
