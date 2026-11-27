import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { updateKursusStatus } from "@/lib/data/kursus";
import { AUTHORIZED_ADMINS } from "@/lib/constants";
import type { StatusKursus } from "@/types";

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email || !AUTHORIZED_ADMINS.includes(session.user.email)) {
    return NextResponse.json({ error: "Tidak dibenarkan" }, { status: 403 });
  }
  const { status } = await req.json();
  await updateKursusStatus(params.id, status as StatusKursus);
  return NextResponse.json({ success: true });
}
