# MRBAH Joki — Web Full-Stack Jasa Joki Tugas

Aplikasi web full-stack untuk jasa joki tugas kuliah MRBAH Joki (Pematangsiantar):
landing publik + kalkulator estimasi harga, form order berkode unik, lacak pesanan,
dan dashboard admin.

## Fitur

- **Landing publik (`/`)** — hero, 6 layanan + harga, kalkulator estimasi harga
  gaya struk, cara order, keunggulan, FAQ, form order, footer WhatsApp.
- **Order (`/#order`)** — nama, nomor WA, layanan, judul tugas, deskripsi, deadline,
  link file (opsional), jumlah, kecepatan. Setelah submit: kode unik `MRB-XXXXXX`
  + tombol **Chat Admin via WhatsApp** (pesan berisi kode & ringkasan order).
- **Lacak pesanan (`/lacak`)** — masukkan kode order → status + detail + progres.
- **Admin (`/admin`)** — login password (env `ADMIN_PASSWORD`, sesi JWT HS256 di
  cookie httpOnly). Dashboard: tabel order (filter status + cari kode/nama),
  detail order, ubah status (Baru/Dikerjakan/Selesai/Dibatalkan) + catatan admin,
  kelola layanan (edit harga, aktif/nonaktif).
- **API** — `GET /api/services`, `POST /api/orders`, `GET /api/orders?code=`,
  `POST /api/admin/login`, `GET /api/admin/orders`, `PATCH /api/admin/orders/[id]`,
  `GET/PUT /api/admin/services`.
- **PWA** — manifest + ikon (bisa dipasang di layar utama HP).

## Teknologi

Next.js 16 (App Router) + TypeScript strict + Tailwind CSS 4 + Prisma 7.10.1
(+ `@prisma/adapter-pg`) + PostgreSQL. Satu `DATABASE_URL` untuk dev lokal dan
production Supabase — tidak ada kode khusus Supabase di data layer.

## Harga

Harga di situs ini adalah **harga estimasi standar Pematangsiantar** dari situs
lama (bukan harga resmi yang sudah dikonfirmasi pemilik). Harga final selalu
dikonfirmasi lewat WhatsApp sebelum pengerjaan dimulai. Admin bisa mengubah
harga dari dashboard.

## Instalasi lokal

```bash
# 1. Prasyarat: Node.js 20+, PostgreSQL 16 berjalan di localhost:5432
#    Buat database + user (contoh):
#    createdb mrbahjoki
#    psql -c "CREATE USER mrbahjoki WITH PASSWORD 'mrbahjoki_dev';"
#    psql -c "GRANT ALL PRIVILEGES ON DATABASE mrbahjoki TO mrbahjoki;"

# 2. Install dependensi
npm install

# 3. Konfigurasi
cp .env.example .env
#    Isi DATABASE_URL, ADMIN_PASSWORD, dan SESSION_SECRET
#    (minimal 32 karakter acak):
#    node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# 4. Database + data awal
npx prisma generate
npx prisma db push
npm run db:seed

# 5. Jalankan
npm run dev      # http://localhost:3000
npm run build && npm start   # production
```

### Catatan lingkungan (penting)

- Paket `prisma` harus **7.10.1**. Versi 8 RC **tidak memiliki** perintah
  `generate`/`db push`.
- Engine binary Prisma (`schema-engine`) diunduh oleh postinstall `@prisma/engines`.
  Bila gagal lewat proxy (ECONNRESET), salin manual binary yang sudah ada dari
  proyek antaraja (versi sama):
  ```bash
  cp ~/workspace/antaraja/node_modules/@prisma/engines/schema-engine-debian-openssl-3.0.x \
     node_modules/@prisma/engines/
  chmod +x node_modules/@prisma/engines/schema-engine-debian-openssl-3.0.x
  ```
  Query engine client Prisma 7 berupa WASM yang ikut ter-generate — tidak butuh
  binary native tambahan.

## Deploy

Lihat **DEPLOY.md** (Vercel + Supabase free tier).

## Batasan yang jujur

- **Tidak mengirim pesan WhatsApp nyata.** Tombol WhatsApp membuka `wa.me`
  dengan pesan yang sudah disusun — admin/pelanggan tetap chat manual di aplikasi
  WhatsApp. Menghubungkan WhatsApp Business API butuh akun Meta + template
  yang disetujui.
- **Tidak ada upload file.** Form order hanya menerima *link* file (mis.
  Google Drive) — file tugas tetap dikirim lewat WhatsApp.
- **Tidak ada pembayaran online.** DP 50% dibayar manual (transfer/e-wallet)
  sesuai kesepakatan di WhatsApp.
- Jangan commit file `.env` (sudah ada di `.gitignore`).
