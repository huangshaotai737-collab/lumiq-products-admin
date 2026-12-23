export default {
  poweredByHeader: false,
  assetPrefix: process.env.CATALOG_ASSET_PREFIX || "",
  async redirects() {
    return ["/", "/products", "/ja", "/en", "/zh-hant"].map((source) => ({
      source,
      destination: (source === "/" || source === "/products" ? "/ja" : source) + "/products",
      permanent: false,
    }));
  },
  async headers() {
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
};
