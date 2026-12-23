// Read-only browser regression for the standalone product site.
const { chromium } = require("../related/admin/node_modules/@playwright/test");
const m = require("../related/admin/features/product-pages/manifest.json");
const issues = [],
  stats = {};
function count(key, n = 1) {
  stats[key] = (stats[key] || 0) + n;
}
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    headless: false,
    args: [
      "--disable-background-timer-throttling",
      "--disable-renderer-backgrounding",
      "--disable-backgrounding-occluded-windows",
    ],
  });
  try {
    const p = await b.newPage();
    p.setDefaultTimeout(4000);
    let id = "";
    p.on("pageerror", (e) => issues.push([id, "JS", e.message.slice(0, 100)]));
    p.on("response", (r) => {
      if (r.status() >= 400)
        issues.push([id, r.status(), r.url().slice(0, 140)]);
    });
    for (const width of [1440, 820, 390]) {
      await p.setViewportSize({ width, height: 900 });
      for (const lang of ["zh-hant", "en", "ja"]) {
        for (const [key, item] of Object.entries(m.pages)) {
          id = [lang, width, key].join("/");
          const slug = item.slug ? "/" + item.slug : "";
          const url = (process.env.PRODUCT_ORIGIN || "http://127.0.0.1:4382") + "/" + lang + "/products" + slug;
          try {
            const r = await p.goto(url, {
              waitUntil: "domcontentloaded",
              timeout: 16000,
            });
            if (!r.ok()) throw Error("HTTP " + r.status());
            await p.locator('main[data-page="' + key + '"]').waitFor();
            const metrics = await p.evaluate(async () => {
              await document.fonts.ready;
              const images = [...document.images];
              await Promise.all(
                images.map(async (im) => {
                  im.loading = "eager";
                  await im.decode();
                }),
              );
              return {
                count: images.length,
                overflow: document.documentElement.scrollWidth - innerWidth,
                links: [
                  ...new Set(
                    [...document.querySelectorAll("a[href]")].map(
                      (a) => a.pathname,
                    ),
                  ),
                ],
              };
            });
            count("loaded");
            count("img", metrics.count);
            if (metrics.overflow > 1)
              issues.push([id, "overflow", metrics.overflow]);

            const allowed = ["zh-hant", "en", "ja"].flatMap((l) =>
              Object.values(m.pages).map(
                (it) => "/" + l + "/products" + (it.slug ? "/" + it.slug : ""),
              ),
            );
            for (const link of metrics.links) {
              if (!allowed.includes(link)) issues.push([id, "bad link", link]);
              count("links");
            }
            const actual = await p.evaluate(async () => {
              const pause = () =>
                new Promise((res) =>
                  requestAnimationFrame(() => requestAnimationFrame(res)),
                );
              const events = {},
                errors = [];
              for (const kind of [
                "thumbnail",
                "variant",
                "plus",
                "minus",
                "filter",
              ]) {
                const elems = [
                  ...document.querySelectorAll(
                    'button[data-kind="' + kind + '"]',
                  ),
                ];
                for (const el of elems) {
                  if (el.disabled) continue;
                  const units = () =>
                    Number(
                      document.querySelector('[data-kind="units"]')
                        ?.textContent,
                    );
                  const before = units();
                  el.click();
                  await pause();
                  if (kind === "plus" && units() !== before + 1)
                    errors.push("increment");
                  if (
                    kind === "minus" &&
                    (units() !== before - 1 || (units() === 1 && !el.disabled))
                  )
                    errors.push("decrement");
                  events[kind] = (events[kind] || 0) + 1;
                  if (
                    ["thumbnail", "variant", "filter"].includes(kind) &&
                    el.getAttribute("aria-pressed") !== "true"
                  )
                    errors.push("select " + kind);
                  if (
                    kind === "filter" &&
                    !document.querySelectorAll("[data-kind=row]").length
                  )
                    errors.push("empty filter");
                  if (kind === "thumbnail" || kind === "variant") {
                    const im = document.querySelector(
                      "[data-kind=mainImage] img",
                    );
                    if (im) await im.decode();
                  }
                }
              }
              for (const el of document.querySelectorAll(
                "main details summary",
              )) {
                const det = el.parentElement,
                  old = det.open;
                el.click();
                await pause();
                if (old === det.open) errors.push("FAQ");
                el.click();
                await pause();
                if (old !== det.open) errors.push("FAQ restore");
                events.faq = (events.faq || 0) + 1;
              }
              return { events, errors };
            });
            for (const [k, n] of Object.entries(actual.events)) count(k, n);
            for (const error of actual.errors) issues.push([id, error]);
            if (key === "overview" || key === "pouch") {
              const menu = width <= 960 ? "details.mobile" : "header nav";
              if (width <= 960)
                await p.locator("details.mobile > summary").click();
              await p.locator(menu + " .catalog-nav summary").click();
              const dir = p.locator(menu + " .catalog-nav details a");
              if ((await dir.count()) !== 13 || !(await dir.last().isVisible()))
                issues.push([id, "menu"]);
              else count("nav");
              await p.locator("details.languages summary").click();
              if (
                (await p.locator("details.languages a:visible").count()) !== 3
              )
                issues.push([id, "lang menu"]);
              else count("switch");
            }
          } catch (e) {
            issues.push([id, "run", e.message.slice(0, 210)]);
          }
        }
        console.log(lang, width, stats.loaded, issues.length);
      }
    }
    console.log(stats, issues.slice(0, 10));
    if (
      issues.length ||
      stats.loaded !== 117 ||
      !stats.faq ||
      !stats.thumbnail ||
      !stats.plus ||
      !stats.minus
    )
      process.exitCode = 1;
  } finally {
    await b.close();
  }
})();
