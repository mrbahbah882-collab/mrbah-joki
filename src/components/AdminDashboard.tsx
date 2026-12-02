"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { formatRupiah, formatTanggal } from "@/lib/pricing";

type OrderRow = {
  id: string;
  code: string;
  customerName: string;
  waNumber: string;
  serviceName: string;
  title: string;
  description: string;
  deadline: string;
  fileUrl: string | null;
  quantity: number;
  speed: string;
  estimatedPrice: number;
  status: string;
  adminNote: string | null;
  createdAt: string;
  updatedAt: string;
};

type ServiceRow = {
  id: string;
  slug: string;
  name: string;
  description: string;
  basePrice: number;
  perUnitPrice: number;
  unit: string;
  startingPrice: number;
  active: boolean;
};

const STATUS = ["", "BARU", "DIKERJAKAN", "SELESAI", "DIBATALKAN"] as const;
const STATUS_LABEL: Record<string, string> = {
  BARU: "Baru",
  DIKERJAKAN: "Dikerjakan",
  SELESAI: "Selesai",
  DIBATALKAN: "Dibatalkan",
};

export default function AdminDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState<"orders" | "services">("orders");
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<OrderRow | null>(null);
  const [newStatus, setNewStatus] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");

  // Muat order tiap kali filter berubah. Fetch dilakukan di dalam effect
  // (setState hanya terjadi setelah await, bukan sinkron di badan effect).
  useEffect(() => {
    let ignore = false;
    async function run() {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams();
        if (statusFilter) params.set("status", statusFilter);
        if (q.trim()) params.set("q", q.trim());
        const res = await fetch(`/api/admin/orders?${params.toString()}`);
        const data = await res.json();
        if (ignore) return;
        if (res.status === 401) {
          router.push("/admin/login");
          return;
        }
        if (!res.ok) throw new Error(data.error ?? "Gagal memuat order.");
        setOrders(data.orders);
      } catch (err) {
        if (!ignore) setError(err instanceof Error ? err.message : "Gagal memuat order.");
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    run();
    return () => {
      ignore = true;
    };
  }, [statusFilter, q, router]);

  // Ambil daftar layanan (tanpa setState — dipakai effect & event handler).
  const fetchServices = useCallback(async (): Promise<ServiceRow[] | null> => {
    try {
      const res = await fetch("/api/admin/services");
      const data = await res.json();
      if (res.status === 401) {
        router.push("/admin/login");
        return null;
      }
      return res.ok ? (data.services as ServiceRow[]) : null;
    } catch {
      return null;
    }
  }, [router]);

  useEffect(() => {
    if (tab !== "services") return;
    let ignore = false;
    async function run() {
      const list = await fetchServices();
      if (!ignore && list) setServices(list);
    }
    run();
    return () => {
      ignore = true;
    };
  }, [tab, router, fetchServices]);


  function openDetail(o: OrderRow) {
    setSelected(o);
    setNewStatus(o.status);
    setNote(o.adminNote ?? "");
    setSaveMsg("");
  }

  async function saveDetail() {
    if (!selected) return;
    setSaving(true);
    setSaveMsg("");
    try {
      const res = await fetch(`/api/admin/orders/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus, adminNote: note || null }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Gagal menyimpan.");
      setSaveMsg("Tersimpan.");
      setOrders((prev) =>
        prev.map((o) =>
          o.id === selected.id ? { ...o, status: newStatus, adminNote: note || null } : o,
        ),
      );
      setSelected((prev) => (prev ? { ...prev, status: newStatus, adminNote: note || null } : prev));
    } catch (err) {
      setSaveMsg(err instanceof Error ? err.message : "Gagal menyimpan.");
    } finally {
      setSaving(false);
    }
  }

  async function saveService(s: ServiceRow) {
    const res = await fetch("/api/admin/services", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: s.id,
        basePrice: s.basePrice,
        perUnitPrice: s.perUnitPrice,
        startingPrice: s.startingPrice,
        active: s.active,
      }),
    });
    if (!res.ok) {
      const data = await res.json();
      alert(data.error ?? "Gagal menyimpan layanan.");
      return;
    }
    const list = await fetchServices();
    if (list) setServices(list);
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const counts = {
    BARU: orders.filter((o) => o.status === "BARU").length,
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-navy-800">Dashboard Admin</h1>
        <button
          onClick={logout}
          className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-bold hover:bg-slate-100"
        >
          Keluar
        </button>
      </div>

      <div className="mt-5 flex gap-2">
        <button
          onClick={() => setTab("orders")}
          aria-pressed={tab === "orders"}
          className={`rounded-full px-4 py-2 text-sm font-bold ${tab === "orders" ? "bg-navy-800 text-white" : "bg-white text-slate-700"}`}
        >
          Order {counts.BARU > 0 ? `(${counts.BARU} baru)` : ""}
        </button>
        <button
          onClick={() => setTab("services")}
          aria-pressed={tab === "services"}
          className={`rounded-full px-4 py-2 text-sm font-bold ${tab === "services" ? "bg-navy-800 text-white" : "bg-white text-slate-700"}`}
        >
          Layanan &amp; Harga
        </button>
      </div>

      {tab === "orders" && (
        <section className="mt-5">
          <div className="flex flex-col gap-2 sm:flex-row">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter status"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2"
            >
              {STATUS.map((s) => (
                <option key={s} value={s}>
                  {s === "" ? "Semua status" : STATUS_LABEL[s]}
                </option>
              ))}
            </select>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari kode (MRB-...) atau nama..."
              aria-label="Cari order"
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>

          {error && (
            <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
              {error}
            </p>
          )}
          {loading ? (
            <p className="mt-4 text-slate-600">Memuat order...</p>
          ) : orders.length === 0 ? (
            <p className="mt-4 rounded-2xl bg-white p-6 text-center text-slate-600 shadow">
              Belum ada order yang cocok.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto rounded-2xl bg-white shadow">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="bg-navy-800 text-white">
                  <tr>
                    <th className="px-4 py-3">Kode</th>
                    <th className="px-4 py-3">Pelanggan</th>
                    <th className="px-4 py-3">Tugas</th>
                    <th className="px-4 py-3">Deadline</th>
                    <th className="px-4 py-3">Estimasi</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr
                      key={o.id}
                      onClick={() => openDetail(o)}
                      className="cursor-pointer border-t border-slate-100 hover:bg-navy-100/40"
                    >
                      <td className="px-4 py-3 font-mono font-bold">{o.code}</td>
                      <td className="px-4 py-3">
                        {o.customerName}
                        <span className="block text-xs text-slate-500">{o.waNumber}</span>
                      </td>
                      <td className="px-4 py-3">
                        {o.title}
                        <span className="block text-xs text-slate-500">{o.serviceName}</span>
                      </td>
                      <td className="px-4 py-3">{formatTanggal(o.deadline)}</td>
                      <td className="px-4 py-3 font-semibold">{formatRupiah(o.estimatedPrice)}</td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-bold">
                          {STATUS_LABEL[o.status] ?? o.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {selected && (
            <article className="mt-5 rounded-2xl bg-white p-6 shadow">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-lg font-extrabold text-navy-800">
                  {selected.code} — {selected.title}
                </h2>
                <button onClick={() => setSelected(null)} className="text-2xl leading-none" aria-label="Tutup detail">
                  ×
                </button>
              </div>
              <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                <div><dt className="text-slate-500">Pelanggan</dt><dd className="font-semibold">{selected.customerName} ({selected.waNumber})</dd></div>
                <div><dt className="text-slate-500">Layanan</dt><dd className="font-semibold">{selected.serviceName} — {selected.quantity} {selected.speed}</dd></div>
                <div><dt className="text-slate-500">Deadline</dt><dd className="font-semibold">{formatTanggal(selected.deadline)}</dd></div>
                <div><dt className="text-slate-500">Estimasi</dt><dd className="font-semibold">{formatRupiah(selected.estimatedPrice)}</dd></div>
                <div><dt className="text-slate-500">Order dibuat</dt><dd className="font-semibold">{formatTanggal(selected.createdAt)}</dd></div>
                <div>
                  <dt className="text-slate-500">File pendukung</dt>
                  <dd className="font-semibold">
                    {selected.fileUrl ? (
                      <a href={selected.fileUrl} target="_blank" rel="noreferrer" className="text-pink-500 underline">
                        Buka link file
                      </a>
                    ) : (
                      "—"
                    )}
                  </dd>
                </div>
              </dl>
              <p className="mt-3 text-sm"><span className="font-bold">Deskripsi:</span> {selected.description}</p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-bold" htmlFor="updStatus">Status</label>
                  <select
                    id="updStatus"
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                  >
                    {STATUS.filter(Boolean).map((s) => (
                      <option key={s} value={s}>{STATUS_LABEL[s as string]}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-bold" htmlFor="updNote">Catatan admin</label>
                  <textarea
                    id="updNote"
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="cth: sudah DP 50%, file dikirim via WA"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <button
                  onClick={saveDetail}
                  disabled={saving}
                  className="rounded-full bg-pink-500 px-5 py-2 font-bold text-white hover:bg-pink-400 disabled:opacity-50"
                >
                  {saving ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
                {saveMsg && <span className="text-sm font-semibold text-green-700">{saveMsg}</span>}
                <a
                  href={`https://wa.me/${selected.waNumber}?text=${encodeURIComponent(`Halo ${selected.customerName}, ini admin MRBAH Joki soal order ${selected.code}.`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full bg-green-600 px-5 py-2 text-sm font-bold text-white hover:bg-green-500"
                >
                  💬 Chat Pelanggan
                </a>
              </div>
            </article>
          )}
        </section>
      )}

      {tab === "services" && (
        <section className="mt-5 space-y-4">
          <p className="text-sm text-slate-600">
            Harga di sini adalah harga estimasi yang tampil di situs. Perubahan langsung berlaku
            untuk kalkulator dan order baru.
          </p>
          {services.map((s) => (
            <article key={s.id} className="rounded-2xl bg-white p-5 shadow">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-extrabold text-navy-800">{s.name}</h3>
                <label className="flex items-center gap-2 text-sm font-bold">
                  <input
                    type="checkbox"
                    checked={s.active}
                    onChange={(e) => setServices((prev) => prev.map((x) => (x.id === s.id ? { ...x, active: e.target.checked } : x)))}
                  />
                  Aktif
                </label>
              </div>
              <p className="mt-1 text-sm text-slate-600">{s.description}</p>
              <div className="mt-3 grid grid-cols-3 gap-3 text-sm">
                <label>
                  <span className="font-bold">Harga dasar (Rp)</span>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={s.basePrice}
                    onChange={(e) => setServices((prev) => prev.map((x) => (x.id === s.id ? { ...x, basePrice: Number(e.target.value) || 0 } : x)))}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </label>
                <label>
                  <span className="font-bold">Per {s.unit} (Rp)</span>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={s.perUnitPrice}
                    onChange={(e) => setServices((prev) => prev.map((x) => (x.id === s.id ? { ...x, perUnitPrice: Number(e.target.value) || 0 } : x)))}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </label>
                <label>
                  <span className="font-bold">Mulai dari (Rp)</span>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={s.startingPrice}
                    onChange={(e) => setServices((prev) => prev.map((x) => (x.id === s.id ? { ...x, startingPrice: Number(e.target.value) || 0 } : x)))}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </label>
              </div>
              <button
                onClick={() => saveService(s)}
                className="mt-3 rounded-full bg-navy-800 px-4 py-2 text-sm font-bold text-white hover:bg-navy-700"
              >
                Simpan {s.name}
              </button>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
