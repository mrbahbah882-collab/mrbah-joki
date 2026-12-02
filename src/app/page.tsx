import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatRupiah } from "@/lib/pricing";
import OrderSection, { type ServiceOption } from "@/components/OrderSection";

export const dynamic = "force-dynamic";

const LANGKAH = [
  {
    n: 1,
    judul: "Kirim detail tugas",
    isi: "Isi form order di bawah: jenis tugas, mata kuliah, deadline, dan link file pendukung (foto soal, template, atau rubrik dari dosen).",
  },
  {
    n: 2,
    judul: "Terima estimasi & DP",
    isi: "Kamu terima rincian harga final lewat WhatsApp. Setuju? Bayar DP 50% lewat transfer atau e-wallet, pengerjaan langsung dimulai.",
  },
  {
    n: 3,
    judul: "Pengerjaan + update",
    isi: "Tugas dikerjakan sesuai format kampusmu. Kamu dapat kabar progresnya — lacak terus lewat kode order, jadi tidak was-was menunggu.",
  },
  {
    n: 4,
    judul: "File dikirim, lunas",
    isi: "File jadi dikirim dalam format Word/PDF/PPT sesuai permintaan. Pelunasan setelah file diterima, revisi minor gratis.",
  },
];

const KEUNGGULAN = [
  { judul: "Harga transparan dari awal", isi: "Ada kalkulator estimasi dan konfirmasi harga final sebelum mulai. Tidak ada biaya tambahan diam-diam di tengah jalan." },
  { judul: "Deadline mepet tetap dibantu", isi: "Pilihan pengerjaan express sampai kilat hari yang sama untuk tugas yang baru ingat semalam sebelum dikumpul." },
  { judul: "Format rapi sesuai kampus", isi: "Ikuti template, margin, dan gaya sitasi yang diminta dosenmu — tinggal kirim contohnya saja." },
  { judul: "Revisi minor gratis", isi: "Ada yang kurang pas? Perbaikan kecil seperti salah ketik, tambah paragraf, atau ubah format tidak dikenai biaya lagi." },
  { judul: "Privasi terjaga", isi: "Nama, NIM, dan file tugasmu hanya dipakai untuk pengerjaan — tidak disebar dan tidak disimpan untuk hal lain." },
  { judul: "Dikerjakan sesuai brief", isi: "Isi tugas mengikuti arahan dan materi yang kamu kirim, bukan hasil asal jadi yang tidak nyambung dengan perkuliahanmu." },
];

const FAQ = [
  {
    q: "Berapa lama pengerjaannya?",
    a: "Tergantung jenis dan jumlah halaman. Tugas harian dan resume biasanya selesai 1 hari, makalah dan laporan 2–3 hari. Butuh lebih cepat? Ada pilihan express (besok jadi) dan kilat (hari yang sama) dengan tambahan biaya sesuai kalkulator di atas.",
  },
  {
    q: "Bagaimana sistem pembayarannya?",
    a: "DP 50% di awal lewat transfer bank atau e-wallet, sisanya dilunasi setelah file jadi dikirim ke kamu. Harga final selalu dikonfirmasi dulu sebelum DP — jadi tidak ada kejutan biaya.",
  },
  {
    q: "Kalau hasilnya perlu revisi bagaimana?",
    a: "Revisi minor gratis — misalnya perbaikan typo, penambahan sedikit materi, atau penyesuaian format. Revisi besar seperti ganti topik atau tambah banyak halaman akan didiskusikan dulu biayanya.",
  },
  {
    q: "File dikirim dalam format apa?",
    a: "Mengikuti permintaanmu: Word (.docx), PDF, atau PowerPoint (.pptx). Kalau dosenmu punya template khusus, kirimkan saja templatenya, nanti dikerjakan di atas template itu.",
  },
  {
    q: "Apakah data dan identitas saya aman?",
    a: "Aman. Nama, NIM, dan file yang kamu kirim hanya digunakan untuk mengerjakan tugasmu dan tidak dibagikan ke siapa pun.",
  },
];

