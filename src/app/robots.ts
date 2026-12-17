import type { MetadataRoute } from "next"

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://3dcostprofit.com"

const robots = (): MetadataRoute.Robots => ({
  rules: [
    {
      userAgent: "*",
      allow: "/"
    }
  ],
  sitemap: `${SITE_URL}/sitemap.xml`,
  host: SITE_URL
})

export default robots
