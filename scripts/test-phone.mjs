// Bundles the TypeScript phone tests, then runs them with the Node test runner.
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build } from "esbuild";

const outfile = join(tmpdir(), "iyke-phone.test.mjs");
await build({ entryPoints: ["scripts/test-phone.test.ts"], bundle: true, platform: "node", format: "esm", outfile, logLevel: "warning" });
process.exit(spawnSync(process.execPath, ["--test", outfile], { stdio: "inherit" }).status ?? 1);
