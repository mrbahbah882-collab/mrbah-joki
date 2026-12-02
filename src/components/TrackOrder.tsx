"use client";

import { useState } from "react";
import { formatRupiah, formatTanggal } from "@/lib/pricing";

const STATUS_LABEL: Record<string, { label: string; desc: string; color: string }> = {
  BARU: { label: "Baru masuk", desc: "Order diterima, menunggu konfirmasi admin.", color: "bg-sky-100 text-sky-800" },
  DIKERJAKAN: { label: "Sedang dikerjakan", desc: "Tugasmu sedang dikerjakan. Tunggu kabar selanjutnya.", color: "bg-amber-100 text-amber-800" },
  SELESAI: { label: "Selesai", desc: "File jadi sudah dikirim ke WhatsApp kamu. Cek pesanmu.", color: "bg-green-100 text-green-800" },
  DIBATALKAN: { label: "Dibatalkan", desc: "Order ini dibatalkan. Hubungi admin bila ada yang salah.", color: "bg-red-100 text-red-800" },
};

const STEP_ORDER = ["BARU", "DIKERJAKAN", "SELESAI"];

type Tracked = {
  code: string;
  customerName: string;
  serviceName: string;
  title: string;
  description: string;
  deadline: string;
  fileUrl: string | null;
  quantity: number;
  speed: string;
  estimatedPrice: number;
  status: string;
  createdAt: string;
  updatedAt: string;
};

export default function TrackOrder({ initialCode = "" }: { initialCode?: string }) {
  const [code, setCode] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<Tracked | null>(null);

  async function lookup(e?: React.FormEvent, value?: string) {
    e?.preventDefault();
    const c = (value ?? code).trim().toUpperCase();
    if (!c) return;
    setLoading(true);
    setError("");
    setOrder(null);
    try {
      const res = await fetch(`/api/orders?code=${encodeURIComponent(c)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Order tidak ditemukan.");
      setOrder(data.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Order tidak ditemukan.");
    } finally {
      setLoading(false);
    }
  }

  const stepIndex = order ? STEP_ORDER.indexOf(order.status) : -1;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-2xl font-extrabold text-navy-800">Lacak Pesanan</h1>
      <p className="mt-1 text-slate-600">
        Masukkan kode order yang kamu terima setelah order (contoh: MRB-ABC123).
      </p>
      <form onSubmit={lookup} className="mt-5 flex gap-2">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="MRB-XXXXXX"
          aria-label="Kode order"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono uppercase"
        />
        <button
          type="submit"
          disabled={loading}
          className="shrink-0 rounded-full bg-pink-500 px-5 py-2 font-bold text-white hover:bg-pink-400 disabled:opacity-50"
        >
          {loading ? "Mencari..." : "Lacak"}
        </button>
      </form>
      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
          {error}
        </p>
      )}

      {order && (
        <article className="mt-6 rounded-2xl bg-white p-6 shadow">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-xl font-black text-navy-800">{order.code}</p>
            <span
              className={`rounded-full px-3 py-1 text-sm font-bold ${STATUS_LABEL[order.status]?.color ?? "bg-slate-100"}`}
            >
              {STATUS_LABEL[order.status]?.label ?? order.status}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-600">{STATUS_LABEL[order.status]?.desc}</p>

          {/* Progres */}
          {order.status !== "DIBATALKAN" && (
            <ol className="mt-5 flex items-center gap-0">
              {STEP_ORDER.map((s, i) => (
                <li key={s} className="flex flex-1 items-center last:flex-none">
                  <div className="flex flex-col items-center">
                    <span
                      className={`grid h-8 w-8 place-items-center rounded-full text-sm font-black ${
                        i <= stepIndex ? "bg-navy-800 text-white" : "bg-slate-200 text-slate-500"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span className="mt-1 whitespace-nowrap text-[11px] font-semibold text-slate-600">
                      {STATUS_LABEL[s].label}
                    </span>
                  </div>
                  {i < STEP_ORDER.length - 1 && (
                    <div className={`mx-1 mb-5 h-1 flex-1 rounded ${i < stepIndex ? "bg-navy-800" : "bg-slate-200"}`} />
                  )}
                </li>
              ))}
            </ol>
          )}

          <dl className="mt-5 space-y-2 border-t border-dashed border-slate-300 pt-4 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Nama</dt>
              <dd className="font-semibold">{order.customerName}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Layanan</dt>
              <dd className="font-semibold">{order.serviceName}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Judul tugas</dt>
              <dd className="text-right font-semibold">{order.title}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Deadline</dt>
              <dd className="font-semibold">{formatTanggal(order.deadline)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Estimasi harga</dt>
              <dd className="font-semibold">{formatRupiah(order.estimatedPrice)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Order dibuat</dt>
              <dd className="font-semibold">{formatTanggal(order.createdAt)}</dd>
            </div>
          </dl>
          <p className="mt-4 text-sm text-slate-600">
            <span className="font-bold">Deskripsi:</span> {order.description}
          </p>
          {order.fileUrl && (
            <p className="mt-2 text-sm">
              <a href={order.fileUrl} target="_blank" rel="noreferrer" className="font-semibold text-pink-500 underline">
                Lihat file pendukung
              </a>
            </p>
          )}
          <a
            href={`https://wa.me/6288971393462?text=${encodeURIComponent(`Halo MRBAH Joki, saya mau tanya soal order ${order.code} (${order.title}).`)}`}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-block rounded-full bg-green-600 px-5 py-2 text-sm font-bold text-white hover:bg-green-500"
          >
            💬 Tanya Admin soal order ini
          </a>
        </article>
      )}
    </div>
  );
}
