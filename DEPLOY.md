# Deploy MRBAH Joki — Vercel (gratis) + Supabase PostgreSQL (gratis)

Panduan ini menghasilkan link publik yang bisa dibuka dari HP/laptop mana pun.
Tidak ada biaya selama masih di free tier — tapi cek sendiri batasnya sebelum
dipakai ramai-ramai (lihat "Biaya & batas" di bawah).

## 0. Yang perlu disiapkan (akun milik Anda)

1. **Supabase** — akun di https://supabase.com (daftar pakai email/GitHub).
   Buat project baru:
   - Name: `mrbah-joki`
   - Database password: simpan baik-baik (dipakai di connection string).
   - Region: **Singapore** (paling dekat dari Indonesia).
   - Tunggu ±1–2 menit sampai project jadi.
2. **Vercel** — akun di https://vercel.com (daftar pakai GitHub/Google/email).
3. **GitHub (opsional tapi disarankan)** — untuk menghubungkan repo ke Vercel
   supaya tiap update kode otomatis ter-deploy.

> Jangan kirim password atau connection string lewat chat biasa. Isi sendiri
> langsung di dashboard Vercel (Project → Settings → Environment Variables).

## 1. Ambil connection string Supabase (pooler)

Di dashboard Supabase → Project Settings → Database → **Connection string**
→ pilih tab **URI** dan mode **Transaction pooler** (port **6543**):

```
postgresql://postgres.<project-ref>:<database-password>@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?sslmode=require&pgbouncer=true
```

- `<project-ref>` adalah kode project Anda (terlihat di URL dashboard
  `https://supabase.com/dashboard/project/<project-ref>`).
- **Jangan** pakai URL port 5432 (Session/direct) sebagai `DATABASE_URL` di
  Vercel — koneksi direct cepat habis di serverless.
- Password database adalah password yang Anda buat saat membuat project,
  **bukan** password login akun Supabase.

## 2. Deploy ke Vercel

### Cara A — lewat dashboard (paling mudah)

1. Push repo ini ke GitHub (repo privat boleh).
2. Di Vercel → Add New → Project → Import repositori ini.
3. Framework Preset: **Next.js** (otomatis terdeteksi).
4. Build Command: biarkan default — proyek ini memakai
   `vercel-build` (`prisma generate && prisma db push && next build`),
   jadi skema database dibuat otomatis saat deploy pertama.
5. Isi Environment Variables (semuanya wajib, untuk Production):
   - `DATABASE_URL` = connection string pooler dari langkah 1.
   - `ADMIN_PASSWORD` = password login admin (pilih yang kuat, simpan baik-baik).
   - `SESSION_SECRET` = string acak minimal 32 karakter. Generate:
     `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
   - `NEXT_PUBLIC_WA_NUMBER` = `6288971393462`
6. Klik **Deploy**. Tunggu sampai selesai → Vercel memberi URL
   `https://mrbah-joki-xxx.vercel.app`.

### Cara B — lewat CLI (dari mesin ini, bila sudah login)

```bash
cd mrbah-joki-fullstack
npx vercel login        # ikuti tautan otorisasi di browser
npx vercel --prod       # jawab pertanyaan project; atur env dengan:
npx vercel env add DATABASE_URL production
npx vercel env add ADMIN_PASSWORD production
npx vercel env add SESSION_SECRET production
npx vercel env add NEXT_PUBLIC_WA_NUMBER production
# ... lalu deploy ulang:
npx vercel --prod
```

## 3. Isi data layanan (seed) ke database Supabase

Sekali saja, dari mesin mana pun yang punya Node + file proyek ini:

```bash
cd mrbah-joki-fullstack
DATABASE_URL="postgresql://postgres.<ref>:<password>@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?sslmode=require&pgbouncer=true" npm run db:seed
```

Seed membuat 6 layanan + harga estimasi. (Deploy pertama sudah membuat tabel
lewat `prisma db push` di `vercel-build`.)

## 4. Verifikasi link publik

1. Buka URL Vercel → landing MRBAH Joki muncul dengan 6 layanan.
2. Isi form order → dapat kode `MRB-XXXXXX` + tombol WhatsApp.
3. Buka `/lacak?code=MRB-XXXXXX` → status "Baru masuk" tampil.
4. Buka `/admin/login` → login dengan `ADMIN_PASSWORD` → order tadi ada di tabel.
5. Ubah status ke "Dikerjakan" → buka `/lacak` lagi → status berubah.

## 5. Bila deploy gagal

- **Prisma engine / `db push` gagal:** pastikan `DATABASE_URL` memakai
  pooler 6543 + `sslmode=require`. Cek log build Vercel baris `prisma`.
  Di Vercel, binary engine diunduh saat `npm install` — biasanya berhasil
  karena tidak lewat proxy VM ini.
- **`SESSION_SECRET` / `ADMIN_PASSWORD` error:** secret kurang dari 32 karakter
  atau env belum ditambahkan untuk environment **Production** (bukan Preview
  saja), lalu **Redeploy**.
- **Login admin gagal setelah deploy:** kemungkinan `ADMIN_PASSWORD` di Vercel
  berbeda dengan yang dicoba, atau seed belum dijalankan (langkah 3).
- **Halaman 500 / `DATABASE_URL belum dikonfigurasi`:** env var belum
  ditambahkan untuk Production, lalu **Redeploy**.

## Biaya & batas (cek sebelum dipakai luas)

- **Vercel Hobby (gratis):** 100 GB bandwidth/bulan, build 100 jam/bulan,
  serverless function 100 GB-jam/bulan. Cukup untuk MVP.
- **Supabase Free:** 500 MB database, 2 GB bandwidth/bulan, project
  **dijeda (pause) setelah 7 hari tidak aktif** — buka dashboard untuk
  mengaktifkan lagi. Bila project terjeda, aplikasi menampilkan error DB.

## Catatan

- Aplikasi **tidak mengirim pesan WhatsApp nyata** — tombol WhatsApp hanya
  membuka `wa.me` dengan pesan tersusun. WhatsApp Business API butuh akun
  Meta + template disetujui (di luar cakupan ini).
- Jangan commit file `.env` (sudah ada di `.gitignore`). Secret hanya
  tinggal di Environment Variables Vercel.
- Database lokal VM (PostgreSQL `mrbahjoki` di localhost:5432) **tidak**
  dipakai oleh deployment Vercel — database yang dipakai adalah Supabase.
