import crypto from "node:crypto";

export const ACCESS_TOKEN_EXPIRY_MS = 2 * 60 * 60 * 1000; // 2 hours
export const LOOKUP_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
export const LOOKUP_RATE_LIMIT_MAX_ATTEMPTS = 5;

function getServerSigningSecret(): string {
  return (
    process.env.BOOKING_TOKEN_SECRET ||
    process.env.FIREBASE_PRIVATE_KEY ||
    "brightnest-dev-booking-secret-change-in-prod"
  );
}

export function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, "");
}

/**
 * Generates a long random booking code (e.g. BN-9F3K8P2Q7M4X) that cannot be guessed.
 */
export function generateLongBookingCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.randomBytes(12);
  let code = "";
  for (let i = 0; i < 12; i++) {
    code += alphabet[bytes[i] % alphabet.length];
  }
  return `BN-${code}`;
}

export function createBookingAccessToken(
  bookingId: string,
  normalizedPhone: string
): string {
  const exp = Date.now() + ACCESS_TOKEN_EXPIRY_MS;
  const payload = Buffer.from(
    JSON.stringify({ bookingId, phone: normalizedPhone, exp })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getServerSigningSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyBookingAccessToken(
  token: string,
  expectedBookingId?: string
): { valid: boolean; bookingId?: string; phone?: string } {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return { valid: false };
    const [payload, sig] = parts;
    const expectedSig = crypto
      .createHmac("sha256", getServerSigningSecret())
      .update(payload)
      .digest("base64url");

    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (
      sigBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(sigBuf, expectedBuf)
    ) {
      return { valid: false };
    }

    const decoded = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { bookingId: string; phone: string; exp: number };

    if (!decoded.bookingId || !decoded.exp || Date.now() > decoded.exp) {
      return { valid: false };
    }

    if (expectedBookingId && decoded.bookingId !== expectedBookingId) {
      return { valid: false };
    }

    return {
      valid: true,
      bookingId: decoded.bookingId,
      phone: decoded.phone,
    };
  } catch {
    return { valid: false };
  }
}

export function buildSlotKey(
  doctorId: string,
  date: string,
  time: string
): string {
  const cleanTime = time.replace(/[^a-zA-Z0-9]/g, "-").toLowerCase();
  return `${doctorId}_${date}_${cleanTime}`;
}
