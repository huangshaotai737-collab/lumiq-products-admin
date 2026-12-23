# LUMIQ R3｜前端變更與後台部署手冊

**交付範圍**　新版三語產品站、Friends 配件頁、原管理後台及產品編輯器。可在品牌方的兩個子網域部署。原官網首頁、品牌故事、會員前台和正式客戶資料均未打包。保留既有官網，將「產品」入口連至新產品站即可。

[下載固定版 ZIP](https://github.com/huangshaotai737-collab/lumiq-products-admin/releases/download/v1.0.0/LUMIQ-R3-source.zip) · [圖片尺寸清單](related/admin/public/product-sizes.csv) · [部署檔案](deploy/)

| 對象 | 範例網址 | 服務與資料 |
| --- | --- | --- |
| 訪客 | `https://products.example.com/zh-hant/products` | `related/products`，本機連接埠 4382 |
| Friends 配件 | `https://products.example.com/zh-hant/products/friends` | 同一前端，含 4 個配件詳情頁 |
| 編輯與管理員 | `https://admin.example.com/product-pages` | `related/admin`，本機連接埠 4250，登入入口為 `/login` |
| 既有官網 | `https://www.example.com` | 保留原服務，後台的「官網內容」仍指向此處 |

將表中的範例網域換成自有網域。此版採用 **一台長期運作的 Linux 主機、兩個 Next.js 程序、Caddy、Supabase 和持久磁碟**。產品草稿、版本與上傳媒體存於磁碟，請勿直接部署到只有暫存檔案系統的執行環境。若要將完整系統改上 Vercel，須先把版本、發布鎖和媒體遷移至持久儲存，另行處理大檔上傳。

## 1．本次前端改了什麼

產品站共 13 個頁面，包含兩個總覽、Tablet、Ola、Ola Go、Orb、Band、Toy、Print 七個產品詳情及四個配件詳情。支援 `zh-hant`、`en`、`ja`，根路徑開啟日文。原版型、CSS、產品預設圖片和文案保留。非產品導覽、購買與訂閱沿用展示狀態，交易流程未啟用。

以下路徑相對於 [related/products](related/products/)。完整後台整合和其後單次走查修正分列如下。

| 檔案 | 變更及維護重點 |
| --- | --- |
| `app/[locale]/products/[[...slug]]/page.tsx` | 以動態請求讀取發布內容，處理預覽參數。語言、產品與配件仍依既有路由表。 |
| `components/product-catalog/ProductRoute.tsx` | 伺服器讀取已發布版本。編輯和草稿檢視須由後台驗證員工身分。部署時可透過回環連接埠讀取資料。 |
| `components/product-catalog/Catalog.tsx` | 依欄位套用文案、問答、圖片、替代文字與影片。未替換的內容沿用預設值，未上傳影片時保留原佔位。 |
| `components/product-catalog/FriendsChart.tsx`、`friends-chart.json` | 將角色圖表與共用文案對應到可編輯欄位。 |
| `components/product-catalog/edits.ts` | 串接預覽選取與即時更新，核對訊息來源。最後一次走查只改了這個前端檔，修正切換影片和圖片後選取跳回的問題。 |
| `next.config.mjs` | 交付版加入 `CATALOG_ASSET_PREFIX`，區隔兩個 Next.js 程序的 JS 和 CSS，避免後台預覽載錯資源。 |

後台的 [產品工作區](related/admin/features/product-pages/) 與 [讀寫 API](related/admin/app/api/product-pages/route.ts) 管理文案、122 個圖片位置、7 個影片位置和版本歷史。產品總覽與 Friends 共用部分欄位。編輯可儲存和送審，管理員可發布、回滾。**一次發布或回滾涵蓋全部產品、配件及語言**，操作前請核對版本紀錄。

## 2．部署前準備

- 使用支援 systemd 的 Linux 主機，安裝 Node.js 24、npm、FFmpeg（含 ffprobe）、Caddy 2、unzip。確認服務帳號可以直接執行 `node` 和 `npm`。下列命令假設使用 Bash，具 sudo 權限，並在同一個終端機執行。
- 準備兩個 DNS 記錄及可持久保存的磁碟。若現有網域仍服務舊版，先在兩個測試子網域驗收。Caddy 對外接收 80、443，兩個 Node 程序僅綁定 127.0.0.1。參閱 [Caddy 自動 HTTPS 說明](https://caddyserver.com/docs/automatic-https)。
- 準備 Supabase 專案及可登入的員工帳號。團隊邀請另需寄件信箱和 SMTP。壓縮包沒有正式密碼、私鑰、郵件設定或用戶資料。

### 2.1　解壓與權限

將固定版 ZIP 傳到伺服器，進入 ZIP 所在目錄。下方使用每次獨立的版本目錄，方便回退。若已有同名服務帳號，沿用該帳號。

```bash
id lumiq >/dev/null 2>&1 || sudo useradd --system --user-group --create-home --home-dir /var/lib/lumiq --shell /usr/sbin/nologin lumiq
release="/srv/lumiq/releases/$(date +%Y%m%d%H%M%S)"
sudo install -d -o lumiq -g lumiq -m 0755 "$release"
sudo unzip -q LUMIQ-R3-source.zip -d "$release"
sudo chown -R lumiq:lumiq "$release"
sudo install -d -o lumiq -g lumiq -m 0700 /var/lib/lumiq/catalog
sudo install -d -o root -g lumiq -m 0750 /etc/lumiq
cd "$release"
ls deploy/build.sh related/admin/package.json related/products/package.json
```

固定版 ZIP 在根目錄直接包含 `deploy/`、`related/` 等。若改用 GitHub 自動生成的 Source code ZIP，請將 `release` 指向解壓後含上述檔案的內層目錄。

### 2.2　Supabase 與首位管理員

**沿用已有後台**　優先使用原專案及員工帳號。先備份，再比對 [31 份遷移](supabase/migrations/) 與遠端紀錄。R3 產品編輯器使用獨立磁碟目錄，既有 R2 結構齊全時不需重建資料庫，也不需重新指定管理員。若遷移紀錄有分歧，先在副本驗證，切勿清空或重置正式資料庫。

**全新專案**　先在可信任的管理電腦安裝 Supabase CLI，從解壓後的專案根目錄執行下列命令。檢查連結的專案和預計異動後，才執行最後一行。參考 [Supabase 遷移說明](https://supabase.com/docs/guides/deployment/database-migrations) 及 [db push 參數](https://supabase.com/docs/reference/cli/supabase-db-push)。

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase migration list
supabase db push --dry-run
supabase db push
```

在 Authentication 的允許重新導向清單中新增 `https://admin.example.com/auth/callback`。共用專案請保留原官網設定。確認 Storage 已有舊站使用的 `media-originals`、`media-releases` 儲存桶及對應權限。新專案需在 Auth 建立並確認首位管理員信箱，完成第 4 節建置後再授權。資料庫遷移不包含舊站用戶、訂單或媒體。

## 3．環境設定

下列命令只建立缺少的設定檔。兩份設定檔都留在版本目錄外。每行一個 `KEY=value`，不要加 `export`。網域值使用 HTTPS，不帶尾斜線或路徑。

```bash
for app in admin products; do
  sudo test -e "/etc/lumiq/$app.env" || sudo install -o root -g lumiq -m 0640 "related/$app/.env.example" "/etc/lumiq/$app.env"
done
sudoedit /etc/lumiq/admin.env /etc/lumiq/products.env
```

| 設定檔 | 欄位 | 填寫方式 |
| --- | --- | --- |
| [admin.env 範本](related/admin/.env.example) | `APP_ORIGIN`、`PRODUCT_ORIGIN`、`WEBSITE_ORIGIN` | 依序填管理後台、公開產品站、原官網網址。未接舊站可清空最後一項，原官網預覽會受限。 |
| admin.env | `NEXT_PUBLIC_SUPABASE_URL`、`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | 同一專案的 URL 及公開金鑰。若更改，重新建置後台。 |
| admin.env | `SUPABASE_SECRET_KEY`、`REQUEST_LIMIT_SALT` | 伺服器私密金鑰及至少 32 字元的固定隨機值。沿用原平台時保持原值，新環境可用 `openssl rand -hex 32` 生成後者。 |
| admin.env | `PORT`、`REQUEST_IP_HEADER` | 保留 `4250`、`x-real-ip`。範本假設 Caddy 直接接收訪客流量並覆寫此標頭。前有 CDN 時須另核對實際來源。 |
| admin.env | `CATALOG_STORE` | 絕對路徑 `/var/lib/lumiq/catalog`，可寫且永久保存，不能公開作為靜態目錄。 |
| admin.env | `MEDIA_FFPROBE_PATH`、`MEDIA_STORAGE_MAX_BYTES` | 依 `command -v ffprobe` 及 Supabase 實際全域儲存限制填寫，單位為 bytes。 |
| admin.env | `SMTP_HOST`、`SMTP_PORT`、`SMTP_USER`、`SMTP_PASSWORD`、`STAFF_INVITE_FROM` | 團隊邀請寄件設定。未提供時無法使用此寄件流程。 |
| [products.env 範本](related/products/.env.example) | `PRODUCT_ADMIN_ORIGIN` | 與後台 `APP_ORIGIN` 完全相同。此檔不可放 Supabase 私鑰或 SMTP 密碼。 |
| products.env | `PORT`、`PRODUCT_ADMIN_PORT`、`CATALOG_ASSET_PREFIX` | 依序保留 `4382`、`4250`、`/catalog-ui`。最後一項須在前端建置時生效。 |

## 4．建置與啟動

在解壓後的根目錄執行。腳本會檢查設定、安裝鎖定的依賴、比對資料契約、執行測試並建置兩個服務。若失敗先修正錯誤，勿切換 `current`。建置階段只從環境檔取出公開建置參數。

```bash
sudo -u lumiq -H bash deploy/build.sh
```

**僅全新專案、尚無管理員時**，將信箱改為已在該 Supabase 專案確認的帳號，執行一次。已有管理員時略過本段。

```bash
sudo -u lumiq -H node --env-file=/etc/lumiq/admin.env scripts/bootstrap-admin.mjs --email 'confirmed-admin@example.com'
```

確認 `/srv/lumiq/current` 是預定的新連結或已有的版本連結。記下前一版路徑。既有站點升級請在維護時段切換。

```bash
readlink -f /srv/lumiq/current || true
sudo ln -sfnT "$release" /srv/lumiq/current
sudo install -m 0644 deploy/lumiq@.service /etc/systemd/system/lumiq@.service
sudo systemctl daemon-reload
sudo systemctl enable lumiq@admin lumiq@products
sudo systemctl restart lumiq@admin
curl --retry 10 --retry-connrefused --retry-delay 1 -fsS 'http://127.0.0.1:4250/api/product-pages?view=published'
sudo systemctl restart lumiq@products
curl --retry 10 --retry-connrefused --retry-delay 1 -fsS -o /dev/null http://127.0.0.1:4382/zh-hant/products
```

首次啟動時發布資料為空物件屬正常，頁面顯示內建素材及文案。若需沿用先前 R3 編輯紀錄，停寫後透過私人管道還原完整 `CATALOG_STORE` 備份，並確認目錄與內容由服務帳號持有。

## 5．綁定網域與 HTTPS

[deploy/Caddyfile](deploy/Caddyfile) 使用兩個獨立站點。公開站移除送往產品服務的 Cookie。管理站將產品預覽路由轉發給產品服務，預覽與登入同源，原有員工驗證仍有效。公開站與管理站都需要 `/catalog-ui/*` 的路徑改寫。

以下命令將設定存入獨立檔案。先改為實際網域，並確認與兩份環境檔一致。保留伺服器原有的站點設定，若已有相同主機名，請合併對應區塊。

```bash
sudo install -d -m 0755 /etc/caddy/conf.d
sudo install -m 0644 deploy/Caddyfile /etc/caddy/conf.d/lumiq.caddy
sudoedit /etc/caddy/conf.d/lumiq.caddy
sudoedit /etc/caddy/Caddyfile
```

在主設定檔的站點區塊之外加入下列一行。若已用萬用字元匯入這份檔案，跳過此步。

```caddyfile
import /etc/caddy/conf.d/lumiq.caddy
```

```bash
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl enable --now caddy
sudo systemctl reload caddy
```

如另有負載平衡器或 CDN，請放行至少 50 MiB 的請求，保留 `Origin`、`Cookie`、`Range` 與查詢參數。後台、API、草稿與動態產品頁不作共用快取。管理站須允許同源 iframe，勿設為一律禁止嵌入。

## 6．切換正式入口前驗收

先在測試環境用臨時內容驗證，避免覆蓋正式站的既有草稿。使用 Google Chrome 登入管理員，另開無痕視窗模擬訪客。

| 操作 | 預期結果 |
| --- | --- |
| 開啟 `/ja/products`、`/en/products`、`/zh-hant/products`，進入 Friends | 產品、配件詳情均能開啟，圖庫、選款、數量和問答可操作。 |
| 登入後台，進入「產品頁管理」，點選右側圖片與文案 | 左側對應欄位選中。點「已存草稿」仍留在管理網域，點「發佈版」進入公開網域。 |
| 替換三種裝置的圖片、ALT、日語配件文案，儲存草稿 | 編輯者可見，無痕訪客仍看舊版。未登入者無法取得草稿資料。 |
| 上傳產品影片、提交審核、由管理員發布 | 公開站重整後顯示新版，影片可播放與拖動進度。編輯者沒有發布或回滾權限。 |
| 重啟兩個服務，再回滾上一版 | 重啟後資料仍在。回滾後公開站恢復指定版本，其他語言也須抽查。 |
| 檢查原後台的會員、權限、訂單、郵件與舊官網預覽 | 確認連到正確專案與舊官網。正式寄件及支付需由品牌方在自身環境另驗。 |

圖片每檔上限 12 MiB，支援 JPEG、PNG、WebP、AVIF。影片每檔上限 50 MiB，支援 MP4（H.264、AV1）與 WebM（VP8、VP9、AV1）。圖片三語共用，ALT 可依語言和裝置分開設定。若沒有平板或手機替換圖，依序使用電腦替換圖或預設圖。影片移除後回到佔位畫面。

如要重跑公開站 117 組只讀檢查，在裝有 Google Chrome 的圖形桌面電腦上執行。此測試只檢查公開產品路由，無需後台私鑰。

```bash
(cd related/admin && npm ci)
PRODUCT_ORIGIN=https://products.example.com node scripts/walk-products.cjs
```

## 7．更新、備份與排錯

- **定期備份**　分別備份 Supabase 資料庫、Storage 和整個 `/var/lib/lumiq/catalog`。最後一項包含 `head`、版本 JSON 與上傳檔案，應在停寫時一起備份。版本內含員工識別資料，請私下保存。只使用一個後台寫入實例，避免不同主機各自維護一份版本。
- **內容更新**　以後台發布即可。修改內建版型、欄位或素材位置時，檢查 `related/admin/features/product-pages/frames.json`，執行 `node scripts/product-fields.cjs`，核對已發布欄位是否仍相容，再重新建置。變更 `contracts/` 時另執行 `node scripts/sync-platform-contracts.mjs`。
- **程式更新與回退**　將新版解壓至另一版本目錄，沿用外部設定和資料，完成建置後切換連結並重啟。程式異常時將 `current` 指回舊版並重啟兩個服務。資料庫和磁碟內容不會隨程式自動回退。保留既有官網入口直到新站驗收完成。
- **日誌**　執行 `sudo journalctl -u lumiq@admin -u lumiq@products -u caddy -n 100 --no-pager`。對外提供日誌前請遮蔽個資及憑證。

| 現象 | 優先檢查 |
| --- | --- |
| 登入失敗或 API 回應 403 | 核對 Supabase 專案、員工是否啟用、角色與 APP_ORIGIN。反向代理不應改寫瀏覽器 Origin。 |
| 後台預覽空白、未載入樣式 | 核對管理網域三語預覽路徑、兩站 `/catalog-ui/*`、同源 iframe 及建置前綴。 |
| 前台顯示 404、502 或 503 | 先查 4250 的發布 API、兩服務狀態和 CATALOG_STORE 權限，再查 4382 與 Caddy。 |
| 儲存時出現 409 | 先保留未儲存文案，再重新載入最新版本，核對其他編輯者是否已更新。 |
| 影片上傳失敗 | 檢查檔案尺寸、編碼、ffprobe 執行權限、磁碟空間及各層代理的請求上限。 |

**驗證範圍**　交付前在本機以兩個 HTTPS 測試網域和 Chrome 驗證流程，未連接品牌方正式主機、DNS、信箱或支付帳戶。原 R2 全站端對端測試另依賴舊官網與專用測試資料庫，未包含舊官網程式。品牌方部署此版不需啟動該測試環境。
