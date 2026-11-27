import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { updateStatusBayaran } from "@/lib/data/peserta";
import { AUTHORIZED_ADMINS } from "@/lib/constants";
import type { StatusBayaran } from "@/types";

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email || !AUTHORIZED_ADMINS.includes(session.user.email)) {
    return NextResponse.json({ error: "Tidak dibenarkan" }, { status: 403 });
  }
  const { status } = await req.json();
  await updateStatusBayaran(params.id, status as StatusBayaran);
  return NextResponse.json({ success: true });
}
