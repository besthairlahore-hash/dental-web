import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getAdminFirestore } from "@brightnest/shared/firebase-admin";
import {
  LOOKUP_RATE_LIMIT_MAX_ATTEMPTS,
  LOOKUP_RATE_LIMIT_WINDOW_MS,
  createBookingAccessToken,
  normalizePhone,
} from "@brightnest/shared/booking-security";

export async function POST(request: NextRequest) {
  try {
    const { bookingId, phone } = (await request.json()) as {
      bookingId?: string;
      phone?: string;
    };

    const cleanId = (bookingId || "").trim().toUpperCase();
    const cleanPhone = normalizePhone(phone || "");

    if (!cleanId || cleanId.length < 8 || cleanPhone.length < 7) {
      return NextResponse.json(
        { error: "Please enter a valid Booking Code and phone number." },
        { status: 400 }
      );
    }

    const db = getAdminFirestore();
    const clientIp =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";
    const limitKey = crypto
      .createHash("sha256")
      .update(`${clientIp}:${cleanId}`)
      .digest("hex");
    const limitRef = db.collection("lookupRateLimits").doc(limitKey);

    const now = Date.now();
    const rateCheck = await db.runTransaction(async (tx) => {
      const snap = await tx.get(limitRef);
      const data = snap.exists ? snap.data()! : null;
      if (data && now < data.resetAt && data.attempts >= LOOKUP_RATE_LIMIT_MAX_ATTEMPTS) {
        return { blocked: true, retryAfterMs: data.resetAt - now };
      }

      const nextAttempts =
        data && now < data.resetAt ? (data.attempts || 0) + 1 : 1;
      const resetAt =
        data && now < data.resetAt
          ? data.resetAt
          : now + LOOKUP_RATE_LIMIT_WINDOW_MS;

      tx.set(limitRef, { attempts: nextAttempts, resetAt, updatedAt: now });
      return { blocked: false, retryAfterMs: 0 };
    });

    if (rateCheck.blocked) {
      const mins = Math.ceil(rateCheck.retryAfterMs / 60000);
      return NextResponse.json(
        {
          error: `Too many lookup attempts. Please try again in ${mins} minute${mins === 1 ? "" : "s"}.`,
        },
        { status: 429 }
      );
    }

    const bookingSnap = await db.collection("bookings").doc(cleanId).get();
    if (!bookingSnap.exists) {
      return NextResponse.json(
        { error: "No booking matched that Booking Code and phone number." },
        { status: 404 }
      );
    }

    const booking = bookingSnap.data()!;
    if (booking.normalizedPhone !== cleanPhone) {
      return NextResponse.json(
        { error: "No booking matched that Booking Code and phone number." },
        { status: 404 }
      );
    }

    // Reset rate limit on successful match
    await limitRef.delete().catch(() => {});

    const accessToken = createBookingAccessToken(
      booking.bookingId,
      booking.normalizedPhone
    );

    return NextResponse.json({ booking, accessToken });
  } catch (error) {
    console.error("[bookings/lookup] Error:", error);
    return NextResponse.json(
      { error: "Unable to look up booking right now." },
      { status: 500 }
    );
  }
}
