import preact from "@preact/preset-vite";
import { defineConfig } from "vite";
import tribePages from "./src/data/tribe-pages.json" with { type: "json" };
export default defineConfig({
  define: {
    "import.meta.env.VERCEL_PRODUCTION": process.env.VERCEL_ENV === "production",
  },
  plugins: [
    preact({
      prerender: {
        enabled: true,
        renderTarget: "#app",
        additionalPrerenderRoutes: [
          "/services",
          "/feedback",
          "/academic-calendar",
          "/transport",
          "/useful-links",
          "/support",
          ...Object.keys(tribePages),
          "/events",
          "/more",
          "/about",
          "/tools/newsletter",
          "/404",
        ],
        previewMiddlewareEnabled: true,
        previewMiddlewareFallback: "/404",
      },
    }),
  ],
  build: { manifest: true },
  server: { host: "127.0.0.1" },
  resolve: { alias: { string_decoder: "string_decoder/" } },
});
