import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { mkdtempSync, rmSync, existsSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import {
  change,
  workspace,
  published,
  serve,
} from "@/features/product-pages/storage";
import source from "@/features/product-pages/manifest.json";
import { devices, locales, type Schema } from "@/features/product-pages/model";
vi.mock("server-only", () => ({}));
let dir: string;
const schema: Schema = source;
const title = schema.pages.overview.fields.zh[1].key;
const sample = { [title]: "新版標題", "alt:ACC-01-CARD:ja:mobile": "ポーチ" };
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "lq-local-catalog-"));
  vi.stubEnv("CATALOG_STORE", dir);
  vi.stubEnv("APP_ORIGIN", "http://127.0.0.1:4650");
  vi.stubEnv("PRODUCT_ORIGIN", "http://127.0.0.1:4382");
});
afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(dir, { recursive: true, force: true });
});
test("covers product and accessory pages, device sizes, and original assets", () => {
  const all = Object.values(schema.pages);
  expect(all).toHaveLength(13);
  const images = Object.values(schema.assets).filter((s) => !s.video);
  expect(images).toHaveLength(122);
  expect(Object.keys(schema.assets)).toHaveLength(129);
  for (const spec of images) {
    expect(
      existsSync(resolve("../products/public", spec.default.slice(1))),
    ).toBe(true);
    for (const d of devices) {
      expect(spec.sizes[d]).toHaveLength(2);
      expect(spec.sizes[d].every((n) => Number.isSafeInteger(n) && n > 0)).toBe(
        true,
      );
    }
  }
  for (const page of all) {
    for (const device of page.slots)
      expect(schema.assets[device]).toBeDefined();
    for (const lang of locales) {
      expect(page.fields[lang].length).toBeGreaterThan(0);
      expect(new Set(page.fields[lang].map((f) => f.key)).size).toEqual(
        page.fields[lang].length,
      );
    }
  }
});
test("editing, approval and publication are independent", () => {
  change({ action: "save", revision: 0, draft: sample }, false, "editor");
  expect(published()).toEqual({});
  expect(() =>
    change({ action: "publish", revision: 1 }, true, "admin"),
  ).toThrow();
  change({ action: "submit", revision: 1, draft: sample }, false, "editor");
  expect(() =>
    change({ action: "publish", revision: 2 }, false, "editor"),
  ).toThrow();
  expect(() =>
    change({ action: "save", revision: 1, draft: {} }, false, "editor"),
  ).toThrow();
  expect(workspace(true).revision).toBe(2);
  change({ action: "publish", revision: 2, draft: {} }, true, "admin");
  expect(published()).toEqual(sample);
  change({ action: "restore", revision: 3, target: 0 }, false, "editor");
  expect(workspace(false).draft).toEqual({});
  expect(published()).toEqual(sample);
  expect(() =>
    change({ action: "rollback", revision: 4, target: 1 }, true, "admin"),
  ).toThrow();
  expect(() =>
    change({ action: "rollback", revision: 4, target: 0 }, false, "editor"),
  ).toThrow();
  change({ action: "rollback", revision: 4, target: 0 }, true, "admin");
  expect(published()).toEqual({});
  change({ action: "rollback", revision: 5, target: 3 }, true, "admin");
  expect(published()).toEqual(sample);
});
test("rejects unrecognised keys, missing uploads and wrong formats", () => {
  const file = "a".repeat(64) + ".webp";
  writeFileSync(join(dir, file), "test");
  for (const draft of [
    { [title]: "  " },
    { "alt:PRD-01:zh": "x".repeat(501) },
    { "file:OLA-V01:video": file },
    { "file:PRD-01:mobile": "b".repeat(64) + ".png" },
    { unexpected: "test" },
  ]) {
    expect(() =>
      change({ action: "save", revision: 0, draft }, false, "editor"),
    ).toThrow();
  }
  expect(workspace(true).revision).toEqual(0);
});
test("previews need staff access and only current published media are public", async () => {
  const file = "a".repeat(64) + ".mp4";
  writeFileSync(join(dir, file), "sample payload");
  const req = new Request("http://127.0.0.1:4650/api/product-pages", {
    headers: { range: "bytes=1-3" },
  });
  const check = vi.fn(async () => {
    throw Error("private");
  });
  change(
    { action: "submit", revision: 0, draft: { "file:OLA-V01:video": file } },
    false,
    "editor",
  );
  await expect(serve(file, req, check)).rejects.toThrow("private");
  change({ action: "publish", revision: 1 }, true, "admin");
  const res = await serve(file, req, check);
  expect(res.status).toEqual(206);
  expect(await res.text()).toEqual("amp");
  change({ action: "rollback", revision: 2, target: 0 }, true, "admin");
  await expect(serve(file, req, check)).rejects.toThrow("private");
});

test("Friends exposes the complete shared comparison in every language", () => {
  for (const locale of locales) {
    const comparison = (page: string) =>
      schema.pages[page].fields[locale].filter((field) => field.section === "產品比較");
    const expected = comparison("overview");
    expect(expected.length).toBeGreaterThan(35);
    expect(comparison("friends")).toEqual(expected);
  }
});

test("HTTPS keeps private previews on the staff origin and opens the published site separately", () => {
  vi.stubEnv("APP_ORIGIN", "https://admin.example.com");
  vi.stubEnv("PRODUCT_ORIGIN", "https://products.example.com");
  expect(workspace(true)).toMatchObject({
    origin: "https://admin.example.com",
    publicOrigin: "https://products.example.com",
  });
  vi.stubEnv("PRODUCT_ORIGIN", "https://products.example.com/page");
  expect(() => published()).toThrow();
  vi.stubEnv("PRODUCT_ORIGIN", "https://products.example.com");
  vi.stubEnv("APP_ORIGIN", "http://admin.example.com");
  expect(() => published()).toThrow();
});
