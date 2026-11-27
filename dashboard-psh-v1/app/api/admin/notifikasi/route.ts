import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getAllPeserta, getPesertaByKursus } from "@/lib/data/peserta";
import { AUTHORIZED_ADMINS } from "@/lib/constants";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email || !AUTHORIZED_ADMINS.includes(session.user.email)) {
    return NextResponse.json({ error: "Tidak dibenarkan" }, { status: 403 });
  }

  const { jenis, kursusId, tajuk, mesej, sasaran } = await req.json();
  if (!mesej) return NextResponse.json({ error: "Mesej diperlukan" }, { status: 400 });

  // Dapatkan senarai penerima
  let pesertaSasaran;
  if (sasaran === "kursus-tertentu" && kursusId) {
    pesertaSasaran = await getPesertaByKursus(kursusId);
  } else if (sasaran === "belum-bayar") {
    const semua = await getAllPeserta();
    pesertaSasaran = semua.filter((p) => p.statusBayaran === "Belum Bayar");
  } else {
    pesertaSasaran = await getAllPeserta();
  }

  // Filter hanya yang ada email
  const pesertaEmail = pesertaSasaran.filter((p) => p.email);

  // Hantar email (implementasi bergantung pada SMTP/Resend/nodemailer)
  // Untuk sekarang, log sahaja — implementasi penuh dalam Fasa 3
  console.log(`Notifikasi '${jenis}' akan dihantar kepada ${pesertaEmail.length} peserta`);
  console.log("Tajuk:", tajuk || jenis);
  console.log("Mesej:", mesej.substring(0, 100) + "...");

  // TODO: Integrate email service (Fasa 3)
  // await sendEmailToAll(pesertaEmail, tajuk || jenis, mesej);

  return NextResponse.json({
    success: true,
    jumlahPenerima: pesertaEmail.length,
    mesej: `Notifikasi berjaya dijana untuk ${pesertaEmail.length} peserta`,
  });
}
