"use client";
import { useState, useEffect } from "react";
import { CheckCircle2, Clock, FileText, MessageSquare } from "lucide-react";
import type { PermohonanKursus } from "@/types";

export default function AdminPermohonanPage() {
  const [permohonan, setPermohonan] = useState<PermohonanKursus[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("");
  const [filterJenis, setFilterJenis] = useState("");
  const [semakingId, setSemakingId] = useState<string | null>(null);
  const [catatan, setCatatan] = useState("");
  const [modalItem, setModalItem] = useState<PermohonanKursus | null>(null);

  useEffect(() => {
    fetch("/api/admin/permohonan")
      .then((r) => r.json())
      .then((d) => { setPermohonan(d.data || []); setLoading(false); });
  }, []);

  const handleSemak = async (id: string) => {
    setSemakingId(id);
    try {
      await fetch(`/api/admin/permohonan/${id}/semak`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ catatanAdmin: catatan }),
      });
      setPermohonan((ps) => ps.map((p) => p.id === id ? { ...p, status: "Telah Disemak", catatanAdmin: catatan } : p));
      setModalItem(null);
      setCatatan("");
    } finally {
      setSemakingId(null);
    }
  };

  const permohonanTapis = permohonan.filter((p) => {
    const matchStatus = !filterStatus || p.status === filterStatus;
    const matchJenis = !filterJenis || p.jenis === filterJenis;
    return matchStatus && matchJenis;
  });

  const menunggu = permohonan.filter((p) => p.status === "Menunggu Semakan").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Permohonan Masuk</h1>
          <p className="text-gray-500 mt-1">
            {menunggu > 0 ? (
              <span className="text-yellow-600 font-medium">{menunggu} permohonan menunggu semakan</span>
            ) : (
              "Semua permohonan telah disemak ✓"
            )}
          </p>
        </div>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-3">
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="input-field w-auto">
          <option value="">Semua Status</option>
          <option value="Menunggu Semakan">Menunggu Semakan</option>
          <option value="Telah Disemak">Telah Disemak</option>
        </select>
        <select value={filterJenis} onChange={(e) => setFilterJenis(e.target.value)} className="input-field w-auto">
          <option value="">Semua Jenis</option>
          <option value="Komuniti">Dari Komuniti</option>
          <option value="Penyelaras">Dari Penyelaras</option>
        </select>
      </div>

      {/* Senarai Permohonan */}
      {loading ? (
        <div className="text-center py-16 text-gray-400">Memuatkan...</div>
      ) : permohonanTapis.length === 0 ? (
        <div className="card text-center py-16">
          <FileText className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400">Tiada permohonan</p>
        </div>
      ) : (
        <div className="space-y-4">
          {permohonanTapis.map((p) => (
            <div key={p.id} className={`card border-l-4 ${p.status === "Menunggu Semakan" ? "border-l-yellow-400" : "border-l-green-400"}`}>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${p.jenis === "Penyelaras" ? "bg-blue-100 text-blue-700" : "bg-purple-100 text-purple-700"}`}>
                      {p.jenis === "Penyelaras" ? "📚 Penyelaras Kursus" : "🌐 Komuniti"}
                    </span>
                    <span className={p.status === "Menunggu Semakan" ? "badge-menunggu" : "badge-disemak"}>
                      {p.status}
                    </span>
                  </div>
                  <h3 className="font-semibold text-gray-900 text-lg">{p.namaKursusCadangan}</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Oleh: <strong>{p.namaPemohon}</strong> · {p.noTel} · {p.tarikhHantar}
                  </p>
                  <div className="mt-2 grid sm:grid-cols-2 gap-x-6 gap-y-1 text-sm text-gray-600">
                    <span>📂 {p.kategori}</span>
                    {p.lokasiCadangan && <span>📍 {p.lokasiLuar || p.lokasiCadangan}</span>}
                    {p.tarikhCadanganMula && <span>📅 {p.tarikhCadanganMula}</span>}
                    {p.kapasitiCadangan && <span>👥 {p.kapasitiCadangan} peserta</span>}
                    {p.yuranCadangan !== undefined && <span>💰 {p.yuranCadangan === 0 ? "Percuma" : `RM ${p.yuranCadangan}`}</span>}
                  </div>
                  {p.objektif && (
                    <p className="mt-2 text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
                      <strong>Objektif:</strong> {p.objektif}
                    </p>
                  )}
                  {p.catatanAdmin && (
                    <p className="mt-2 text-sm text-green-700 bg-green-50 rounded-lg p-3">
                      <strong>Catatan Admin:</strong> {p.catatanAdmin}
                    </p>
                  )}
                </div>
                <div className="sm:text-right">
                  {p.status === "Menunggu Semakan" ? (
                    <button
                      onClick={() => { setModalItem(p); setCatatan(""); }}
                      className="btn-primary flex items-center gap-2 text-sm"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Tandakan Disemak
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 text-green-600 text-sm">
                      <CheckCircle2 className="w-5 h-5" />
                      <span>Telah Disemak</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Semak */}
      {modalItem && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-2">Tandakan Telah Disemak</h2>
            <p className="text-sm text-gray-500 mb-4">
              Permohonan: <strong>{modalItem.namaKursusCadangan}</strong>
            </p>
            <div className="mb-4">
              <label className="label">Catatan Admin (pilihan)</label>
              <textarea
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                className="input-field min-h-[80px]"
                placeholder="Contoh: Akan dipertimbangkan untuk sesi akan datang..."
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => handleSemak(modalItem.id)}
                disabled={semakingId === modalItem.id}
                className="btn-primary flex-1 disabled:opacity-50"
              >
                {semakingId === modalItem.id ? "Menyimpan..." : "Sahkan Disemak"}
              </button>
              <button onClick={() => setModalItem(null)} className="btn-secondary flex-1">Batal</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
