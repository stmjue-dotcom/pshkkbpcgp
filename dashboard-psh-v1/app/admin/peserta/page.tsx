"use client";
import { useState, useEffect } from "react";
import { Search, Download, CheckCircle, AlertCircle, XCircle } from "lucide-react";
import type { Peserta, StatusBayaran } from "@/types";

export default function AdminPesertaPage() {
  const [peserta, setPeserta] = useState<Peserta[]>([]);
  const [loading, setLoading] = useState(true);
  const [carian, setCarian] = useState("");
  const [filterBayaran, setFilterBayaran] = useState("");
  const [updating, setUpdating] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch("/api/admin/peserta")
      .then((r) => r.json())
      .then((d) => { setPeserta(d.data || []); setLoading(false); });
  }, []);

  const handleUpdateBayaran = async (id: string, status: StatusBayaran) => {
    setUpdating((u) => ({ ...u, [id]: true }));
    try {
      await fetch(`/api/admin/peserta/${id}/bayaran`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      setPeserta((ps) => ps.map((p) => p.id === id ? { ...p, statusBayaran: status } : p));
    } finally {
      setUpdating((u) => ({ ...u, [id]: false }));
    }
  };

  const pesertaTapis = peserta.filter((p) => {
    const matchCarian = !carian ||
      p.nama.toLowerCase().includes(carian.toLowerCase()) ||
      p.namaKursus.toLowerCase().includes(carian.toLowerCase()) ||
      p.noTel.includes(carian);
    const matchBayaran = !filterBayaran || p.statusBayaran === filterBayaran;
    return matchCarian && matchBayaran;
  });

  const statusIcon = (status: StatusBayaran) => {
    if (status === "Telah Bayar") return <CheckCircle className="w-4 h-4 text-green-500" />;
    if (status === "Dikecualikan") return <XCircle className="w-4 h-4 text-blue-500" />;
    return <AlertCircle className="w-4 h-4 text-yellow-500" />;
  };

  const exportCSV = () => {
    const headers = ["Nama", "No IC", "No Tel", "Email", "Kursus", "Tarikh Daftar", "Status Bayaran"];
    const rows = pesertaTapis.map((p) => [p.nama, p.noIc, p.noTel, p.email, p.namaKursus, p.tarikhDaftar, p.statusBayaran]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "peserta-psh.csv"; a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Urus Peserta</h1>
          <p className="text-gray-500 mt-1">{peserta.length} peserta berdaftar</p>
        </div>
        <button onClick={exportCSV} className="btn-secondary flex items-center gap-2 self-start">
          <Download className="w-4 h-4" /> Eksport CSV
        </button>
      </div>

      {/* Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Cari nama, kursus, atau no. tel..."
            value={carian}
            onChange={(e) => setCarian(e.target.value)}
            className="input-field pl-9"
          />
        </div>
        <select
          value={filterBayaran}
          onChange={(e) => setFilterBayaran(e.target.value)}
          className="input-field w-auto"
        >
          <option value="">Semua Status Bayaran</option>
          <option value="Belum Bayar">Belum Bayar</option>
          <option value="Telah Bayar">Telah Bayar</option>
          <option value="Dikecualikan">Dikecualikan</option>
        </select>
      </div>

      {/* Stats ringkas */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Belum Bayar", count: peserta.filter(p => p.statusBayaran === "Belum Bayar").length, color: "bg-yellow-50 text-yellow-700 border-yellow-200" },
          { label: "Telah Bayar", count: peserta.filter(p => p.statusBayaran === "Telah Bayar").length, color: "bg-green-50 text-green-700 border-green-200" },
          { label: "Dikecualikan", count: peserta.filter(p => p.statusBayaran === "Dikecualikan").length, color: "bg-blue-50 text-blue-700 border-blue-200" },
        ].map((s) => (
          <div key={s.label} className={`card border ${s.color} text-center`}>
            <p className="text-2xl font-bold">{s.count}</p>
            <p className="text-xs font-medium mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-center py-16 text-gray-400">Memuatkan...</div>
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Peserta</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 hidden md:table-cell">Kursus</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 hidden lg:table-cell">Tarikh Daftar</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Status Bayaran</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {pesertaTapis.length === 0 ? (
                <tr><td colSpan={4} className="text-center py-10 text-gray-400">Tiada peserta dijumpai</td></tr>
              ) : pesertaTapis.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-medium text-gray-800">{p.nama}</p>
                      <p className="text-xs text-gray-500">{p.noTel}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell text-gray-600">{p.namaKursus}</td>
                  <td className="px-4 py-3 hidden lg:table-cell text-gray-500">{p.tarikhDaftar}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {statusIcon(p.statusBayaran)}
                      <select
                        value={p.statusBayaran}
                        onChange={(e) => handleUpdateBayaran(p.id, e.target.value as StatusBayaran)}
                        disabled={updating[p.id]}
                        className="text-xs border border-gray-200 rounded-lg px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-psh-secondary"
                      >
                        <option value="Belum Bayar">Belum Bayar</option>
                        <option value="Telah Bayar">Telah Bayar</option>
                        <option value="Dikecualikan">Dikecualikan</option>
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
