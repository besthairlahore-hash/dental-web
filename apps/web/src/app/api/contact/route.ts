import { NextRequest, NextResponse } from "next/server";
import { getAdminFirestore } from "@brightnest/shared/firebase-admin";
import { notifyStaffViaPush } from "@brightnest/shared/staff-push";

interface ContactBody {
  name: string;
  phone?: string;
  email: string;
  subject?: string;
  message: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ContactBody;
    const name = body.name?.trim();
    const phone = (body.phone || "").trim();
    const email = body.email?.trim().toLowerCase();
    const subject = (body.subject || "Website Contact Inquiry").trim();
    const message = body.message?.trim();

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email, and message are required." },
        { status: 400 }
      );
    }

    const db = getAdminFirestore();
    const now = Date.now();
    const docRef = db.collection("messages").doc();

    await db.runTransaction(async (tx) => {
      tx.set(docRef, {
        id: docRef.id,
        sender: name,
        phone,
        email,
        channel: "Web Inquiry",
        subject: subject.slice(0, 140),
        preview: message.slice(0, 160),
        body: message.slice(0, 2000),
        unread: true,
        createdAt: now,
      });

      tx.set(db.collection("notifications").doc(), {
        type: "new_message",
        title: "New Contact Message",
        message: `${name} (${email}): ${subject}`,
        messageId: docRef.id,
        read: false,
        createdAt: now,
      });
    });

    await notifyStaffViaPush({
      title: "New Contact Message",
      body: `${name}: ${subject}`,
      url: "/messages",
    });

    return NextResponse.json({ ok: true, id: docRef.id });
  } catch (error) {
    console.error("[api/contact] Error:", error);
    return NextResponse.json(
      { error: "Unable to send your message right now." },
      { status: 500 }
    );
  }
}
