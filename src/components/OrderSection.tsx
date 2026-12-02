"use client";

import { useMemo, useState } from "react";
import {
  estimatePrice,
  formatRupiah,
  formatTanggal,
  SPEEDS,
  SPEED_KEYS,
  type SpeedKey,
} from "@/lib/pricing";

export type ServiceOption = {
  id: string;
  slug: string;
  name: string;
  basePrice: number;
  perUnitPrice: number;
  unit: string;
  defaultQty: number;
  maxQty: number;
  startingPrice: number;
};

type Confirmation = {
  code: string;
  estimatedPrice: number;
  waUrl: string;
};

export default function OrderSection({ services }: { services: ServiceOption[] }) {
  const [serviceId, setServiceId] = useState(services[0]?.id ?? "");
  const [qty, setQty] = useState(services[0]?.defaultQty ?? 10);
  const [speed, setSpeed] = useState<SpeedKey>("santai");

  const [nama, setNama] = useState("");
  const [wa, setWa] = useState("");
  const [judul, setJudul] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [deadline, setDeadline] = useState("");
  const [fileUrl, setFileUrl] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<Confirmation | null>(null);

  const service = useMemo(
    () => services.find((s) => s.id === serviceId) ?? services[0],
    [services, serviceId],
  );

  const calc = useMemo(() => {
    if (!service) return null;
    const subtotal = service.basePrice + service.perUnitPrice * qty;
    const total = estimatePrice(service.basePrice, service.perUnitPrice, qty, speed);
    return { subtotal, total, speedAdd: total - subtotal, unitCost: service.perUnitPrice * qty };
  }, [service, qty, speed]);

  function pickService(id: string) {
    setServiceId(id);
    const s = services.find((x) => x.id === id);
    if (s) setQty(s.defaultQty);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!service) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: nama,
          waNumber: wa,
          serviceId: service.id,
          title: judul,
          description: deskripsi,
          deadline,
          fileUrl: fileUrl || undefined,
          quantity: qty,
          speed,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Gagal mengirim order.");
      setDone({ code: data.code, estimatedPrice: data.estimatedPrice, waUrl: data.waUrl });
      window.scrollTo({ top: document.getElementById("order")?.offsetTop ?? 0, behavior: "smooth" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengirim order.");
    } finally {
      setSubmitting(false);
    }
  }

  if (services.length === 0) {
    return (
      <p className="rounded-xl bg-white p-6 text-center text-slate-600">
        Layanan belum tersedia. Coba lagi nanti.
      </p>
    );
  }

  if (done && service) {
    return (
      <div className="rounded-2xl bg-white p-6 shadow sm:p-8" id="order">
        <p className="text-center text-5xl">🎉</p>
        <h2 className="mt-3 text-center text-2xl font-extrabold text-navy-800">Order kamu diterima!</h2>
        <p className="mt-2 text-center text-slate-600">
          Simpan kode ini buat lacak pesananmu. Lalu chat admin lewat WhatsApp supaya
          harga final dikonfirmasi dan pengerjaan bisa langsung dimulai.
        </p>
        <div className="mx-auto mt-5 max-w-sm rounded-xl border-2 border-dashed border-navy-800 bg-cream p-5 text-center">
          <p className="text-xs font-bold tracking-widest text-slate-500">KODE ORDER</p>
          <p className="mt-1 text-4xl font-black tracking-wider text-navy-800">{done.code}</p>
          <p className="mt-2 text-sm text-slate-600">
            {service.name} · Estimasi {formatRupiah(done.estimatedPrice)}
          </p>
        </div>
        <div className="mt-5 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <a
            href={done.waUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-green-600 px-6 py-3 font-bold text-white shadow hover:bg-green-500"
          >
            💬 Chat Admin via WhatsApp
          </a>
          <a
            href={`/lacak?code=${done.code}`}
            className="rounded-full border-2 border-navy-800 px-6 py-3 font-bold text-navy-800 hover:bg-navy-100"
          >
            Lacak Pesanan
          </a>
        </div>
        <button
          type="button"
          onClick={() => {
            setDone(null);
            setJudul("");
            setDeskripsi("");
          }}
          className="mx-auto mt-4 block text-sm font-semibold text-slate-500 underline"
        >
          Buat order lain
        </button>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2" id="order">
      {/* Kalkulator estimasi */}
      <section className="rounded-2xl bg-white p-6 shadow" aria-label="Kalkulator estimasi harga">
        <h2 className="text-xl font-extrabold text-navy-800">Hitung sendiri estimasi harganya</h2>
        <p className="mt-1 text-sm text-slate-600">
          Geser dan pilih sesuai tugasmu — struk estimasi di bawah langsung berubah. Harga final
          dikonfirmasi lagi lewat WhatsApp sebelum pengerjaan dimulai.
        </p>

        <label className="mt-5 block text-sm font-bold" htmlFor="calcJenis">
          Jenis tugas
        </label>
        <select
          id="calcJenis"
          value={serviceId}
          onChange={(e) => pickService(e.target.value)}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
        >
          {services.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>

        {service && (
          <>
            <label className="mt-4 block text-sm font-bold" htmlFor="calcJumlah">
              Jumlah {service.unit} — {qty} {service.unit}
            </label>
            <input
              id="calcJumlah"
              type="range"
              min={1}
              max={service.maxQty}
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
              className="mt-1 w-full accent-pink-500"
            />
            <div className="mt-4 grid grid-cols-4 gap-2">
              {SPEED_KEYS.map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setSpeed(k)}
                  aria-pressed={speed === k}
                  className={`rounded-xl border-2 px-2 py-2 text-sm font-bold ${
                    speed === k
                      ? "border-pink-500 bg-pink-500 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:border-pink-300"
                  }`}
                >
                  {SPEEDS[k].label}
                  <span className="block text-[11px] font-normal opacity-80">{SPEEDS[k].note}</span>
                </button>
              ))}
            </div>

            {calc && (
              <div className="mt-5 rounded-xl bg-cream p-4 shadow-inner">
                <p className="text-center text-xs font-black tracking-widest text-navy-800">
                  MRBAH JOKI — STRUK ESTIMASI HARGA
                </p>
                <div className="mt-3 space-y-1 border-t border-dashed border-slate-300 pt-3 text-sm">
                  <div className="flex justify-between">
                    <span>{service.name} (dasar)</span>
                    <span>{formatRupiah(service.basePrice)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>
                      {qty} {service.unit} × {formatRupiah(service.perUnitPrice)}
                    </span>
                    <span>{formatRupiah(calc.unitCost)}</span>
                  </div>
                  <div className="flex justify-between font-semibold">
                    <span>Subtotal</span>
                    <span>{formatRupiah(calc.subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>
                      Kecepatan: {SPEEDS[speed].label} (×{String(SPEEDS[speed].mult).replace(".", ",")})
                    </span>
                    <span>+{formatRupiah(calc.speedAdd)}</span>
                  </div>
                  <div className="flex justify-between border-t border-dashed border-slate-300 pt-2 text-lg font-black text-navy-800">
                    <span>ESTIMASI</span>
                    <span>{formatRupiah(calc.total)}</span>
                  </div>
                </div>
                <p className="mt-3 text-center text-xs text-slate-500">
                  Estimasi awal, bukan harga mati. Harga final menyesuaikan kesulitan &amp; format
                  dari dosen, dan selalu dikonfirmasi dulu sebelum mulai — tidak ada biaya siluman.
                </p>
              </div>
            )}
          </>
        )}
      </section>

      {/* Form order */}
      <section className="rounded-2xl bg-white p-6 shadow" aria-label="Form order">
        <h2 className="text-xl font-extrabold text-navy-800">Order tugasmu</h2>
        <p className="mt-1 text-sm text-slate-600">
          Isi detail tugasnya — setelah dikirim kamu dapat kode order dan langsung bisa chat admin.
        </p>
        <form onSubmit={submit} className="mt-5 space-y-4">
          <div>
            <label className="text-sm font-bold" htmlFor="fNama">
              Nama kamu *
            </label>
            <input
              id="fNama"
              required
              minLength={2}
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Nama lengkap"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="text-sm font-bold" htmlFor="fWa">
              Nomor WhatsApp *
            </label>
            <input
              id="fWa"
              required
              inputMode="tel"
              value={wa}
              onChange={(e) => setWa(e.target.value)}
              placeholder="08xxxxxxxxxx"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="text-sm font-bold" htmlFor="fJudul">
              Judul tugas *
            </label>
            <input
              id="fJudul"
              required
              minLength={3}
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              placeholder="cth: Makalah Pancasila — Bab 1-3"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="text-sm font-bold" htmlFor="fDetail">
              Deskripsi / detail tugas *
            </label>
            <textarea
              id="fDetail"
              required
              minLength={3}
              rows={4}
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              placeholder="Mata kuliah, jumlah halaman/slide, format yang diminta dosen, dll."
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-bold" htmlFor="fDeadline">
                Deadline *
              </label>
              <input
                id="fDeadline"
                required
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="text-sm font-bold" htmlFor="fQty">
                Jumlah {service?.unit ?? "unit"}
              </label>
              <input
                id="fQty"
                type="number"
                min={1}
                max={service?.maxQty ?? 60}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-bold" htmlFor="fFile">
              Link file (opsional)
            </label>
            <input
              id="fFile"
              type="url"
              value={fileUrl}
              onChange={(e) => setFileUrl(e.target.value)}
              placeholder="https://drive.google.com/... (soal, template, rubrik)"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <p className="text-sm text-slate-600">
            Layanan: <strong>{service?.name}</strong> · Kecepatan:{" "}
            <strong>{SPEEDS[speed].label}</strong> · Estimasi:{" "}
            <strong className="text-navy-800">
              {calc ? formatRupiah(calc.total) : "—"}
            </strong>
          </p>
          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-pink-500 py-3 font-bold text-white shadow hover:bg-pink-400 disabled:opacity-50"
          >
            {submitting ? "Mengirim..." : "Kirim Order"}
          </button>
          <p className="text-center text-xs text-slate-500">
            Dengan mengirim order, kamu menyetujui harga final dikonfirmasi dulu lewat WhatsApp.
            Deadline: {deadline ? formatTanggal(new Date(`${deadline}T00:00:00+07:00`)) : "—"}
          </p>
        </form>
      </section>
    </div>
  );
}
