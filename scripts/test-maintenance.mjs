// HTTP tests for src/proxy.ts. Run after `next build`: node scripts/test-maintenance.mjs
import { spawn } from "node:child_process";
import http from "node:http";
import { readdirSync } from "node:fs";

let port = 3200, pass = 0, fail = 0;
const check = (name, ok, got = "") => {
  if (ok) pass++;
  else { fail++; console.log("FAIL", name, got); }
};
const request = (path, { method = "GET", host } = {}) =>
  new Promise((resolve, reject) => {
    const req = http.request({ port, path, method, headers: host ? { host } : {} }, (res) => {
      let body = "";
      res.on("data", (c) => (body += c));
      res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, body }));
    });
    req.on("error", reject);
    req.setTimeout(15000, () => req.destroy(new Error("timeout")));
    req.end();
  });

async function withServer(env, fn) {
  port++;
  const base = { ...process.env, ...env };
  if (!("SITE_MODE" in env)) delete base.SITE_MODE;
  const server = spawn("node_modules/.bin/next", ["start", "-p", String(port)], { env: base, stdio: "ignore" });
  try {
    for (let i = 0; ; i++) {
      try { await request("/robots.txt"); break; }
      catch (e) { if (i > 50) throw e; await new Promise((r) => setTimeout(r, 200)); }
    }
    await fn();
  } finally {
    server.kill();
  }
}

const noCache = (r) => /no-store/.test(r.headers["cache-control"]) && /noindex/.test(r.headers["x-robots-tag"]);
const pages = ["/", "/about", "/projects/x", "/blog", "/admin", "/admin/login", "/nope/deep", "/sitemap.xml", "/_next/image?url=%2Ficon.png&w=64&q=75", "/brand/3d-about.png", "/robots.txt/x"];
const apis = ["/api", "/api/contact", "/api/admin/login", "/api/cron/keep-alive", "/api/unknown"];

async function expectMaintenance(label) {
  for (const path of pages) for (const method of ["GET", "HEAD", "POST"]) {
    const r = await request(path, { method });
    const body = method === "HEAD" ? r.body === "" : r.body.includes("making some changes");
    check(`${label} ${method} ${path}`, r.status === 503 && /text\/html/.test(r.headers["content-type"]) && noCache(r) && body, r.status);
  }
  for (const path of apis) for (const method of ["GET", "HEAD", "POST"]) {
    const r = await request(path, { method });
    const body = method === "HEAD" ? r.body === "" : r.body.startsWith('{"error":"service_unavailable"');
    check(`${label} ${method} ${path}`, r.status === 503 && /application\/json/.test(r.headers["content-type"]) && noCache(r) && body, r.status);
  }
  const robots = await request("/robots.txt");
  check(`${label} robots`, robots.status === 200 && noCache(robots), robots.status);
  const chunk = readdirSync(".next/static/chunks").find((f) => /\.(js|css)$/.test(f));
  const asset = await request(`/_next/static/chunks/${chunk}`);
  check(`${label} static asset`, asset.status === 200, asset.status);
  const cdn = await request("/sample.jpg", { host: "cdn.localhost" });
  check(`${label} cdn host`, cdn.status === 503, `${cdn.status} ${cdn.body.slice(0, 40)}`);
}

await withServer({}, () => expectMaintenance("unset"));
await withServer({ SITE_MODE: "maintenance" }, () => expectMaintenance("maintenance"));
await withServer({ SITE_MODE: "bogus" }, () => expectMaintenance("invalid"));
for (const url of ["", "not a url", "http://new.example", "javascript:alert(1)", "https://u:p@new.example"]) {
  await withServer({ SITE_MODE: "moved", SITE_MOVED_URL: url }, async () => {
    const r = await request("/about");
    check(`moved invalid "${url}"`, r.status === 503 && !r.headers.location, r.status);
  });
}
await withServer({ SITE_MODE: "moved", SITE_MOVED_URL: "https://new.example/base/" }, async () => {
  const r = await request("/about?a=1");
  check("moved redirect", r.status === 308 && r.headers.location === "https://new.example/base/about?a=1" && noCache(r), `${r.status} ${r.headers.location}`);
  const slashes = await request("//evil.example/x");
  check("moved no open redirect", !/^https?:\/\/evil/.test(slashes.headers.location ?? ""), slashes.headers.location);
  const api = await request("/api/contact");
  check("moved api", api.status === 503, api.status);
});
await withServer({ SITE_MODE: "live" }, async () => {
  for (const [path, status] of [["/about", 200], ["/admin/login", 200], ["/robots.txt", 200], ["/nope/deep", 404]]) {
    const r = await request(path);
    check(`live ${path}`, r.status === status && !r.body.includes("making some changes"), r.status);
  }
  const cdn = await request("/sample.jpg", { host: "cdn.localhost" });
  console.log("info: live cdn.localhost ->", cdn.status, cdn.body.slice(0, 40));
});

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
