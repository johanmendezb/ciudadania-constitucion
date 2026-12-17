import type { MetadataRoute } from "next";
import { isPreview } from "@/lib/mode";

export const dynamic = "force-static";

/** En preview se bloquea todo; en produccion se permite el rastreo. */
export default function robots(): MetadataRoute.Robots {
  return isPreview() ? { rules: { userAgent: "*", disallow: "/" } } : { rules: { userAgent: "*", allow: "/" } };
}
