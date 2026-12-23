import { readFileSync, accessSync, constants, statSync } from "node:fs";
import { join, isAbsolute } from "node:path";
import { parseEnv } from "node:util";
const dir = process.argv[2] || "/etc/lumiq";
const config = app => parseEnv(readFileSync(join(dir, app + ".env"), "utf8"));
const a = config("admin"), p = config("products");
function check(valid, field) {
  if (!valid) throw Error("請檢查設定 " + field);
}
const validOrigin = s => s && URL.canParse(s) && s.startsWith("https://") &&
  new URL(s).origin === s && !new URL(s).hostname.endsWith(".example.com");
for (const k of ["APP_ORIGIN","PRODUCT_ORIGIN","NEXT_PUBLIC_SUPABASE_URL"]) check(validOrigin(a[k]), k);
check(a.APP_ORIGIN !== a.PRODUCT_ORIGIN && a.APP_ORIGIN === p.PRODUCT_ADMIN_ORIGIN, "PRODUCT_ADMIN_ORIGIN");
check(a.PORT === "4250" && p.PORT === "4382" && p.PRODUCT_ADMIN_PORT === a.PORT, "PORT / PRODUCT_ADMIN_PORT");
check(p.CATALOG_ASSET_PREFIX === "/catalog-ui", "CATALOG_ASSET_PREFIX");
check(!Object.keys(p).some(k => /SECRET|PASSWORD|SUPABASE|SALT/.test(k)), "products.env");
check(a.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY && a.SUPABASE_SECRET_KEY && a.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY !== a.SUPABASE_SECRET_KEY, "Supabase keys");
check(a.REQUEST_LIMIT_SALT?.length >= 32, "REQUEST_LIMIT_SALT");
check(Number.isSafeInteger(+a.MEDIA_STORAGE_MAX_BYTES) && +a.MEDIA_STORAGE_MAX_BYTES > 0, "MEDIA_STORAGE_MAX_BYTES");
check(isAbsolute(a.CATALOG_STORE || "") && statSync(a.CATALOG_STORE).isDirectory(), "CATALOG_STORE");
accessSync(a.CATALOG_STORE, constants.R_OK | constants.W_OK | constants.X_OK);
check(isAbsolute(a.MEDIA_FFPROBE_PATH || ""), "MEDIA_FFPROBE_PATH");
accessSync(a.MEDIA_FFPROBE_PATH, constants.X_OK);
if (!a.SMTP_HOST || !a.STAFF_INVITE_FROM || !a.SMTP_USER || !a.SMTP_PASSWORD)
  console.warn("尚未完整設定團隊邀請郵件。");
if (!validOrigin(a.WEBSITE_ORIGIN)) console.warn("尚未設定原官網預覽網址。");
console.log("部署設定格式與本機路徑檢查通過，仍需驗收資料庫連線、帳號與網域。");
