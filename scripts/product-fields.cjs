const fs = require("fs"),
  path = require("path");
const base = path.resolve(
    __dirname,
    "../related/products/components/product-catalog",
  ),
  out = path.resolve(__dirname, "../related/admin/features/product-pages");
const library = require(base + "/media.json"),
  frames = require(out + "/frames.json");
const pages = {
  overview: "產品總覽",
  friends: "Friends 配件總覽",
  tablet: "LumiqTablet",
  ola: "LumiqOla",
  "ola-go": "LumiqOlaGo",
  nest: "LumiqOrb",
  band: "LumiqBand",
  toy: "LumiqToy",
  print: "LumiqPrint",
  pouch: "OlaGo 娃包",
  "playing-cards": "撲克牌",
  "collector-cards": "收藏卡",
  "emotion-cards": "情緒卡",
};
const labels = {
  comparison: "產品比較",
  specifications: "產品規格",
  accessoryFeatures: "配件特色",
  pairings: "搭配使用",
  featureTitle: "特色標題",
  featureDesc: "特色說明",
  storyTitle: "故事標題",
  storyText: "故事說明",
  faqTitle: "問答標題",
  filter: "篩選按鈕",
  join: "訂閱按鈕",
  hero: "產品首屏",
  accessoryHero: "配件首屏",
  intro: "首屏標題",
  list: "產品列表",
  headline: "產品介紹",
  film: "產品影片",
  chapters: "功能介紹",
  related: "其他產品推薦",
  signup: "新品通知",
  faq: "常見問題",
  specs: "產品規格",
  pairing: "搭配使用",
  compare: "產品比較",
  callout: "重點說明",
  accessoriesGrid: "配件列表",
  banner: "主視覺",
  accessoryGrid: "配件介紹",
  bundle: "套裝內容",
  featureImage: "功能圖片",
  illustration: "特色展示",
  stage: "產品展示",
  panorama: "全景圖",
  pairImage: "搭配圖片",
  darkMedia: "情境展示",
  accessoryImage: "配件展示",
  pairedProduct: "搭配產品",
  video: "產品影片",
  heading: "總覽標題",
  subtitle: "副標題",
  name: "產品名稱",
  questionText: "問題",
  answer: "解答",
  status: "狀態",
  price: "售價",
  description: "簡介",
  title: "標題",
  release: "上市資訊",
  term: "規格名稱",
  definition: "規格內容",
  cardTitle: "卡片標題",
  cardDesc: "卡片說明",
  cell: "比較項目",
  lead: "說明",
  add: "按鈕文字",
  current: "導覽名稱",
  back: "返回文字",
  kicker: "小標",
  seo: "搜尋說明",
  placeholder: "提示文字",
  variantName: "款式",
  filter: "分類",
  relatedName: "推薦名稱",
  relatedTag: "推薦說明",
  detail: "詳情按鈕",
  product: "產品名稱",
  audience: "適用對象",
  cardPrice: "價格與上市時間",
  videoCaption: "影片標題",
};
const result = {},
  assets = {};
