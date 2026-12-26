import { NextResponse } from "next/server";
import { getAdminFirestore } from "@brightnest/shared/firebase-admin";
import { DEFAULT_WEBSITE_CONTENT } from "@brightnest/shared/website-content";

export async function GET() {
  try {
    const db = getAdminFirestore();
    const snap = await db.collection("clinicSettings").doc("websiteContent").get();
    if (!snap.exists) {
      return NextResponse.json(DEFAULT_WEBSITE_CONTENT);
    }
    const data = snap.data() || {};
    return NextResponse.json({
      ...DEFAULT_WEBSITE_CONTENT,
      ...data,
      serviceImages: {
        ...DEFAULT_WEBSITE_CONTENT.serviceImages,
        ...(data.serviceImages || {}),
      },
      doctorImages: {
        ...DEFAULT_WEBSITE_CONTENT.doctorImages,
        ...(data.doctorImages || {}),
      },
    });
  } catch {
    return NextResponse.json(DEFAULT_WEBSITE_CONTENT);
  }
}
