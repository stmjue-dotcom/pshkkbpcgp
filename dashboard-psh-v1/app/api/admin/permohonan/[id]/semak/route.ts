import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { tandaDisemak } from "@/lib/data/permohonan";
import { AUTHORIZED_ADMINS } from "@/lib/constants";

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email || !AUTHORIZED_ADMINS.includes(session.user.email)) {
    return NextResponse.json({ error: "Tidak dibenarkan" }, { status: 403 });
  }
  const { catatanAdmin } = await req.json();
  await tandaDisemak(params.id, catatanAdmin);
  return NextResponse.json({ success: true });
}
