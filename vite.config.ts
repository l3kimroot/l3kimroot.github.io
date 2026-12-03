import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { PLATFORM_ORDER } from "./src/lib/ctf-paths";
import { loadCtfContent } from "./src/lib/ctf-sync";

// Reads src/content/ctf: lists the pages to prerender and copies the images that the
// published write-ups use into public/ctf-img.
const { pages: writeupPages } = loadCtfContent();

// Every platform gets its own listing page, even empty ones (shown as "próximamente").
const platformPages = PLATFORM_ORDER.map((id) => ({ path: `/ctf/${id}/` }));

export default defineConfig({
  tanstackStart: {
    // Static build: every route is prerendered to HTML at build time. All
    // routes are visitor-independent content, and autoStaticPathsDiscovery
    // stays off so `pages` is the complete list.
    pages: [{ path: "/" }, { path: "/ctf/" }, ...platformPages, ...writeupPages],
    prerender: { enabled: true, autoStaticPathsDiscovery: false },
  },
});
