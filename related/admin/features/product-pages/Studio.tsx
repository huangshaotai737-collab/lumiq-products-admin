"use client";
import { useCallback, useState, useEffect, useRef } from "react";
import {
  devices,
  deviceNames,
  languages,
  locales,
  type Workspace,
  type Schema,
  type Values,
  type Device,
  type Locale,
} from "./model";
import manifest from "./manifest.json";
import "./studio.css";

const { pages, assets }: Schema = manifest;
const endpoint = "/api/product-pages";
const sizes = { desktop: 1440, tablet: 820, mobile: 390 };
const actions: Values = {
  save: "已儲存草稿",
  submit: "已提交審核",
  publish: "已發佈至產品站",
  restore: "已還原為草稿",
  rollback: "已回滾產品站版本",
  initial: "原始版本",
};
const groups = [
  ["總覽", 0, 2],
  ["產品詳情", 2, 9],
  ["配件詳情", 9, 13],
] as const;
const empty = { id: 0, note: "", time: "", by: "", action: "initial" };
async function post(url: string, body: File | string) {
  const res = await fetch(url, {
    method: "POST",
    body,
    headers:
      typeof body === "string" ? { "Content-Type": "application/json" } : {},
  });
  if (res.status === 409)
    throw Error("版本已變動，請先備份未儲存的內容，重新整理後再試。");
  if ([401, 403].includes(res.status)) throw Error("請確認登入狀態與權限。");
  if (!res.ok)
    throw Error(
      typeof body === "string"
        ? "無法儲存，請檢查文案是否空白。"
        : "上傳失敗，請檢查檔案大小、格式或編碼。",
    );
  return (await res.json()).data;
}
export default function Studio({ initial }: { initial: Workspace }) {
  const [ws, setWs] = useState(initial),
    [data, setData] = useState(initial.draft);
  const [page, setPage] = useState("overview"),
    [lang, setLang] = useState<Locale>("zh");
  const [device, setDevice] = useState<Device>("desktop"),
    [tab, setTab] = useState("圖片");
  const [slot, setSlot] = useState(pages.overview.slots[0]),
    [search, setSearch] = useState("");
  const [msg, notify] = useState(""),
    [busy, setBusy] = useState(false),
    [history, showHistory] = useState(false);
  const [note, setNote] = useState(""),
    [ready, connect] = useState(false);
  const [rect, resize] = useState([700, 650]);
  const frame = useRef<HTMLIFrameElement>(null),
    host = useRef<HTMLDivElement>(null),
    panel = useRef<HTMLDivElement>(null);
  const current = pages[page];
  const url =
    ws.origin +
    "/" +
    (lang === "zh" ? "zh-hant" : lang) +
    "/products" +
    (current.slug ? "/" + current.slug : "");
  const dirty = JSON.stringify(data) !== JSON.stringify(ws.draft);
  const changed = Array.from(
    new Set([...Object.keys(data), ...Object.keys(ws.live)]),
  ).filter((k) => data[k] !== ws.live[k]).length;
  const width = sizes[device],
    scale = Math.min(1, rect[0] / width);
  const fields = current.fields[lang],
    imgs = current.slots.filter((k) => !assets[k].video),
    videos = current.slots.filter((k) => assets[k].video);
  const spec = assets[slot],
    alt = "alt:" + slot + ":" + lang;
  const keys = tab === "影片" ? videos : imgs;
  const query = search.trim().toLowerCase();
  const shown = fields.filter((f) =>
    [f.value, f.label, f.section, data[f.key]]
      .join(" ")
      .toLowerCase()
      .includes(query),
  );
  const focus = useCallback(
    (key: string) => {
      frame.current?.contentWindow?.postMessage(
        { type: "lq:focus", key },
        ws.origin,
      );
    },
    [ws.origin],
  );
  const select = useCallback(
    (id: string, move = false) => {
      setSlot(id);
      setTab(assets[id].video ? "影片" : "圖片");
      panel.current?.scrollTo(0, 0);
      if (move) focus(id);
    },
    [focus],
  );
  useEffect(() => {
    const observer = new ResizeObserver(([e]) =>
      resize([e.contentRect.width, e.contentRect.height]),
    );
    observer.observe(host.current!);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    function send() {
      frame.current?.contentWindow?.postMessage(
        { type: "lq:draft", data },
        ws.origin,
      );
    }
    function onMessage(e: MessageEvent) {
      if (e.origin !== ws.origin || e.source !== frame.current?.contentWindow)
        return;
      if (e.data?.type === "lq:ready") {
        connect(true);
        send();
      }
      if (e.data?.type !== "lq:select") return;
      const key = e.data.key;
      if (Object.hasOwn(assets, key)) {
        select(key);
        return;
      }
      if (fields.some((f) => f.key === key)) {
        setSearch("");
        setTab("文案");
        requestAnimationFrame(() => {
          const el = document.getElementById(key);
          el?.focus({ preventScroll: true });
          el?.scrollIntoView({ block: "nearest" });
        });
      }
    }
    window.addEventListener("message", onMessage);
    // An SSR iframe can finish loading before the editor hydrates.
    if (!ready)
      frame.current?.contentWindow?.postMessage(
        { type: "lq:hello" },
        ws.origin,
      );
    send();
    return () => window.removeEventListener("message", onMessage);
  }, [data, fields, ws.origin, select, ready]);
  useEffect(() => {
    if (!dirty && !busy) return;
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    function click(e: MouseEvent) {
      if (
        (e.target as Element).closest(
          "a:not([target]):not([download]),[data-staff-signout]",
        ) &&
        (busy || !confirm("離開會遺失未儲存的內容，確定離開？"))
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", click, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", click, true);
    };
  }, [dirty, busy]);
  function edit(key: string, value?: string) {
    notify("");
    setData((prev) => {
      const next = { ...prev };
      if (value === undefined) delete next[key];
      else next[key] = value;
      return next;
    });
  }
  async function run(action: string, target?: number) {
    if (busy) return;
    if (
      action === "publish" &&
      !confirm("發佈全部頁面與語言的已審核變更至產品站？")
    )
      return;
    if (
      (action === "rollback" || action === "restore") &&
      !confirm(
        "將所有產品與配件頁" +
          (action === "rollback" ? "回滾並發佈至產品站" : "還原為草稿") +
          "，確認使用版本 " +
          target +
          "？",
      )
    )
      return;
    setBusy(true);
    notify("");
    try {
      const next: Workspace = await post(
        endpoint,
        JSON.stringify({
          action,
          note,
          target,
          revision: ws.revision,
          draft: data,
        }),
      );
      setWs(next);
      setData(next.draft);
      notify(actions[action] + " · v" + next.revision);
      showHistory(false);
      setNote("");
    } catch (e) {
      notify((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function upload(file: File, key: string) {
    if (busy) return;
    if (file.size > (spec.video ? 50 : 12) * 1024 * 1024) {
      notify("超過檔案大小限制。");
      return;
    }
    setBusy(true);
    notify("正在上傳…");
    try {
      const info = await post(
        endpoint + "?upload=" + (spec.video ? "video" : "image"),
        file,
      );
      edit(key, info.name);
      notify(
        "已上傳 " + info.width + " × " + info.height + " px，請儲存草稿。",
      );
    } catch (e) {
      notify((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  function tile(d: Device | "video") {
    const key = "file:" + slot + ":" + d,
      file = data[key];
    const fallback = data["file:" + slot + ":desktop"];
    const src =
      file || fallback
        ? endpoint + "?file=" + (file || fallback)
        : ws.origin + spec.default;
    const size = spec.sizes[d === "video" ? "desktop" : d];
    const label = d === "video" ? "影片" : deviceNames[d];
    return (
      <div className="lqTile" key={key}>
        <strong>{label}</strong>
        <small>{size.join(" × ")} px</small>
        {d === "video" ? (
          file ? (
            <video controls src={src} />
          ) : (
            <div className="lqEmpty">保留原版影片佔位</div>
          )
        ) : (
          <div
            className="lqShot"
            style={{ backgroundImage: 'url("' + src + '")' }}
          />
        )}
        <small>{file ? "已替換" : fallback ? "沿用電腦" : "原始版本"}</small>
        <label className="lqUpload">
          {file ? "更換" : "上傳"}
          {label}
          {d !== "video" && "圖"}
          <input
            aria-label={"上傳" + label}
            type="file"
            accept={
              d === "video"
                ? "video/mp4,video/webm"
                : "image/jpeg,image/png,image/webp,image/avif"
            }
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) void upload(f, key);
            }}
          />
        </label>
        {file && (
          <button className="lqPlain" onClick={() => edit(key)}>
            移除替換
          </button>
        )}
      </div>
    );
  }
  return (
    <div className="lqStudio">
      <div className="lqLine">
        <h1>產品頁管理</h1>
        <span className="lqState">
          {dirty
            ? "未儲存"
            : ws.status === "review"
              ? "待審核"
              : ws.status === "live"
                ? "已發佈"
                : "草稿"}{" "}
          · v{ws.revision}
        </span>
        <div className="lqFlex" />
        <button onClick={() => showHistory(!history)}>版本紀錄</button>
        <button disabled={busy || !dirty} onClick={() => run("save")}>
          儲存草稿
        </button>
        <button
          className="lqTeal"
          disabled={busy || (!dirty && ws.status !== "draft")}
          onClick={() => run("submit")}
        >
          提交審核
        </button>
        {ws.admin && (
          <button
            className="lqDark"
            disabled={busy || dirty || ws.status !== "review"}
            onClick={() => run("publish")}
          >
            發佈
          </button>
        )}
      </div>
      <div className="lqLine lqInfo">
        <span>產品工作區 · 全部頁面共 {changed} 項變更</span>
        <input
          placeholder="版本備註（選填）"
          maxLength={100}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
        <b role="status">{msg}</b>
        <div className="lqFlex" />
        <a download="LUMIQ-圖片尺寸.csv" href="/product-sizes.csv">
          下載全部圖片尺寸 ↓
        </a>
      </div>
      {history && (
        <div className="lqHistory">
          <div className="lqLine">
            <strong>版本紀錄 · 全部產品及配件</strong>
            <div className="lqFlex" />
            <button onClick={() => showHistory(false)}>關閉</button>
          </div>
          {[...ws.events, empty].map((r) => (
            <div className="lqLine" key={r.id}>
              <strong>
                v{r.id}　{actions[r.action]}
              </strong>
              <small>
                {r.time && new Date(r.time).toLocaleString("zh-TW")}　{r.by}
              </small>
              {r.note}
              <div className="lqFlex" />
              <button
                disabled={dirty || busy}
                onClick={() => run("restore", r.id)}
              >
                還原為草稿
              </button>
              {ws.admin &&
                ["publish", "rollback", "initial"].includes(r.action) && (
                  <button
                    disabled={dirty || busy}
                    onClick={() => run("rollback", r.id)}
                  >
                    回滾發佈
                  </button>
                )}
            </div>
          ))}
        </div>
      )}
      <div className="lqWork">
        <section>
          <div className="lqLine lqBar">
            <select
              aria-label="頁面"
              className="lqFlex"
              value={page}
              onChange={(e) => {
                const id = e.target.value;
                if (id === page) return;
                connect(false);
                setPage(id);
                select(pages[id].slots[0]);
                setSearch("");
              }}
            >
              {groups.map(([name, a, b]) => (
                <optgroup label={name} key={name}>
                  {Object.entries(pages)
                    .slice(a, b)
                    .map(([id, p]) => (
                      <option key={id} value={id}>
                        {p.title}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
            <select
              aria-label="語言"
              value={lang}
              onChange={(e) => {
                if (e.target.value === lang) return;
                connect(false);
                setLang(e.target.value as Locale);
                setSearch("");
              }}
            >
              {locales.map((l) => (
                <option key={l} value={l}>
                  {languages[l]}
                </option>
              ))}
            </select>
          </div>
          <div className="lqTabs">
            {[
              ["圖片", imgs.length],
              ["文案", fields.length],
              ["影片", videos.length],
            ].map(
              ([n, count]) =>
                !!count && (
                  <button
                    key={n}
                    aria-pressed={tab === n}
                    onClick={() => {
                      if (n === "文案") {
                        setTab(n);
                        panel.current?.scrollTo(0, 0);
                      } else select(n === "圖片" ? imgs[0] : videos[0], true);
                    }}
                  >
                    {n} <small>{count}</small>
                  </button>
                ),
            )}
          </div>
          <div ref={panel} className="lqScroll">
            <fieldset disabled={busy}>
              {tab === "文案" && ["friends", "overview"].includes(page) && (
                <p>兩個總覽共用首屏標題、篩選列、產品比較及訂閱文案。</p>
              )}
              {tab === "文案" ? (
                <>
                  <input
                    type="search"
                    aria-label="搜尋文案"
                    value={search}
                    placeholder="搜尋標題、按鈕、規格或問答"
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  {!shown.length && <p>找不到符合的文案。</p>}
                  {shown.map((f, i) => (
                    <div key={f.key}>
                      {shown[i - 1]?.section !== f.section && (
                        <h3>{f.section}</h3>
                      )}
                      <div className="lqLine">
                        <label htmlFor={f.key}>{f.label}</label>
                        <div className="lqFlex" />
                        {data[f.key] !== undefined && (
                          <button
                            className="lqPlain"
                            onClick={() => edit(f.key)}
                          >
                            還原
                          </button>
                        )}
                      </div>
                      <textarea
                        id={f.key}
                        maxLength={6000}
                        rows={Math.min(
                          6,
                          Math.ceil((data[f.key] ?? f.value).length / 28) + 1,
                        )}
                        value={data[f.key] ?? f.value}
                        onFocus={() => focus(f.key)}
                        onChange={(e) =>
                          edit(
                            f.key,
                            e.target.value === f.value
                              ? undefined
                              : e.target.value,
                          )
                        }
                      />
                    </div>
                  ))}
                </>
              ) : (
                <>
                  <label htmlFor="slot">素材位置</label>
                  <select
                    id="slot"
                    value={slot}
                    onChange={(e) => select(e.target.value, true)}
                  >
                    {!keys.includes(slot) && (
                      <option value={slot}>共用 · {slot}</option>
                    )}
                    {keys.map((id, i) => (
                      <option value={id} key={id}>
                        {i + 1}. {assets[id].label}　·　{id}
                      </option>
                    ))}
                  </select>
                  {!keys.includes(slot) && (
                    <p>此處共用其他產品的原圖，替換會同步套用到來源產品。</p>
                  )}
                  <div className="lqLine">
                    <strong>建議尺寸</strong>
                    <div className="lqFlex" />
                    <small>
                      {spec.video
                        ? "MP4 / WebM · 50 MB"
                        : "JPG / PNG / WebP / AVIF · 12 MB"}
                    </small>
                  </div>
                  {spec.video ? (
                    tile("video")
                  ) : (
                    <>
                      <div className="lqTiles">{devices.map(tile)}</div>
                      <p>
                        三個裝置可分別上傳，三種語言共用圖片。
                        {spec.contain
                          ? "圖片會完整顯示。"
                          : "圖片會依版面裁切，請將主體置中。"}
                      </p>
                      <label htmlFor="alt">
                        圖片替代文字 ALT · {languages[lang]}
                      </label>
                      <textarea
                        id="alt"
                        value={data[alt] ?? ""}
                        rows={3}
                        maxLength={500}
                        placeholder="描述圖片內容，切換語言可分別編輯"
                        onChange={(e) => edit(alt, e.target.value)}
                      />
                      {data[alt] !== undefined && (
                        <button className="lqPlain" onClick={() => edit(alt)}>
                          恢復預設 ALT
                        </button>
                      )}
                      <details className="lqAlt" key={alt}>
                        <summary>分別填寫各裝置的 ALT</summary>
                        {devices.map((d) => {
                          const key = alt + ":" + d;
                          return (
                            <label key={key}>
                              {deviceNames[d]} · {languages[lang]}
                              <textarea
                                maxLength={500}
                                value={data[key] ?? ""}
                                placeholder={data[alt] || "沿用共用 ALT"}
                                onChange={(e) =>
                                  edit(key, e.target.value || undefined)
                                }
                              />
                            </label>
                          );
                        })}
                      </details>
                    </>
                  )}
                </>
              )}
            </fieldset>
          </div>
        </section>
        <section>
          <div className="lqLine lqBar">
            <strong>即時預覽</strong>
            <div className="lqFlex" />
            {devices.map((d) => (
              <button
                key={d}
                aria-pressed={device === d}
                onClick={() => setDevice(d)}
              >
                {deviceNames[d]}
              </button>
            ))}
          </div>
          <div className="lqCanvas" ref={host}>
            <iframe
              key={url}
              title="產品預覽"
              ref={frame}
              src={url + "?studio=edit"}
              style={{
                width,
                height: Math.ceil(rect[1] / scale),
                transform: "translateX(-50%) scale(" + scale + ")",
              }}
            />
          </div>
          <div className="lqLine lqBottom">
            <small>
              {ready ? "點選預覽中的圖片或文字即可編輯" : "正在連線…"}
            </small>
            <div className="lqFlex" />
            <a href={url + "?studio=draft"} target="_blank" rel="noreferrer">
              已存草稿 ↗
            </a>
            <a href={(ws.publicOrigin || ws.origin) + new URL(url).pathname} target="_blank" rel="noreferrer">
              發佈版 ↗
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
