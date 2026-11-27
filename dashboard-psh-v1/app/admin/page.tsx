import { getAllKursus } from "@/lib/data/kursus";
import { getAllPeserta } from "@/lib/data/peserta";
import { getPermohonanMenunggu } from "@/lib/data/permohonan";
import { BookOpen, Users, AlertCircle, FileText, TrendingUp, Clock } from "lucide-react";
import Link from "next/link";

export default async function AdminOverviewPage() {
  const [kursus, peserta, permohonanMenunggu] = await Promise.all([
    getAllKursus(),
    getAllPeserta(),
    getPermohonanMenunggu(),
  ]);

  const kursusAktif = kursus.filter((k) => k.status === "Aktif");
  const kursusAkanDatang = kursus.filter((k) => k.status === "Akan Datang");
  const kursusSelesai = kursus.filter((k) => k.status === "Selesai");
  const pesertaBelumBayar = peserta.filter((p) => p.statusBayaran === "Belum Bayar");

  const stats = [
    { label: "Kursus Aktif", value: kursusAktif.length, icon: BookOpen, color: "bg-green-50 text-green-700 border-green-200", href: "/admin/kursus" },
    { label: "Kursus Akan Datang", value: kursusAkanDatang.length, icon: Clock, color: "bg-blue-50 text-blue-700 border-blue-200", href: "/admin/kursus" },
    { label: "Jumlah Peserta", value: peserta.length, icon: Users, color: "bg-purple-50 text-purple-700 border-purple-200", href: "/admin/peserta" },
    { label: "Bayaran Belum Settle", value: pesertaBelumBayar.length, icon: AlertCircle, color: "bg-red-50 text-red-700 border-red-200", href: "/admin/peserta" },
    { label: "Permohonan Menunggu", value: permohonanMenunggu.length, icon: FileText, color: "bg-yellow-50 text-yellow-700 border-yellow-200", href: "/admin/permohonan" },
    { label: "Kursus Selesai", value: kursusSelesai.length, icon: TrendingUp, color: "bg-gray-50 text-gray-700 border-gray-200", href: "/admin/kursus" },
  ];

  // Kursus terkini
  const kursusTerkini = [...kursus]
    .sort((a, b) => new Date(b.tarikhCipta).getTime() - new Date(a.tarikhCipta).getTime())
    .slice(0, 5);

  // Peserta terkini
  const pesertaTerkini = [...peserta]
    .sort((a, b) => new Date(b.tarikhDaftar).getTime() - new Date(a.tarikhDaftar).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
        <p className="text-gray-500 mt-1">Ringkasan aktiviti PSH terkini</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className={`card border ${stat.color} hover:shadow-md transition-shadow`}>
            <div className="flex items-center justify-between mb-3">
              <stat.icon className="w-6 h-6" />
              <span className="text-3xl font-bold">{stat.value}</span>
            </div>
            <p className="text-sm font-medium">{stat.label}</p>
          </Link>
        ))}
      </div>

      {/* Peringatan Penting */}
      {(pesertaBelumBayar.length > 0 || permohonanMenunggu.length > 0) && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-5">
          <h2 className="font-semibold text-yellow-800 mb-3 flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            Memerlukan Perhatian
          </h2>
          <ul className="space-y-2 text-sm text-yellow-800">
            {pesertaBelumBayar.length > 0 && (
              <li className="flex items-center justify-between">
                <span>• {pesertaBelumBayar.length} peserta belum membuat bayaran</span>
                <Link href="/admin/peserta" className="underline font-medium">Semak →</Link>
              </li>
            )}
            {permohonanMenunggu.length > 0 && (
              <li className="flex items-center justify-between">
                <span>• {permohonanMenunggu.length} permohonan kursus menunggu semakan</span>
                <Link href="/admin/permohonan" className="underline font-medium">Semak →</Link>
              </li>
            )}
          </ul>
        </div>
      )}

      {/* Dua kolum bawah */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Kursus Terkini */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Kursus Terkini</h2>
            <Link href="/admin/kursus" className="text-sm text-psh-secondary hover:underline">Lihat Semua</Link>
          </div>
          {kursusTerkini.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">Tiada kursus lagi</p>
          ) : (
            <div className="space-y-3">
              {kursusTerkini.map((k) => (
                <div key={k.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{k.namaKursus}</p>
                    <p className="text-xs text-gray-500">{k.tarikhMula} · {k.lokasi}</p>
                  </div>
                  <span className={`badge-${k.status === "Aktif" ? "aktif" : k.status === "Akan Datang" ? "akan-datang" : "selesai"}`}>
                    {k.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pendaftaran Terkini */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Pendaftaran Terkini</h2>
            <Link href="/admin/peserta" className="text-sm text-psh-secondary hover:underline">Lihat Semua</Link>
          </div>
          {pesertaTerkini.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">Tiada pendaftaran lagi</p>
          ) : (
            <div className="space-y-3">
              {pesertaTerkini.map((p) => (
                <div key={p.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{p.nama}</p>
                    <p className="text-xs text-gray-500">{p.namaKursus} · {p.tarikhDaftar}</p>
                  </div>
                  <span className={p.statusBayaran === "Telah Bayar" ? "badge-aktif" : p.statusBayaran === "Dikecualikan" ? "badge-disemak" : "badge-menunggu"}>
                    {p.statusBayaran}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
