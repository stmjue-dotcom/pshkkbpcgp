import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getAllKursus, createKursus } from "@/lib/data/kursus";
import { AUTHORIZED_ADMINS } from "@/lib/constants";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email || !AUTHORIZED_ADMINS.includes(session.user.email)) {
    return NextResponse.json({ error: "Tidak dibenarkan" }, { status: 403 });
  }
  const kursus = await getAllKursus();
  return NextResponse.json({ data: kursus });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email || !AUTHORIZED_ADMINS.includes(session.user.email)) {
    return NextResponse.json({ error: "Tidak dibenarkan" }, { status: 403 });
  }
  const body = await req.json();
  const id = await createKursus({
    ...body,
    penyelarasId: session.user.email,
    penyelarasNama: body.penyelarasNama || session.user.name || "",
    status: body.status || "Akan Datang",
  });
  return NextResponse.json({ success: true, id });
}
