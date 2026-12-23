"use client";

import { createElement, useMemo, useState, type ReactNode } from "react";
import Image from "next/image";
import FriendsChart from "./FriendsChart";
import { useEdits, type Settings } from "./edits";
import { routes } from "./routes";
import library from "./media.json";
import "./base.css";
import "./layout.css";
import "./responsive.css";

const CART_MAX_QUANTITY = 99;
type Block = {
  tag:
    | "section"
    | "div"
    | "h1"
    | "h2"
    | "h3"
    | "h4"
    | "p"
    | "span"
    | "button"
    | "input"
    | "form"
    | "label"
    | "a";
  kind: string;
  variant?: string;
  effect?: string;
  decorative?: boolean;
  text?: string;
  children?: Block[];
  label?: string;
  placeholder?: string;
  answer?: string;
  product?: string;
  index?: number;
  media?: string;
  to?: string;
};
type Props = {
  settings: Settings;
  page: string;
  lang: "en" | "zh" | "ja";
  blocks: Block[];
  files: Record<string, string>;
};
type Asset = {
  src?: string;
  contain?: boolean;
  variants?: Record<string, string>;
};
const defaults: Record<string, Asset> = library;
const productShots: Record<string, string> = {
  "PRD-01": "TAB-G01",
  "PRD-02": "OLA-G01",
  "PRD-03": "OGO-G04",
  "PRD-04": "ORB-G02",
  "PRD-05": "BND-G04",
  "PRD-06": "TOY-G01",
  "PRD-07": "PRT-G01",
};

// A wide recommendation has room for a product collection, not a 7:1 crop of the cover photo.
function ProductStrip({
  toy,
  files,
  asset,
  edit,
}: {
  asset: ReturnType<typeof useEdits>["asset"];
  edit: boolean;
  toy: boolean;
  files: Props["files"];
}) {
  const shots = toy
    ? ["TOY-G03", "TOY-G02", "TOY-G01", "TOY-G04", "KABI", "BRAVE"]
    : ["PRT-G04", "PRT-G03", "PRT-G01"];
  return (
    <span
      className="product-strip"
      data-series={toy ? "toy" : "print"}
      aria-hidden="true"
    >
      {shots.map((id) => (
        <span key={id}>
          <Image
            unoptimized
            fill
            alt=""
            data-edit={edit ? id : undefined}
            src={
              asset(
                id,
                files[id] ??
                  defaults[id]?.src ??
                  defaults["TOY-G01"].variants![id],
              )!
            }
          />
        </span>
      ))}
    </span>
  );
}

const kids = new Set(["tablet", "toy", "print"]);
function visible(product: string, filter: number) {
  return (
    filter === 0 ||
    (filter === 1 && kids.has(product)) ||
    (filter === 2 && !kids.has(product))
  );
}

