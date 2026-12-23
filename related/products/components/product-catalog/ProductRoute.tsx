import "server-only";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { Suspense } from "react";
import Catalog from "./Catalog";

// Read only named media files, never user-provided paths. Replacing a file changes its URL.
async function assets() {
  const dir = join(process.cwd(), "public", "product-assets");
  const files = (await readdir(dir, { withFileTypes: true })).filter(
    (item) =>
      item.isFile() &&
      /^[A-Z]{3}-[A-Za-z0-9-]+\.(webp|jpe?g|png|avif|mp4|webm)$/i.test(
        item.name,
      ) &&
      /-V01\./.test(item.name) === /\.(mp4|webm)$/i.test(item.name),
  );
  const entries = await Promise.all(
    files.map(async ({ name }) => {
      const { mtimeMs } = await stat(join(dir, name));
      return { key: name.split(".")[0], name, mtimeMs };
    }),
  );
  return Object.fromEntries(
    entries
      .sort((a, b) => a.mtimeMs - b.mtimeMs)
      .map(({ key, name, mtimeMs }) => [
        key,
        "/product-assets/" + name + "?v=" + Math.round(mtimeMs),
      ]),
  );
}

export default async function ProductRoute({
  page,
  locale,
  studio,
}: {
  studio?: string;
  page: string;
  locale: string;
}) {
  const lang = locale === "zh-hant" ? "zh" : locale === "ja" ? "ja" : "en";
  const source = page === "friends" ? "overview" : page;
  const adminOrigin = process.env.PRODUCT_ADMIN_ORIGIN || "";
  const editing = studio === "edit";
  const privateView = editing || studio === "draft";
  let initial: Record<string, string> = {};
  if (privateView && !adminOrigin) notFound();
  if (adminOrigin) {
    // The public origin is for browser messaging. SSR can use the loopback listener.
    const port = process.env.PRODUCT_ADMIN_PORT;
    if (port && (!/^\d{1,5}$/.test(port) || +port < 1 || +port > 65535))
      throw new Error("Invalid PRODUCT_ADMIN_PORT");
    const apiOrigin = port ? "http://127.0.0.1:" + port : adminOrigin;
    const headers: Record<string, string> = {};
    if (privateView)
      headers.cookie = (await cookies())
        .getAll()
        .filter((c) => c.name.startsWith("lumiq-admin-auth"))
        .map((c) => c.name + "=" + c.value)
        .join("; ");
    const response = await fetch(
      apiOrigin +
        "/api/product-pages" +
        (privateView ? "" : "?view=published"),
      { cache: "no-store", headers, redirect: "error" },
    );
    if (!response.ok) notFound();
    const body = await response.json();
    initial = privateView ? body.data.draft : body.data;
  }
  const [copy, media] = await Promise.all([
    import(`./copy/${source}.${lang}.json`),
    assets(),
  ]);
  return (
    <Suspense>
      <Catalog
        key={page + lang}
        page={page}
        lang={lang}
        settings={{ adminOrigin, initial, editing }}
        blocks={copy.default}
        files={media}
      />
    </Suspense>
  );
}
