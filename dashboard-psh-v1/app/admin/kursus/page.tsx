"use client";
import { useState, useEffect } from "react";
import { Plus, Search, Pencil, Trash2, Eye, ChevronDown } from "lucide-react";
import type { Kursus, StatusKursus } from "@/types";
import { KATEGORI_KURSUS, LOKASI_BILIK } from "@/lib/constants";

export default function AdminKursusPage() {
  const [kursus, setKursus] = useState<Kursus[]>([]);
  const [loading, setLoading] = useState(true);
  const [carian, setCarian] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<Partial<Kursus>>({});
  const [savingStatus, setSavingStatus] = useState<Record<string, boolean>>({});

  const muatKursus = () => {
    fetch("/api/kursus")
      .then((r) => r.json())
      .then((d) => { setKursus(d.data || []); setLoading(false); });
  };

  useEffect(() => { muatKursus(); }, []);

  const kursusTapis = kursus.filter((k) =>
    !carian || k.namaKursus.toLowerCase().includes(carian.toLowerCase()) ||
    k.kategori.toLowerCase().includes(carian.toLowerCase())
  );

  const handleSimpanKursus = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch("/api/admin/kursus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      setShowForm(false);
      setFormData({});
      muatKursus();
    } catch {
      alert("Gagal simpan kursus");
    }
  };

  const handleUpdateStatus = async (id: string, status: StatusKursus) => {
    setSavingStatus((s) => ({ ...s, [id]: true }));
    try {
      await fetch(`/api/admin/kursus/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      setKursus((ks) => ks.map((k) => k.id === id ? { ...k, status } : k));
    } finally {
      setSavingStatus((s) => ({ ...s, [id]: false }));
    }
  };

  const statusColor: Record<StatusKursus, string> = {
    "Aktif": "badge-aktif",
    "Akan Datang": "badge-akan-datang",
    "Selesai": "badge-selesai",
    "Dibatalkan": "badge-dibatalkan",
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Urus Kursus</h1>
          <p className="text-gray-500 mt-1">Senarai semua kursus PSH</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2 self-start">
          <Plus className="w-4 h-4" /> Tambah Kursus Baharu
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Cari kursus..."
          value={carian}
          onChange={(e) => setCarian(e.target.value)}
          className="input-field pl-9"
        />
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-center py-16 text-gray-400">Memuatkan...</div>
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Nama Kursus</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 hidden md:table-cell">Kategori</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 hidden lg:table-cell">Tarikh</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 hidden md:table-cell">Peserta</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {kursusTapis.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-gray-400">Tiada kursus dijumpai</td>
                </tr>
              ) : kursusTapis.map((k) => (
                <tr key={k.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-medium text-gray-800">{k.namaKursus}</p>
                      <p className="text-xs text-gray-500">{k.lokasi}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell text-gray-600">{k.kategori}</td>
                  <td className="px-4 py-3 hidden lg:table-cell text-gray-600">{k.tarikhMula}</td>
                  <td className="px-4 py-3 hidden md:table-cell text-gray-600">{k.pesertaDaftar}/{k.kapasiti}</td>
                  <td className="px-4 py-3">
                    <div className="relative">
                      <select
                        value={k.status}
                        onChange={(e) => handleUpdateStatus(k.id, e.target.value as StatusKursus)}
                        disabled={savingStatus[k.id]}
                        className="text-xs border border-gray-200 rounded-lg px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-psh-secondary"
                      >
                        {(["Aktif", "Akan Datang", "Selesai", "Dibatalkan"] as StatusKursus[]).map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <a href={`/kursus/${k.id}`} target="_blank" className="text-psh-secondary hover:text-psh-primary" title="Lihat">
                        <Eye className="w-4 h-4" />
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Tambah Kursus */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Tambah Kursus Baharu</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
            </div>
            <form onSubmit={handleSimpanKursus} className="p-6 space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="label">Nama Kursus *</label>
                  <input type="text" required className="input-field" onChange={(e) => setFormData((f) => ({ ...f, namaKursus: e.target.value }))} />
                </div>
                <div>
                  <label className="label">Kategori *</label>
                  <select required className="input-field" onChange={(e) => setFormData((f) => ({ ...f, kategori: e.target.value as Kursus["kategori"] }))}>
                    <option value="">-- Pilih --</option>
                    {KATEGORI_KURSUS.map((k) => <option key={k} value={k}>{k}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Lokasi *</label>
                  <select required className="input-field" onChange={(e) => setFormData((f) => ({ ...f, lokasi: e.target.value as Kursus["lokasi"] }))}>
                    <option value="">-- Pilih --</option>
                    {LOKASI_BILIK.map((l) => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
                {formData.lokasi === "Lokasi Luar" && (
                  <div className="sm:col-span-2">
                    <label className="label">Nyatakan Lokasi Luar</label>
                    <input type="text" className="input-field" onChange={(e) => setFormData((f) => ({ ...f, lokasiLuar: e.target.value }))} />
                  </div>
                )}
                <div>
                  <label className="label">Tarikh Mula *</label>
                  <input type="date" required className="input-field" onChange={(e) => setFormData((f) => ({ ...f, tarikhMula: e.target.value }))} />
                </div>
                <div>
                  <label className="label">Tarikh Tamat *</label>
                  <input type="date" required className="input-field" onChange={(e) => setFormData((f) => ({ ...f, tarikhTamat: e.target.value }))} />
                </div>
                <div>
                  <label className="label">Bilangan Sesi</label>
                  <input type="number" min="1" defaultValue={1} className="input-field" onChange={(e) => setFormData((f) => ({ ...f, bilSesi: parseInt(e.target.value) }))} />
                </div>
                <div>
                  <label className="label">Kapasiti Peserta</label>
                  <input type="number" min="1" className="input-field" onChange={(e) => setFormData((f) => ({ ...f, kapasiti: parseInt(e.target.value) }))} />
                </div>
                <div>
                  <label className="label">Yuran (RM, 0 = percuma)</label>
                  <input type="number" min="0" step="0.01" defaultValue={0} className="input-field" onChange={(e) => setFormData((f) => ({ ...f, yuran: parseFloat(e.target.value) }))} />
                </div>
                <div>
                  <label className="label">Status</label>
                  <select className="input-field" defaultValue="Akan Datang" onChange={(e) => setFormData((f) => ({ ...f, status: e.target.value as StatusKursus }))}>
                    {(["Aktif", "Akan Datang", "Selesai", "Dibatalkan"] as StatusKursus[]).map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="label">Penerangan</label>
                  <textarea className="input-field min-h-[80px]" onChange={(e) => setFormData((f) => ({ ...f, penerangan: e.target.value }))} />
                </div>
                <div>
                  <label className="label">Nama Penyelaras</label>
                  <input type="text" className="input-field" onChange={(e) => setFormData((f) => ({ ...f, penyelarasNama: e.target.value }))} />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="btn-primary flex-1">Simpan Kursus</button>
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">Batal</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
