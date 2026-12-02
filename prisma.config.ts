// Konfigurasi Prisma 7: lokasi skema + URL database untuk CLI (migrate/db push).
// Nilai diambil dari .env — jangan tulis secret di sini.
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env.DATABASE_URL ?? "",
  },
});
