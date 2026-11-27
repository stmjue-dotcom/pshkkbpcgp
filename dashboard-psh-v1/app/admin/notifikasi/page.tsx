"use client";
import { useState, useEffect } from "react";
import { Send, Bell, Users, BookOpen, AlertCircle } from "lucide-react";
import type { Kursus } from "@/types";

type JenisNotifikasi = "Reminder Bayaran" | "Reminder Kursus" | "Kursus Baharu" | "Umum";

export default function AdminNotifikasiPage() {
  const [kursus, setKursus] = useState<Kursus[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [berjaya, setBerjaya] = useState("");

  const [form, setForm] = useState({
    jenis: "Umum" as JenisNotifikasi,
    kursusId: "",
    tajuk: "",
    mesej: "",
    sasaran: "semua" as "semua" | "belum-bayar" | "kursus-tertentu",
  });

  useEffect(() => {
    fetch("/api/kursus")
      .then((r) => r.json())
      .then((d) => { setKursus(d.data || []); setLoading(false); });
  }, []);

  const templateMesej: Record<JenisNotifikasi, string> = {
    "Reminder Bayaran": "Assalamualaikum {nama},\n\nIni adalah peringatan bahawa bayaran yuran kursus {namaKursus} anda masih belum diselesaikan.\n\nSila hubungi penyelaras PSH untuk maklumat pembayaran.\n\nTerima kasih.\nUnit PSH KKBPCGP",
    "Reminder Kursus": "Assalamualaikum {nama},\n\nSekadar peringatan bahawa kursus {namaKursus} akan bermula pada {tarikhMula}.\n\nSila pastikan kehadiran anda.\n\nTerima kasih.\nUnit PSH KKBPCGP",
    "Kursus Baharu": "Assalamualaikum,\n\nUnit PSH KKBPCGP dengan sukacitanya memaklumkan bahawa kursus baharu kini telah dibuka untuk pendaftaran!\n\nLayari portal PSH kami untuk maklumat lanjut dan pendaftaran.\n\nTerima kasih.\nUnit PSH KKBPCGP",
    "Umum": "",
  };

  const handleJenisChange = (jenis: JenisNotifikasi) => {
    setForm((f) => ({ ...f, jenis, mesej: templateMesej[jenis] }));
  };

  const handleHantar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.mesej.trim()) { alert("Sila isi mesej notifikasi"); return; }
    setSending(true);
    try {
      await fetch("/api/admin/notifikasi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      setBerjaya("Notifikasi berjaya dihantar!");
      setForm({ jenis: "Umum", kursusId: "", tajuk: "", mesej: "", sasaran: "semua" });
      setTimeout(() => setBerjaya(""), 4000);
    } catch {
      alert("Gagal hantar notifikasi");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Notifikasi & Reminder</h1>
        <p className="text-gray-500 mt-1">Hantar notifikasi kepada peserta melalui Email</p>
      </div>

      {berjaya && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl flex items-center gap-2">
          <Bell className="w-5 h-5" />
          {berjaya}
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-4 mb-2">
        {[
          { icon: Bell, label: "Reminder Bayaran", desc: "Ingatkan peserta yang belum bayar", jenis: "Reminder Bayaran" as JenisNotifikasi },
          { icon: BookOpen, label: "Reminder Kursus", desc: "Ingatkan tentang kursus akan datang", jenis: "Reminder Kursus" as JenisNotifikasi },
          { icon: Users, label: "Kursus Baharu", desc: "Maklumkan kursus baharu dibuka", jenis: "Kursus Baharu" as JenisNotifikasi },
        ].map((t) => (
          <button
            key={t.label}
            onClick={() => handleJenisChange(t.jenis)}
            className={`card text-left hover:shadow-md transition-all ${form.jenis === t.jenis ? "border-psh-secondary bg-psh-light" : ""}`}
          >
            <t.icon className={`w-6 h-6 mb-2 ${form.jenis === t.jenis ? "text-psh-secondary" : "text-gray-400"}`} />
            <p className="font-medium text-gray-800 text-sm">{t.label}</p>
            <p className="text-xs text-gray-500 mt-1">{t.desc}</p>
          </button>
        ))}
      </div>

      <div className="card">
        <h2 className="font-semibold text-gray-900 mb-5">Borang Notifikasi</h2>
        <form onSubmit={handleHantar} className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Jenis Notifikasi</label>
              <select
                value={form.jenis}
                onChange={(e) => handleJenisChange(e.target.value as JenisNotifikasi)}
                className="input-field"
              >
                <option value="Umum">Umum</option>
                <option value="Reminder Bayaran">Reminder Bayaran</option>
                <option value="Reminder Kursus">Reminder Kursus</option>
                <option value="Kursus Baharu">Kursus Baharu</option>
              </select>
            </div>
            <div>
              <label className="label">Sasaran</label>
              <select
                value={form.sasaran}
                onChange={(e) => setForm((f) => ({ ...f, sasaran: e.target.value as typeof form.sasaran }))}
                className="input-field"
              >
                <option value="semua">Semua Peserta</option>
                <option value="belum-bayar">Peserta Belum Bayar Sahaja</option>
                <option value="kursus-tertentu">Peserta Kursus Tertentu</option>
              </select>
            </div>
          </div>

          {form.sasaran === "kursus-tertentu" && (
            <div>
              <label className="label">Pilih Kursus</label>
              <select
                value={form.kursusId}
                onChange={(e) => setForm((f) => ({ ...f, kursusId: e.target.value }))}
                className="input-field"
              >
                <option value="">-- Pilih Kursus --</option>
                {kursus.map((k) => <option key={k.id} value={k.id}>{k.namaKursus}</option>)}
              </select>
            </div>
          )}

          <div>
            <label className="label">Tajuk Email</label>
            <input
              type="text"
              value={form.tajuk}
              onChange={(e) => setForm((f) => ({ ...f, tajuk: e.target.value }))}
              className="input-field"
              placeholder="Contoh: Peringatan Bayaran Yuran Kursus PSH"
            />
          </div>

          <div>
            <label className="label">Mesej *</label>
            <textarea
              value={form.mesej}
              onChange={(e) => setForm((f) => ({ ...f, mesej: e.target.value }))}
              className="input-field min-h-[160px]"
              placeholder="Taip mesej notifikasi di sini..."
            />
            <p className="text-xs text-gray-400 mt-1">
              Guna <code className="bg-gray-100 px-1 rounded">{"{nama}"}</code> dan <code className="bg-gray-100 px-1 rounded">{"{namaKursus}"}</code> untuk isi automatik nama peserta dan kursus
            </p>
          </div>

          <div className="bg-psh-light border border-psh-secondary/20 rounded-xl p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-psh-secondary flex-shrink-0 mt-0.5" />
            <p className="text-sm text-psh-primary">
              Notifikasi akan dihantar melalui <strong>Email</strong> kepada peserta yang mempunyai alamat email berdaftar.
              Peserta tanpa email tidak akan menerima notifikasi ini.
            </p>
          </div>

          <button type="submit" disabled={sending} className="btn-primary flex items-center gap-2 disabled:opacity-50">
            <Send className="w-4 h-4" />
            {sending ? "Menghantar..." : "Hantar Notifikasi"}
          </button>
        </form>
      </div>
    </div>
  );
}
