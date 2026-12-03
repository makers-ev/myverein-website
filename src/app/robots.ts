import { MetadataRoute } from "next";
import { url } from "../../project.config.json";

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            {
                userAgent: "*",
                allow: "/",
                disallow: ["/login-signup", "/settings"],
            },
            {
                userAgent: ["SemrushBot"],
                disallow: "/",
            },
        ],
        sitemap: `${url}/sitemap.xml`,
    };
}