// Next starts additional workers. Pass only public build inputs through env.
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseEnv } from "node:util";
import { execFileSync } from "node:child_process";

const dir = process.argv[2] || "/etc/lumiq";
for (const [app, keys] of Object.entries({
  admin: ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"],
  products: ["CATALOG_ASSET_PREFIX"],
})) {
  const settings = parseEnv(readFileSync(join(dir, app + ".env"), "utf8"));
  const env = { ...process.env, NODE_ENV: "production" };
  for (const key of keys) env[key] = settings[key];
  execFileSync(process.execPath, ["node_modules/next/dist/bin/next", "build", "--webpack"], {
    cwd: resolve("related", app), env, stdio: "inherit",
  });
}
