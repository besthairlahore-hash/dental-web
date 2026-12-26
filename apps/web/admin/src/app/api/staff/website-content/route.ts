import { NextRequest, NextResponse } from "next/server";
import { getAdminFirestore } from "@brightnest/shared/firebase-admin";
import { getStaffSession } from "@brightnest/shared/staff-auth";
import {
  DEFAULT_WEBSITE_CONTENT,
  type WebsiteContentConfig,
} from "@brightnest/shared/website-content";

export async function GET() {
  const session = await getStaffSession(["admin"]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const db = getAdminFirestore();
    const snap = await db.collection("clinicSettings").doc("websiteContent").get();
    if (!snap.exists) {
      return NextResponse.json(DEFAULT_WEBSITE_CONTENT);
    }
    return NextResponse.json({ ...DEFAULT_WEBSITE_CONTENT, ...snap.data() });
  } catch {
    return NextResponse.json(DEFAULT_WEBSITE_CONTENT);
  }
}

export async function POST(request: NextRequest) {
  const session = await getStaffSession(["admin"]);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as WebsiteContentConfig;
    const db = getAdminFirestore();
    const now = Date.now();

    const payload: WebsiteContentConfig = {
      heroHeadline: body.heroHeadline,
      heroImageUrl: body.heroImageUrl,
      mobileHeroImageUrl: body.mobileHeroImageUrl,
      serviceImages: body.serviceImages,
      doctorImages: body.doctorImages,
      galleryImages: body.galleryImages,
      updatedAt: now,
      updatedBy: session.email,
    };

    await db
      .collection("clinicSettings")
      .doc("websiteContent")
      .set(payload, { merge: true });

    await db.collection("activityLog").add({
      actor: session.email,
      role: session.role,
      action: "update_website_content",
      summary: "Updated public website copy/images via Cloudinary.",
      createdAt: now,
    });

    return NextResponse.json({ ok: true, content: payload });
  } catch (error) {
    console.error("[staff/website-content POST] Error:", error);
    return NextResponse.json(
      { error: "Unable to save website content." },
      { status: 500 }
    );
  }
}
