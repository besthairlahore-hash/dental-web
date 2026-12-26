import { NextRequest, NextResponse } from "next/server";
import { getAdminFirestore } from "@brightnest/shared/firebase-admin";
import { getStaffSession } from "@brightnest/shared/staff-auth";

export async function GET() {
  const session = await getStaffSession(["admin", "receptionist"]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const db = getAdminFirestore();
    const snap = await db
      .collection("messages")
      .orderBy("createdAt", "desc")
      .limit(50)
      .get();
    const messages = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return NextResponse.json({ messages });
  } catch {
    return NextResponse.json({ messages: [] });
  }
}

export async function PATCH(request: NextRequest) {
  const session = await getStaffSession(["admin", "receptionist"]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = (await request.json()) as { id?: string };
    if (!id) {
      return NextResponse.json({ error: "Missing message id" }, { status: 400 });
    }
    const db = getAdminFirestore();
    await db.collection("messages").doc(id).update({ unread: false });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to update message." },
      { status: 500 }
    );
  }
}
