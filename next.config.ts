import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Catatan: cacheComponents sengaja TIDAK diaktifkan — proyek ini memakai
     `export const dynamic = "force-dynamic"` di halaman/API yang membaca
     database atau cookie, yang tidak kompatibel dengan cacheComponents. */
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