export default function Catalog({
  page,
  lang,
  blocks,
  files,
  settings,
}: Props) {
  const { data, asset: mediaFor, size } = useEdits(settings);
  const altFor = (id: string) =>
    data["alt:" + id + ":" + lang + ":" + size] ??
    data["alt:" + id + ":" + lang];
  const edit = settings.editing;
  const sourcePage = page === "friends" ? "overview" : page;
  const content = useMemo(() => {
    function apply(b: Block, path: string): Block {
      const n = { ...b };
      for (const prop of ["text", "answer", "placeholder"] as const) {
        const key = "text:" + sourcePage + ":" + lang + ":" + path + ":" + prop;
        if (b[prop] !== undefined && Object.hasOwn(data, key))
          n[prop] = data[key];
      }
      n.children = b.children?.map((v, i) => apply(v, path + "." + i));
      if (b.kind === "variant")
        n.label =
          n.children?.find((c) => c.kind === "variantName")?.text ?? b.label;
      return n;
    }
    return blocks.map((b, i) => apply(b, String(i)));
  }, [blocks, data, lang, sourcePage]);
  const zh = lang === "zh";
  const ja = lang === "ja";
  const [filter, setFilter] = useState(page === "friends" ? 3 : 0);
  const [thumb, setThumb] = useState(0);
  const [selection, setSelection] = useState(0);
  const [qty, setQty] = useState(1);

  const options = useMemo(
    () =>
      content.flatMap(function collect(b): string[] {
        return b.kind === "variant"
          ? [b.label ?? ""]
          : (b.children?.flatMap(collect) ?? []);
      }),
    [content],
  );
  const currentOption = page === "nest" ? thumb : selection;
  const optionName = options[currentOption] ?? "";

  const prefix = "/" + (zh ? "zh-hant" : lang);

  function render(
    b: Block,
    key: number,
    context = { product: page, path: "" },
  ): ReactNode {
    const path = context.path + key;
    const field = "text:" + sourcePage + ":" + lang + ":" + path + ":";
    const { kind, index = 0 } = b;
    if (kind === "row" && !visible(b.product!, filter)) return null;
    if (kind === "accessoriesGrid" && filter !== 3) return null;
    const id = b.product ?? context.product;
    const media =
      kind === "mainImage"
        ? b.media?.replace(/1$/, String(thumb + 1))
        : b.media;
    const shot =
      kind === "relatedImage" && media ? productShots[media] : undefined;
    const sourceId = shot ?? media;
    const asset = sourceId ? defaults[sourceId] : undefined;
    const extra =
      kind === "mainImage" && page === "toy"
        ? ({ 3: "KABI", 4: "BRAVE" } as Record<number, string>)[selection]
        : undefined;
    const selected = extra ? asset?.variants?.[extra] : undefined;
    const mediaId = extra || sourceId;
    const source =
      sourceId && mediaId
        ? mediaFor(mediaId, selected ?? files[sourceId] ?? asset?.src)
        : undefined;
    const props = {
      "data-kind": kind,
      "data-edit": edit
        ? (mediaId ??
          (b.text
            ? field + "text"
            : b.placeholder
              ? field + "placeholder"
              : undefined))
        : undefined,
      "data-layout": b.variant ?? kind,
      "data-effect": b.effect,
      "data-asset": media,
      "data-fit": asset ? (asset.contain ? "contain" : "cover") : undefined,
      "aria-hidden": b.decorative || undefined,
      "data-shot": shot,
      "data-finish": page === "nest" && kind === "variant" ? index : undefined,
      "aria-label": b.label,
    };
    let value: ReactNode = b.text;
    if (kind === "units") value = qty;
    if (kind === "sign")
      return <span key={key} {...props} aria-hidden="true" />;
    if (kind === "count") value = thumb + 1 + " / 4";
    if (kind === "brief" && b.text?.includes("-G01"))
      value = b.text.replace("-G01", "-G0" + (thumb + 1));
    if (kind === "variantLabel" && optionName)
      value = b.text?.replace(/(: |：).+$/, "$1" + optionName);
    if (kind === "videoCaption")
      value = b.text?.replace(/^VIDEO PLACEHOLDER · /, "");
    const children = b.children?.map((part, i) =>
      render(part, i, { product: id, path: path + "." }),
    );
    let body: ReactNode = (
      <>
        {value}
        {children}
      </>
    );
    if (
      kind === "relatedImage" &&
      ((page === "print" && media === "PRD-06") ||
        (page !== "print" && media === "PRD-07"))
    ) {
      body = (
        <ProductStrip
          edit={edit}
          asset={mediaFor}
          toy={page === "print"}
          files={files}
        />
      );
    } else if (
      media &&
      !source &&
      (media === "TOY-B01" || media === "TAB-B06")
    ) {
      body = (
        <FriendsChart
          altFor={altFor}
          mediaFor={mediaFor}
          edit={edit}
          data={data}
          lang={lang}
          toy={media === "TOY-B01"}
        />
      );
    } else if (media && source) {
      body = (
        <>
          {kind === "video" ? (
            <video
              key={source}
              controls
              playsInline
              preload="metadata"
              src={source}
              aria-label={page}
            />
          ) : (
            <Image
              unoptimized
              fill
              src={source}
              loading={kind === "mainImage" ? "eager" : "lazy"}
              alt={
                kind === "thumbnail"
                  ? ""
                  : ((mediaId ? altFor(mediaId) : undefined) ??
                    id + " · " + media)
              }
            />
          )}
          {kind === "mainImage" && (
            <span data-layout="count">{thumb + 1} / 4</span>
          )}
        </>
      );
    }
    if (kind === "faqItem")
      return (
        <details key={key} {...props} name="catalog-faq" open={index === 0}>
          {body}
          <p
            data-edit={edit ? field + "answer" : undefined}
            data-layout="answer"
          >
            {b.answer}
          </p>
        </details>
      );
    if (kind === "question")
      return (
        <summary key={key} {...props}>
          {body}
        </summary>
      );
    if (kind === "filters")
      return (
        <div key={key} id="catalog" {...props}>
          {body}
        </div>
      );
    if (kind === "detail")
      return (
        <span key={key} {...props}>
          {body}
        </span>
      );
    if (
      kind === "filter" &&
      (index === 3 || (index === 0 && page === "friends"))
    )
      return (
        <a
          key={key}
          {...props}
          aria-current={filter === index ? "page" : undefined}
          href={
            prefix + "/products" + (index === 3 ? "/friends" : "") + "#catalog"
          }
        >
          {body}
        </a>
      );
    if (kind === "form")
      return (
        <div key={key} {...props}>
          {body}
        </div>
      );
    if (kind === "emailLabel") return null;
    if (kind === "email")
      return (
        <input
          key={key}
          {...props}
          disabled
          type="email"
          placeholder={b.placeholder}
        />
      );
    if (kind === "join")
      return (
        <button key={key} {...props} type="button" disabled>
          {value}
        </button>
      );
    if (kind === "consent") return null;
    const dest = kind === "compareRow" || kind === "row" ? id : b.to;
    if (dest !== undefined) {
      if (!Object.hasOwn(routes, dest))
        return (
          <span key={key} {...props}>
            {body}
          </span>
        );
      return (
        <a
          key={key}
          {...props}
          href={prefix + "/products" + (dest ? "/" + dest : "")}
        >
          {body}
        </a>
      );
    }
    if (kind === "filter")
      return (
        <button
          key={key}
          {...props}
          aria-pressed={filter === index}
          onClick={() => setFilter(index)}
        >
          {body}
        </button>
      );
    if (kind === "thumbnail")
      return (
        <button
          key={key}
          {...props}
          aria-pressed={thumb === index}
          onClick={() => {
            setThumb(index);
            if (page === "toy") setSelection([0, 2, 1, 5][index]);
          }}
        >
          {body}
        </button>
      );
    if (kind === "variant")
      return (
        <button
          key={key}
          {...props}
          aria-pressed={currentOption === index}
          onClick={() => {
            if (page === "toy") {
              setSelection(index);
              // KABI and BRAVE share the first gallery slot with LUMI.
              setThumb([0, 2, 1, 0, 0, 3][index]);
            } else if (page === "nest") {
              setThumb(index);
            }
          }}
        >
          {body}
        </button>
      );
    if (kind === "minus" || kind === "plus") {
      const minus = kind === "minus";
      return (
        <button
          key={key}
          {...props}
          disabled={minus ? qty === 1 : qty === CART_MAX_QUANTITY}
          aria-label={
            minus
              ? zh
                ? "減少數量"
                : ja
                  ? "数量を減らす"
                  : "Decrease quantity"
              : zh
                ? "增加數量"
                : ja
                  ? "数量を増やす"
                  : "Increase quantity"
          }
          onClick={() => setQty((q) => q + (minus ? -1 : 1))}
        >
          {body}
        </button>
      );
    }
    // The artboard uses preview prices and an unavailable pre-launch button. Never submit these as orders.
    if (kind === "add")
      return (
        <button key={key} {...props} disabled>
          {body}
        </button>
      );
    return createElement(b.tag, { ...props, key }, body);
  }

  return (
    <main className="lq-catalog" lang={zh ? "zh-Hant" : lang} data-page={page}>
      {content.map((block, i) => render(block, i))}
    </main>
  );
}