export default async function HomePage() {
  const services = await prisma.service.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      slug: true,
      name: true,
      description: true,
      basePrice: true,
      perUnitPrice: true,
      unit: true,
      defaultQty: true,
      maxQty: true,
      startingPrice: true,
    },
  });
  const options: ServiceOption[] = services;

  return (
    <div>
      {/* Hero */}
      <section className="bg-navy-800 text-white">
        <div className="mx-auto max-w-6xl px-4 py-14 text-center sm:py-20">
          <h1 className="mx-auto max-w-3xl text-3xl font-black leading-tight sm:text-5xl">
            Deadline mepet, tugas numpuk? Biar MRBAH Joki yang beresin.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-white/80 sm:text-lg">
            Jasa bantu pengerjaan tugas umum mahasiswa — makalah, PPT, laporan, resume jurnal,
            sampai tugas IT. Harga jelas dari awal, dikerjakan rapi, dan selesai sebelum deadline kamu.
          </p>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href="https://wa.me/6288971393462?text=Halo%20MRBAH%20Joki%2C%20saya%20mau%20tanya-tanya%20dulu%20soal%20joki%20tugas."
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-green-600 px-6 py-3 font-bold text-white shadow hover:bg-green-500"
            >
              💬 Order via WhatsApp
            </a>
            <a
              href="#harga"
              className="rounded-full border-2 border-white/60 px-6 py-3 font-bold hover:bg-white/10"
            >
              Cek Estimasi Harga
            </a>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-white/80">
            <span>✓ Bisa kilat, hari yang sama</span>
            <span>✓ Revisi minor gratis</span>
            <span>✓ Data &amp; file kamu aman</span>
          </div>
        </div>
      </section>

      {/* Layanan */}
      <section id="layanan" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12">
        <h2 className="text-2xl font-extrabold text-navy-800">Tugas apa saja yang bisa dibantu?</h2>
        <p className="mt-1 text-slate-600">
          Hampir semua tugas umum mahasiswa. Harga di bawah adalah harga mulai dari — tarif wajar
          standar Pematangsiantar, bukan harga kota besar. Harga final dihitung dari jumlah halaman,
          tingkat kesulitan, dan deadline.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <article key={s.id} className="rounded-2xl bg-white p-5 shadow">
              <p className="text-sm font-black text-pink-500">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-1 text-lg font-extrabold text-navy-800">{s.name}</h3>
              <p className="mt-1 text-sm text-slate-600">{s.description}</p>
              <p className="mt-3 text-xs text-slate-500">mulai dari</p>
              <p className="text-xl font-black text-navy-800">{formatRupiah(s.startingPrice)}</p>
              <a
                href="#order"
                className="mt-3 inline-block rounded-full bg-navy-800 px-4 py-2 text-sm font-bold text-white hover:bg-navy-700"
              >
                Order {s.name.split(" ")[0]}
              </a>
            </article>
          ))}
        </div>
        <p className="mt-4 text-sm text-slate-600">
          Tugasmu tidak ada di daftar? Tenang — kirim saja detailnya lewat WhatsApp, nanti dicek
          dulu bisa dibantu atau tidak, gratis.
        </p>
      </section>

      {/* Kalkulator + form order */}
      <section id="harga" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-12">
        <OrderSection services={options} />
      </section>

      {/* Cara order */}
      <section id="cara-order" className="bg-white py-12">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-2xl font-extrabold text-navy-800">Cara ordernya gampang</h2>
          <p className="mt-1 text-slate-600">
            Empat langkah, semua lewat WhatsApp. Kamu tinggal kirim detail tugasnya, sisanya diurus.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {LANGKAH.map((l) => (
              <article key={l.n} className="rounded-2xl border border-slate-200 p-5">
                <p className="grid h-10 w-10 place-items-center rounded-full bg-navy-800 text-lg font-black text-white">
                  {l.n}
                </p>
                <h3 className="mt-3 font-extrabold text-navy-800">{l.judul}</h3>
                <p className="mt-1 text-sm text-slate-600">{l.isi}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Keunggulan */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-2xl font-extrabold text-navy-800">Kenapa order di MRBAH Joki?</h2>
        <p className="mt-1 text-slate-600">
          Karena yang kamu butuhkan bukan sekadar file jadi — tapi file yang benar, tepat waktu,
          dan tanpa drama.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {KEUNGGULAN.map((k) => (
            <article key={k.judul} className="rounded-2xl bg-white p-5 shadow">
              <p className="text-xl text-green-600">✓</p>
              <h3 className="mt-1 font-extrabold text-navy-800">{k.judul}</h3>
              <p className="mt-1 text-sm text-slate-600">{k.isi}</p>
            </article>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-14">
        <h2 className="text-2xl font-extrabold text-navy-800">Sering ditanyakan</h2>
        <p className="mt-1 text-slate-600">
          Kalau pertanyaanmu belum ada di sini, tanya langsung lewat WhatsApp — fast response.
        </p>
        <div className="mt-6 space-y-3">
          {FAQ.map((f) => (
            <details key={f.q} className="rounded-2xl bg-white p-5 shadow">
              <summary className="cursor-pointer font-bold text-navy-800">{f.q}</summary>
              <p className="mt-2 text-sm text-slate-600">{f.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-center text-sm text-slate-600">
          Sudah punya kode order?{" "}
          <Link href="/lacak" className="font-bold text-pink-500 underline">
            Lacak pesananmu di sini
          </Link>
        </p>
      </section>
    </div>
  );
}
