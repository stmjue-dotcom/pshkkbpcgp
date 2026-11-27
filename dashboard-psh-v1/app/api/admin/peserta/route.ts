import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getAllPeserta } from "@/lib/data/peserta";
import { AUTHORIZED_ADMINS } from "@/lib/constants";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email || !AUTHORIZED_ADMINS.includes(session.user.email)) {
    return NextResponse.json({ error: "Tidak dibenarkan" }, { status: 403 });
  }
  const peserta = await getAllPeserta();
  return NextResponse.json({ data: peserta });
}
