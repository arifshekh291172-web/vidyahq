import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (
    process.env.NEXT_PUBLIC_APP_URL ?? "https://vidyahq.onrender.com"
  ).replace(/\/$/, "");

  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/tools",
          "/guides",
          "/guides/",
          "/login",
          "/ads.txt",
          "/google30dd34e798d48329.html",
          "/google1a9431236dab5002.html",
        ],
        disallow: ["/dashboard/", "/api/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
