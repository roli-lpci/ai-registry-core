import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { existsSync, readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { organizationPages } from "./organizationPages.tsx";
import path from "path";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "organization-pages",
      apply: "build",
      writeBundle({ dir }) {
        if (!dir) return;
        const feed = path.join(dir, "api/v1/organizations.json");
        // A standalone website build may have no prepared feed.
        if (!existsSync(feed)) return;
        const { organizations } = JSON.parse(readFileSync(feed, "utf8"));
        const index = readFileSync(path.join(dir, "index.html"), "utf8");
        for (const [file, html] of organizationPages(
          index,
          organizations,
          this.environment.config.base,
        )) {
          const dest = path.join(dir, file);
          mkdirSync(path.dirname(dest), { recursive: true });
          writeFileSync(dest, html);
        }
      },
    },
  ],
  base: process.env.BASE_PATH ? process.env.BASE_PATH + "/" : "/",
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
});
