const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
if (basePath && !/^\/[A-Za-z0-9._-]+(?:\/[A-Za-z0-9._-]+)*$/.test(basePath)) {
  throw new Error(
    "NEXT_PUBLIC_BASE_PATH должен начинаться с / и не заканчиваться на /",
  );
}
if (
  process.env.INDEX_SITE === "1" &&
  !/^https:\/\//.test(process.env.SITE_URL || "")
) {
  throw new Error("Для индексации укажите официальный HTTPS-домен в SITE_URL");
}
export default {
  ...(process.env.STATIC_EXPORT === "1"
    ? { output: "export" }
    : { pageExtensions: ["js", "jsx", "ts", "tsx", "mjs"] }),
  experimental: { globalNotFound: true },
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  poweredByHeader: false,
  devIndicators: false,
};
