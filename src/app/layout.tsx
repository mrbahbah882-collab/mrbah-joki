import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "MRBAH Joki — Jasa Joki Tugas Mahasiswa",
  description:
    "Jasa bantu pengerjaan tugas umum mahasiswa — makalah, PPT, laporan, resume jurnal, sampai tugas IT. Harga jelas dari awal, dikerjakan rapi, selesai sebelum deadline.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icon-192.png",
    apple: "/icon-180.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#13285e",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="min-h-screen">
        <header className="sticky top-0 z-40 bg-navy-800 text-white shadow">
          <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
            <Link href="/" className="flex items-center gap-2 font-extrabold tracking-tight">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-pink-500 text-lg">✓</span>
              MRBAH Joki
            </Link>
            <div className="hidden items-center gap-5 text-sm font-medium md:flex">
              <Link href="/#layanan" className="hover:text-pink-300">Layanan</Link>
              <Link href="/#harga" className="hover:text-pink-300">Harga</Link>
              <Link href="/#cara-order" className="hover:text-pink-300">Cara Order</Link>
              <Link href="/#faq" className="hover:text-pink-300">FAQ</Link>
              <Link href="/lacak" className="hover:text-pink-300">Lacak Pesanan</Link>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/lacak"
                className="rounded-full border border-white/40 px-3 py-1.5 text-sm font-semibold hover:bg-white/10 md:hidden"
              >
                Lacak
              </Link>
              <Link
                href="/#order"
                className="rounded-full bg-pink-500 px-4 py-2 text-sm font-bold shadow hover:bg-pink-400"
              >
                Order Sekarang
              </Link>
            </div>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="bg-navy-950 text-white">
          <div className="mx-auto max-w-6xl px-4 py-8 text-sm">
            <p className="font-bold">MRBAH Joki — Jasa Joki Tugas Mahasiswa</p>
            <p className="mt-1 text-white/70">
              Harga di situs ini adalah estimasi standar Pematangsiantar. Harga final selalu
              dikonfirmasi lewat WhatsApp sebelum pengerjaan dimulai.
            </p>
            <p className="mt-3">
              Order &amp; tanya-tanya:{" "}
              <a
                className="font-semibold text-pink-300 underline"
                href="https://wa.me/6288971393462"
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp 0889-7139-3462
              </a>
            </p>
            <p className="mt-3 text-white/50">
              <Link href="/admin/login" className="underline">Login Admin</Link>
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