for (const [page, title] of Object.entries(pages)) {
  const src = page === "friends" ? "overview" : page,
    slug =
      page === "overview"
        ? ""
        : page.includes("cards") || page === "pouch"
          ? "friends/" + page
          : page;
  const entry = (result[page] = { title, slug, slots: [], fields: {} });
  function add(id, label, kind) {
    if (!entry.slots.includes(id)) entry.slots.push(id);
    const shot = /G0[1-4]$/.test(id),
      portrait = ["KABI", "BRAVE"].includes(id),
      dim = frames[portrait ? "TOY-G01" : shot ? id.slice(0, -1) + "1" : id];
    const sizes = Object.fromEntries(
      Object.entries(dim).map(([k, [w, h]]) => [k, [w * 2, h * 2]]),
    );
    assets[id] = {
      label: portrait ? id : shot ? "圖庫 · 第 " + id.at(-1) + " 張" : label,
      default: library[id]?.src || library["TOY-G01"].variants[id] || "",
      sizes,
      video: kind === "video",
      contain: !!library[id]?.contain,
    };
  }
  for (const lang of ["zh", "en", "ja"]) {
    const items = (entry.fields[lang] = []);
    const blocks = require(base + "/copy/" + src + "." + lang + ".json");
    function caption(b) {
      if (
        b.text &&
        /^(cardTitle|featureTitle|storyTitle|darkTitle|pairTitle|accessoryTitle|stepTitle)$/.test(
          b.kind,
        )
      )
        return b.text.replace(/\s+/g, " ").slice(0, 20);
      return b.children?.map(caption).find(Boolean);
    }
    function walk(b, key, section, description) {
      if (
        [
          "featureCard",
          "feature",
          "story",
          "dark",
          "paired",
          "accessoryFeature",
        ].includes(b.kind)
      )
        description = caption(b);
      if (
        (page === "overview" && b.kind === "accessoriesGrid") ||
        (page === "friends" && b.kind === "row")
      )
        return;
      const field = "text:" + src + ":" + lang + ":" + key + ":";
      if (b.media && b.kind !== "relatedImage" && lang === "zh") {
        if (["TOY-B01", "TAB-B06"].includes(b.media)) {
        } else
          add(
            b.media,
            b.kind === "poster"
              ? Object.values(pages)[Number(b.media.slice(-2)) + 1]
              : b.kind === "cover"
                ? Object.values(pages)[Number(b.media.slice(4, 6)) + 8]
                : description || labels[b.kind] || section,
            b.kind,
          );
      }
      for (const prop of ["text", "answer", "placeholder"]) {
        let value = b[prop];
        if (
          !value ||
          b.decorative ||
          [
            "slash",
            "caption",
            "brief",
            "thumbnail",
            "count",
            "units",
            "sign",
            "minus",
            "plus",
            "emailLabel",
            "consent",
            "variantLabel",
            "accessoryBrief",
            "coverLabel",
            "embeddedLabel",
          ].includes(b.kind)
        )
          continue;
        if (b.kind === "videoCaption")
          value = value.replace(/^VIDEO PLACEHOLDER · /, "");
        items.push({
          key: field + prop,
          label: labels[prop === "text" ? b.kind : prop] || "內文",
          section,
          value,
        });
      }
      b.children?.forEach((v, i) =>
        walk(
          v,
          key + "." + i,
          b.kind === "accessoriesGrid" ? "配件列表" : section,
          description,
        ),
      );
    }
    blocks.forEach((b, i) =>
      walk(b, String(i), labels[b.kind] || "區段 " + (i + 1)),
    );
  }
  if (page === "toy" || page === "tablet") {
    for (const lang of ["zh", "en", "ja"]) {
      const t = require(base + "/friends-chart.json")[lang];
      function addText(name, label, value) {
        entry.fields[lang].push({
          key: "text:" + page + ":" + lang + ":friends:" + name,
          label,
          value,
          section: "六位小夥伴",
        });
      }
      addText("title", "標題", t[page]);
      addText("subtitle", "副標題", t.subtitle);
      ["LUMI", "NINI", "NANA", "KABI", "BRAVE", "BOBO"].forEach((name, i) => {
        addText("name" + i, name + " 名稱", name);
        addText("trait" + i, name + " 特質", t.traits[i]);
        if (page === "toy") addText("quote" + i, name + " 對白", t.quotes[i]);
      });
    }
  }
  if (page === "toy")
    for (const id of ["KABI", "BRAVE"]) add(id, id, "portrait");
}
fs.writeFileSync(
  out + "/manifest.json",
  JSON.stringify({ pages: result, assets }) + "\n",
);
console.log(
  Object.keys(assets).length,
  Object.entries(result).map(([k, v]) => [
    k,
    v.slots.length,
    v.fields.zh.length,
  ]),
);

const rows = [
  [
    "頁面",
    "素材編號",
    "位置",
    "電腦 (px)",
    "平板 (px)",
    "手機 (px)",
    "圖片顯示方式",
  ],
];
for (const p of Object.values(result))
  for (const id of p.slots) {
    const a = assets[id];
    if (a.video) continue;
    rows.push([
      p.title,
      id,
      a.label,
      ...["desktop", "tablet", "mobile"].map((k) => a.sizes[k].join(" × ")),
      a.contain ? "完整顯示" : "置中裁切",
    ]);
  }
fs.writeFileSync(
  path.join(out, "../../public/product-sizes.csv"),
  "\ufeff" +
    rows
      .map((row) =>
        row.map((s) => '"' + s.replaceAll('"', '""') + '"').join(","),
      )
      .join("\n") +
    "\n",
);
