import { absolute, indexable } from "../lib/metadata";
export const dynamic = "force-static";
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/" },
    ...(indexable ? { sitemap: absolute("/sitemap.xml") } : {}),
  };
}
