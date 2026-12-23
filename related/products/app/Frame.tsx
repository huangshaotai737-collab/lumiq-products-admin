import footer from "./footer.json";
import Image from "next/image";

const languages = { ja: "日本語", "zh-hant": "繁中", en: "EN" };
const nav = {
  ja: [
    "ホーム",
    "製品",
    "ブランドストーリー",
    "プラン",
    "会員エリア",
    "よくある質問",
    "法的情報",
    "公式アカウント",
    "会社情報",
  ],
  "zh-hant": ["首頁", "產品", "品牌故事", "方案", "會員專區", "常見問題", "法律資訊", "官方帳號", "公司資訊"],
  en: ["Home", "Products", "Brand Story", "Plans", "Members", "FAQ", "Legal", "Social", "Company"],
};
export function Frame({
  locale,
  path,
  children,
}: {
  locale: keyof typeof languages;
  path: string;
  children: React.ReactNode;
}) {
  const text = nav[locale],
    info = footer[locale],
    home = "/" + locale + "/products";
  const footerSections = [
    { heading: text[8], items: info.company },
    { heading: text[6], items: info.legal },
    { heading: text[7], items: info.social },
  ];
  const logo = (
    <a href={home}>
      <Image
        unoptimized
        width={150}
        height={44}
        alt="LUMIQ Studio"
        src="/assets/brand/lumiq-logo-transparent-dark.png"
      />
    </a>
  );
  const [all, friends, ...accessories] = {
    ja: ["すべての製品", "LUMIQ Friends グッズ", "OlaGo ぬいぐるみポーチ", "トランプ", "コレクションカード", "きもちカード"],
    "zh-hant": ["全部產品", "LUMIQ Friends 配件", "OlaGo 娃包", "撲克牌", "收藏卡", "情緒卡"],
    en: ["All products", "LUMIQ Friends accessories", "OlaGo Plush Pouch", "Playing Cards", "Collector Cards", "Emotion Cards"],
  }[locale];
  const directory = [
    ["", all], ["tablet", "LumiqTablet"], ["ola", "LumiqOla"], ["ola-go", "LumiqOlaGo"],
    ["nest", "LumiqOrb"], ["band", "LumiqBand"], ["toy", "LumiqToy"], ["print", "LumiqPrint"],
    ["friends", friends], ["friends/pouch", accessories[0]], ["friends/playing-cards", accessories[1]],
    ["friends/collector-cards", accessories[2]], ["friends/emotion-cards", accessories[3]],
  ].map(([slug, label]) => (
    <a key={slug} href={home + (slug ? "/" + slug : "")} aria-current={path === slug ? "page" : undefined}>
      {label}
    </a>
  ));
  const links = text.slice(0, 6).map((label, i) => i === 1 ? (
    <span className="catalog-nav" key={label}>
      <a href={home} aria-current="location">{label}</a>
      <details>
        <summary aria-label={all}>▾</summary>
        <div>{directory}</div>
      </details>
    </span>
  ) : (
    <span key={label} className="static-label">{label}</span>
  ));
  return (
    <>
      <header className="topbar">
        {logo}
        <nav>{links}</nav>
        <details className="languages">
          <summary>{languages[locale]} ▾</summary>
          <div>
            {Object.entries(languages).map(([key, label]) => (
              <a key={key} href={"/" + key + "/products" + (path ? "/" + path : "")}>
                {label}
              </a>
            ))}
          </div>
        </details>
        <details className="mobile">
          <summary aria-label="Menu">☰</summary>
          <div>{links}</div>
        </details>
      </header>
      {children}
      <footer className="bottom">
        <div>
          {logo}
          <p>{info.description}</p>
        </div>
        <div>
          <strong>{text[1]}</strong>
          {directory}
        </div>
        {footerSections.map(({ heading, items }) => (
          <div key={heading}>
            <strong>{heading}</strong>
            {items.map((title) => (
              <span key={title} className="static-label">{title}</span>
            ))}
          </div>
        ))}
        <small>© 2026 LUMIQ Studios Inc. All rights reserved.</small>
      </footer>
    </>
  );
}
