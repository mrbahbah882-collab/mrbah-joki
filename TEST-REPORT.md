# TEST REPORT — MRBAH Joki Full-Stack

Tanggal: 2 Desember 2026 (WIB)
Lingkungan: VM ini — Node v24.22.1, npm 10.9.4, PostgreSQL 16 (localhost:5432),
database lokal `mrbahjoki`.

## 1. Prasyarat

| Cek | Hasil |
|---|---|
| `node -v` / `npm -v` | v24.22.1 / 10.9.4 |
| `which psql` | `/usr/bin/psql` (PostgreSQL 16) |
| Cluster `16/main` | Awalnya **down** → dihidupkan dengan `service postgresql start`, status **online** |
| Database + user | `CREATE DATABASE mrbahjoki OWNER mrbahjoki` — OK |

## 2. Install dependensi

```
npm install
```

- **Gagal di percobaan pertama**: postinstall `@prisma/engines` kena
  `ECONNRESET` (proxy) saat mengunduh engine binary → npm exit 1,
  `node_modules` kosong (rollback).
- **Solusi (sama seperti antaraja)**: `npm install --ignore-scripts`
  → **berhasil** (380 paket, binary `next`/`prisma`/`tsx` ada).
- Lalu salin binary schema-engine dari antaraja (Prisma **7.10.1** sama):
  ```
  cp ~/workspace/antaraja/node_modules/@prisma/engines/schema-engine-debian-openssl-3.0.x \
     node_modules/@prisma/engines/
  chmod +x node_modules/@prisma/engines/schema-engine-debian-openssl-3.0.x
  ```
  Query engine client Prisma 7 berupa WASM yang ikut ter-generate — tidak
  butuh binary native tambahan.

## 3. Database

```
npx prisma generate   → ✔ Generated Prisma Client (v7.10.1) in 235ms
npx prisma db push    → "The database is already in sync with the Prisma schema."
npm run db:seed       → "Seed selesai: 6 layanan."
```

Verifikasi isi tabel `Service` (psql):

| slug | name | basePrice | perUnitPrice | startingPrice |
|---|---|---|---|---|
| makalah | Makalah & Esai | 10000 | 2000 | 20000 |
| ppt | PPT Presentasi | 8000 | 1200 | 15000 |
| laporan | Laporan | 15000 | 2500 | 25000 |
| resume | Resume & Review Jurnal | 5000 | 5000 | 10000 |
| soal | Latihan Soal & Tugas Harian | 5000 | 1500 | 10000 |
| it | Tugas IT & Pemrograman Dasar | 20000 | 5000 | 30000 |

## 4. Type check, lint, build

```
npx tsc --noEmit   → bersih (rc=0)
npx eslint         → awalnya 2 error (react-hooks/set-state-in-effect di
                     AdminDashboard: setState sinkron di dalam effect).
                     Diperbaiki dengan memindahkan fetch ke fungsi async
                     bersarang di dalam effect → 0 error, 0 warning.
npm run build      → ✓ Compiled successfully, TypeScript OK.
                     Route: / (ƒ), /lacak (ƒ), /admin (ƒ), /admin/login (ƒ),
                     /api/services, /api/orders, /api/admin/login,
                     /api/admin/logout, /api/admin/orders,
                     /api/admin/orders/[id], /api/admin/services (ƒ semua).
```

Catatan: `next.config.ts` hasil salinan antaraja memakai `cacheComponents: true`
yang **tidak kompatibel** dengan `export const dynamic = "force-dynamic"` —
build gagal di awal. `cacheComponents` dimatikan (dengan komentar penjelas),
build lolos.

## 5. Uji production server (curl)

Server: `npm start -- -p 3100` (port 3100, production build).

| # | Uji | Hasil |
|---|---|---|
| 1 | `GET /` | **200** |
| 2 | `GET /api/services` | **200**, 6 layanan, harga sesuai tabel seed |
| 3 | `POST /api/orders` (valid: Makalah, 10 hal, Normal) | **201**, kode `MRB-Z5VN52`, `estimatedPrice: 37500` (= (10000+2000×10)×1,25 ✓), `waUrl` berisi kode + ringkasan order |
| 4 | `GET /api/orders?code=MRB-Z5VN52` | **200**, status `BARU`, semua detail benar |
| 5 | `GET /api/orders?code=MRB-TIDAKADA` | **404** |
| 6 | `POST /api/orders` (deadline lewat + field pendek) | **400** |
| 7 | `POST /api/admin/login` password salah | **401** |
| 8 | `POST /api/admin/login` password benar (`admin123` dari `.env`) | **200** `{"ok":true}` + cookie `mrbahjoki_admin` httpOnly |
| 9 | `GET /api/admin/orders` tanpa cookie | **401** |
| 10 | `GET /api/admin/orders` dengan cookie | **200**, 1 order, status `BARU` |
| 11 | `PATCH /api/admin/orders/[id]` → `DIKERJAKAN` + catatan | **200**; lacak publik kemudian menunjukkan `DIKERJAKAN` ✓ |
| 12 | `PATCH` status tidak valid (`NGACO`) | **400** |
| 13 | `PUT /api/admin/services` (startingPrice makalah 20000→22000) | **200**; `GET /api/services` publik menunjukkan 22000 ✓, lalu **dikembalikan ke 20000** |
| 14 | `GET /lacak`, `GET /lacak?code=MRB-Z5VN52` | **200** |
| 15 | `GET /admin/login` | **200** |
| 16 | `GET /admin` tanpa cookie | **307** (redirect ke `/admin/login`) |
| 17 | `GET /admin` dengan cookie | **200** |
| 18 | `GET /manifest.webmanifest` | **200** |
| 19 | Konten landing (`GET /`) | Memuat ke-6 layanan + harga (Rp20.000–Rp30.000) |
| 20 | Uji ulang setelah rebuild (lint fix) | `GET /` 200, services 6, `/lacak` 200, `/admin/login` 200, login salah 401 |

Setelah pengujian: order uji `MRB-Z5VN52` **dihapus** dari database lokal,
harga makalah dikembalikan ke Rp20.000. Database lokal kini berisi 6 layanan,
0 order. Server test dimatikan setelah pengujian.

## 6. Yang BELUM diuji / batasan

- **Tampilan di browser/HP sungguhan** — baru dicek via HTTP status + isi HTML/JSON
  dari curl, belum dibuka di Chrome/HP. Interaksi form (kalkulator, submit order,
  dashboard admin) sudah diuji di level API, bukan klik di browser.
- **Deploy Vercel + Supabase belum dilakukan** — butuh akun user (lihat DEPLOY.md).
  `vercel-build` (`prisma generate && prisma db push && next build`) belum
  dijalankan di Vercel.
- **Tidak ada pengiriman WhatsApp nyata** — tombol WhatsApp hanya membuka `wa.me`
  dengan pesan tersusun; tidak ada upload file (hanya link file) dan tidak ada
  pembayaran online (DP manual via transfer/e-wallet).
