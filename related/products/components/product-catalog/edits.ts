import { useEffect, useState, useSyncExternalStore } from "react";
type Values = Record<string, string>;
export type Settings = {
  adminOrigin: string;
  initial: Values;
  editing: boolean;
};
function device() {
  return matchMedia("(max-width:620px)").matches
    ? "mobile"
    : matchMedia("(max-width:960px)").matches
      ? "tablet"
      : "desktop";
}
function watch(fn: () => void) {
  window.addEventListener("resize", fn);
  return () => window.removeEventListener("resize", fn);
}
export function useEdits({ adminOrigin, initial, editing }: Settings) {
  const [data, set] = useState(initial);
  const size = useSyncExternalStore(watch, device, () => "desktop");
  useEffect(() => {
    if (!editing || parent === window) return;
    let focusing = false;
    function update(e: MessageEvent) {
      if (e.origin !== adminOrigin || e.source !== parent) return;
      if (e.data?.type === "lq:hello") {
        parent.postMessage({ type: "lq:ready" }, adminOrigin);
        return;
      }
      if (e.data?.type === "lq:focus") {
        const target = Array.from(
          document.querySelectorAll<HTMLElement>("[data-edit]"),
        ).find((el) => el.dataset.edit === e.data.key);
        if (target?.matches('[data-kind="thumbnail"]')) {
          // A parent-driven gallery change must not send a delayed selection back.
          focusing = true;
          try {
            target.click();
          } finally {
            focusing = false;
          }
        }
        const details = target?.closest("details");
        if (details) details.open = true;
        target?.scrollIntoView({ block: "center" });
        return;
      }
      if (e.data?.type !== "lq:draft") return;
      set(e.data.data);
    }
    function select(e: MouseEvent) {
      if (focusing) return;
      const el = (e.target as Element).closest<HTMLElement>("[data-edit]");
      if ((e.target as Element).closest("a")) {
        e.preventDefault();
        if (!el) e.stopPropagation();
      }
      if (!el || (e.target as Element).closest("video")) return;
      if (!el.closest("summary")) e.preventDefault();
      if (
        !el.closest(
          '[data-kind="thumbnail"],[data-kind="variant"],summary,[data-kind="filter"]',
        )
      )
        e.stopPropagation();
      parent.postMessage(
        { type: "lq:select", key: el.dataset.edit },
        adminOrigin,
      );
    }
    window.addEventListener("message", update);
    document.addEventListener("click", select, true);
    parent.postMessage({ type: "lq:ready" }, adminOrigin);
    return () => {
      window.removeEventListener("message", update);
      document.removeEventListener("click", select, true);
    };
  }, [editing, adminOrigin]);
  function asset(id: string, original?: string) {
    const prefix = "file:" + id + ":";
    const f =
      data[prefix + size] || data[prefix + "video"] || data[prefix + "desktop"];
    return f
      ? adminOrigin + "/api/product-pages?file=" + encodeURIComponent(f)
      : original;
  }
  return { data, asset, size };
}
