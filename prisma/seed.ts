// Seed MRBAH Joki: 6 layanan + harga estimasi standar Pematangsiantar.
// Disalin dari situs statis lama (mrbah-joki-site/index.html).
// HARGA INI ADALAH ESTIMASI, bukan harga resmi yang sudah dikonfirmasi pemilik.
// Harga final selalu dikonfirmasi lewat WhatsApp sebelum pengerjaan dimulai.
import { prisma } from "../src/lib/prisma";

const SERVICES = [
  {
    slug: "makalah",
    name: "Makalah & Esai",
    description:
      "Makalah lengkap dengan pendahuluan, isi, penutup, dan daftar pustaka. Esai argumentatif maupun reflektif, rapi sesuai format kampus.",
    basePrice: 10000,
    perUnitPrice: 2000,
    unit: "halaman",
    defaultQty: 10,
    maxQty: 50,
    startingPrice: 20000,
    sortOrder: 1,
  },
  {
    slug: "ppt",
    name: "PPT Presentasi",
    description:
      "Slide presentasi yang enak dilihat dan gampang kamu bawakan — sudah termasuk poin-poin bicara di catatan slide kalau diminta.",
    basePrice: 8000,
    perUnitPrice: 1200,
    unit: "slide",
    defaultQty: 12,
    maxQty: 40,
    startingPrice: 15000,
    sortOrder: 2,
  },
  {
    slug: "laporan",
    name: "Laporan",
    description:
      "Laporan praktikum, observasi, kunjungan, sampai laporan magang — lengkap dengan tabel, lampiran, dan format yang diminta dosen.",
    basePrice: 15000,
    perUnitPrice: 2500,
    unit: "halaman",
    defaultQty: 12,
    maxQty: 60,
    startingPrice: 25000,
    sortOrder: 3,
  },
  {
    slug: "resume",
    name: "Resume & Review Jurnal",
    description:
      "Ringkasan jurnal nasional maupun internasional, review artikel, dan rangkuman materi — inti sarinya jelas, tidak asal copy-paste.",
    basePrice: 5000,
    perUnitPrice: 5000,
    unit: "jurnal",
    defaultQty: 2,
    maxQty: 15,
    startingPrice: 10000,
    sortOrder: 4,
  },
  {
    slug: "soal",
    name: "Latihan Soal & Tugas Harian",
    description:
      "Soal hitungan dan teori: statistik, akuntansi dasar, matematika, dan tugas harian lainnya — dikerjakan dengan langkah-langkahnya.",
    basePrice: 5000,
    perUnitPrice: 1500,
    unit: "soal",
    defaultQty: 10,
    maxQty: 60,
    startingPrice: 10000,
    sortOrder: 5,
  },
  {
    slug: "it",
    name: "Tugas IT & Pemrograman Dasar",
    description:
      "Tugas coding dasar, jaringan komputer, Microsoft Office, sampai pembuatan website sederhana untuk tugas kuliah.",
    basePrice: 20000,
    perUnitPrice: 5000,
    unit: "soal / fitur",
    defaultQty: 3,
    maxQty: 20,
    startingPrice: 30000,
    sortOrder: 6,
  },
];

async function main() {
  for (const s of SERVICES) {
    await prisma.service.upsert({
      where: { slug: s.slug },
      update: {
        name: s.name,
        description: s.description,
        basePrice: s.basePrice,
        perUnitPrice: s.perUnitPrice,
        unit: s.unit,
        defaultQty: s.defaultQty,
        maxQty: s.maxQty,
        startingPrice: s.startingPrice,
        sortOrder: s.sortOrder,
        active: true,
      },
      create: s,
    });
  }
  console.log(`Seed selesai: ${SERVICES.length} layanan.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
