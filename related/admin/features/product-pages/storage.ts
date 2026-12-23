import "server-only";
import {
  mkdirSync,
  readFileSync,
  writeFileSync,
  renameSync,
  existsSync,
  statSync,
  createReadStream,
} from "node:fs";
import { isAbsolute, join } from "node:path";
import { Readable } from "node:stream";
import { randomUUID } from "node:crypto";
import { HttpError } from "@/lib/http/result";
import {
  devices,
  locales,
  type Values,
  type EventRow,
  type Schema,
} from "./model";
import manifest from "./manifest.json";
const schema: Schema = manifest;
type RecordData = EventRow & { values: Values; liveId: number; status: string };
const zero: RecordData = {
  id: 0,
  action: "initial",
  by: "系統",
  note: "原始產品頁",
  values: {},
  time: "",
  liveId: 0,
  status: "live",
};
const allowed = new Set<string>();
for (const page of Object.values(schema.pages))
  for (const fields of Object.values(page.fields))
    for (const f of fields) allowed.add(f.key);
for (const [id, spec] of Object.entries(schema.assets)) {
  for (const d of spec.video ? ["video"] : devices)
    allowed.add("file:" + id + ":" + d);
  if (!spec.video)
    for (const lang of locales) {
      const key = "alt:" + id + ":" + lang;
      allowed.add(key);
      for (const device of devices) allowed.add(key + ":" + device);
    }
}
const types: Values = {
  png: "image/png",
  webp: "image/webp",
  jpeg: "image/jpeg",
  avif: "image/avif",
  mp4: "video/mp4",
  webm: "video/webm",
};
export function root() {
  const dir = process.env.CATALOG_STORE;
  const app = process.env.APP_ORIGIN || "";
  const local = /^http:\/\/127\.0\.0\.1:\d+$/.test(app);
  // On HTTPS, private preview pages are served under the admin host.
  const secureOrigin = (origin: string) =>
    URL.canParse(origin) && origin.startsWith("https://") && new URL(origin).origin === origin;
  if (!dir || !isAbsolute(dir) ||
      (!local && !(secureOrigin(app) && secureOrigin(process.env.PRODUCT_ORIGIN || ""))))
    throw new HttpError("UNAVAILABLE", 503);
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  return dir;
}
function bad(): never {
  throw new HttpError("INVALID_INPUT", 400);
}
function filePath(name: string) {
  if (!/^[a-f0-9]{64}\.(png|webp|jpeg|avif|mp4|webm)$/.test(name)) bad();
  return join(root(), name);
}
function read(id: number): RecordData {
  if (!id) return zero;
  if (!Number.isSafeInteger(id) || id < 1) bad();
  return JSON.parse(readFileSync(join(root(), id + ".json"), "utf8"));
}
function current() {
  const file = join(root(), "head");
  return read(existsSync(file) ? Number(readFileSync(file, "utf8")) : 0);
}
export function published() {
  return read(current().liveId).values;
}
export function workspace(admin: boolean) {
  const head = current(),
    events: EventRow[] = [];
  for (let id = head.id; id >= Math.max(1, head.id - 49); id--) {
    const { time, by, action, note } = read(id);
    events.push({ id, time, by, action, note });
  }
  return {
    revision: head.id,
    admin,
    origin: process.env.APP_ORIGIN?.startsWith("https://")
      ? process.env.APP_ORIGIN : process.env.PRODUCT_ORIGIN,
    publicOrigin: process.env.PRODUCT_ORIGIN,
    status: head.status,
    draft: head.values,
    live: read(head.liveId).values,
    events,
  };
}
function validate(data: unknown): Values {
  if (!data || typeof data !== "object" || Array.isArray(data)) bad();
  const clean: Values = {};
  for (const [key, val] of Object.entries(data)) {
    if (
      !allowed.has(key) ||
      typeof val !== "string" ||
      val.length > (key.startsWith("alt:") ? 500 : 6000)
    )
      bad();
    if (key.startsWith("file:")) {
      if (
        !existsSync(filePath(val)) ||
        key.endsWith(":video") !== /\.(mp4|webm)$/.test(val)
      )
        bad();
    } else if (!val.trim() && !key.startsWith("alt:")) bad();
    clean[key] = val;
  }
  return clean;
}
function atomic(file: string, value: string) {
  const tmp = join(root(), randomUUID() + ".tmp");
  writeFileSync(tmp, value, { mode: 0o600 });
  renameSync(tmp, join(root(), file));
}
export function change(
  input: {
    revision: number;
    action: string;
    note?: string;
    draft?: unknown;
    target?: number;
  },
  admin: boolean,
  user: string,
) {
  const { action, target } = input;
  if (!["save", "submit", "publish", "rollback", "restore"].includes(action))
    bad();
  if (!admin && ["publish", "rollback"].includes(action))
    throw new HttpError("FORBIDDEN", 403);
  // A single writer across local Next workers. The head is advanced only after the complete snapshot is on disk.
  const lock = join(root(), "write.lock");
  try {
    mkdirSync(lock);
  } catch {
    throw new HttpError("CONFLICT", 409);
  }
  try {
    const prev = current();
    if (input.revision !== prev.id) throw new HttpError("CONFLICT", 409);
    const id = prev.id + 1;
    let values = prev.values,
      status = "draft",
      liveId = prev.liveId;
    if (action === "save" || action === "submit") {
      values = validate(input.draft);
      if (action === "submit") status = "review";
    } else if (action === "publish") {
      if (prev.status !== "review") bad();
      status = "live";
      liveId = id;
    } else {
      if (typeof target !== "number" || target < 0 || target > prev.id) bad();
      const selected = read(target);
      if (action === "rollback") {
        if (selected.liveId !== target) bad();
        status = "live";
        liveId = id;
      }
      values = selected.values;
    }
    const note =
      action === "rollback" || action === "restore"
        ? "取自版本 " + target
        : String(input.note || "")
            .trim()
            .slice(0, 100);
    atomic(
      id + ".json",
      JSON.stringify({
        id,
        time: new Date().toISOString(),
        by: user,
        action,
        note,
        values,
        status,
        liveId,
      }),
    );
    atomic("head", String(id));
    return workspace(admin);
  } finally {
    rmdirSync(lock);
  }
}
import { rmdirSync } from "node:fs";
export async function serve(
  name: string,
  req: Request,
  check: () => Promise<unknown>,
) {
  const file = filePath(name);
  if (
    !Object.entries(published()).some(
      ([k, v]) => k.startsWith("file:") && v === name,
    )
  )
    await check();
  if (!existsSync(file)) return new Response(null, { status: 404 });
  const size = statSync(file).size,
    range = req.headers.get("range");
  let start = 0,
    end = size - 1;
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (!match || (!match[1] && !match[2]))
      return new Response(null, { status: 416 });
    if (!match[1]) start = Math.max(0, size - Number(match[2]));
    else {
      start = Number(match[1]);
      if (match[2]) end = Math.min(end, Number(match[2]));
    }
    if (start > end)
      return new Response(null, {
        status: 416,
        headers: { "Content-Range": "bytes */" + size },
      });
  }
  return new Response(
    Readable.toWeb(createReadStream(file, { start, end })) as ReadableStream,
    {
      status: range ? 206 : 200,
      headers: {
        "Content-Type": types[name.split(".")[1]],
        "Cache-Control": "private, no-store",
        "Accept-Ranges": "bytes",
        "Content-Length": String(end - start + 1),
        ...(range
          ? { "Content-Range": "bytes " + start + "-" + end + "/" + size }
          : {}),
      },
    },
  );
}
