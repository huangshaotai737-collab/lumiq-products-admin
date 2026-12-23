import { requireStaff } from "@/lib/auth/require-staff";
import { assertSameOrigin } from "@/lib/http/origin";
import { failure, success, readJson, HttpError } from "@/lib/http/result";
import {
  workspace,
  change,
  published,
  serve,
  root,
} from "@/features/product-pages/storage";
import { createHash, randomUUID } from "node:crypto";
import { writeFile, unlink, rename } from "node:fs/promises";
import { join } from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import sharp from "sharp";
export const dynamic = "force-dynamic";
const auth = () => requireStaff(["admin", "editor"]);
export async function GET(req: Request) {
  try {
    const q = new URL(req.url).searchParams;
    if (q.has("file")) return await serve(q.get("file")!, req, auth);
    if (q.get("view") === "published") return success(published());
    const staff = await auth();
    return success(workspace(staff.role === "admin"));
  } catch (e) {
    return failure(e);
  }
}
async function upload(req: Request) {
  const video = new URL(req.url).searchParams.get("upload") === "video";
  const max = (video ? 50 : 12) * 1024 * 1024;
  const length = Number(req.headers.get("content-length"));
  if (!Number.isSafeInteger(length) || length <= 0 || length > max)
    throw new HttpError("INVALID_INPUT", 400);
  const data = Buffer.from(await req.arrayBuffer());
  if (data.length !== length) throw new HttpError("INVALID_INPUT", 400);
  const tmp = join(root(), randomUUID() + ".upload");
  await writeFile(tmp, data, { mode: 0o600 });
  try {
    let ext = "",
      width = 0,
      height = 0;
    if (video) {
      const { stdout } = await promisify(execFile)(
        process.env.MEDIA_FFPROBE_PATH || "ffprobe",
        [
          "-v",
          "error",
          "-protocol_whitelist",
          "file",
          "-select_streams",
          "v:0",
          "-show_entries",
          "stream=codec_name,width,height:format=format_name,duration",
          "-of",
          "json",
          tmp,
        ],
        { timeout: 12000 },
      );
      const { streams, format } = JSON.parse(stdout),
        s = streams[0];
      if (!s || !(Number(format.duration) > 0)) throw Error();
      if (
        format.format_name.includes("mp4") &&
        ["h264", "av1"].includes(s.codec_name)
      )
        ext = "mp4";
      if (
        format.format_name.includes("webm") &&
        ["vp8", "vp9", "av1"].includes(s.codec_name)
      )
        ext = "webm";
      width = s.width;
      height = s.height;
    } else {
      const image = sharp(data, {
          limitInputPixels: 40000000,
          failOn: "error",
        }),
        meta = await image.metadata();
      ext =
        meta.format === "heif" && meta.compression === "av1"
          ? "avif"
          : meta.format || "";
      if (!["png", "jpeg", "webp", "avif"].includes(ext)) throw Error();
      await image.resize(4, 4).toBuffer();
      width = meta.width;
      height = meta.height;
    }
    if (!ext || !width || !height) throw Error();
    const name = createHash("sha256").update(data).digest("hex") + "." + ext;
    await rename(tmp, join(root(), name));
    return success({ name, width, height });
  } catch {
    throw new HttpError("INVALID_INPUT", 400);
  } finally {
    await unlink(tmp).catch(() => {});
  }
}
export async function POST(req: Request) {
  try {
    assertSameOrigin(req, process.env.APP_ORIGIN || "");
    const staff = await auth();
    if (new URL(req.url).searchParams.has("upload")) return await upload(req);
    if (Number(req.headers.get("content-length")) > 2_000_000)
      throw new HttpError("INVALID_INPUT", 400);
    return success(
      change(
        await readJson(req),
        staff.role === "admin",
        staff.email || staff.userId,
      ),
    );
  } catch (e) {
    return failure(e);
  }
}
