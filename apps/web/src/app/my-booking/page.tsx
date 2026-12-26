"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { PublicShell } from "@/components/PublicShell";
import { CLINIC_INFO } from "@brightnest/shared/demoData";
import {
  saveVerifiedBookingSession,
  type VerifiedBookingRecord,
} from "@/lib/booking-store";

export default function MyBookingLookupPage() {
  const router = useRouter();
  const [bookingId, setBookingId] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/bookings/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: bookingId.trim(),
          phone: phone.trim(),
        }),
      });
      const data = (await res.json()) as {
        booking?: VerifiedBookingRecord;
        accessToken?: string;
        error?: string;
      };
      if (!res.ok || !data.booking || !data.accessToken) {
        setError(data.error || "No matching booking found.");
        return;
      }
      saveVerifiedBookingSession({
        booking: data.booking,
        accessToken: data.accessToken,
      });
      router.push("/manage-booking");
    } catch {
      setError("Network error while looking up booking.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <PublicShell>
      <section className="bg-gradient-to-b from-soft-blue/70 to-light-surface py-gutter-2xl lg:py-section">
        <div className="max-w-xl mx-auto px-gutter-md flex flex-col items-center gap-gutter-lg">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface border border-light-outline-variant font-label text-label-sm text-button-blue">
            <span
              className="material-symbols-outlined text-sm"
              aria-hidden="true"
            >
              lock
            </span>
            <span>No account or password needed</span>
          </span>

          <div className="text-center">
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-navy-text text-balance">
              Manage your booking
            </h1>
            <p className="font-body text-body-md lg:text-body-lg text-light-on-surface-variant mt-2">
              View, reschedule, or cancel your visit using your Booking Code and
              phone number.
            </p>
          </div>

          <div className="w-full rounded-xl bg-light-surface border border-light-outline-variant p-gutter-lg lg:p-gutter-xl shadow-xl shadow-navy-text/10 flex flex-col gap-gutter-md">
            {error && (
              <div
                role="alert"
                className="rounded-md bg-light-error/10 border border-light-error/30 px-4 py-3 font-body text-body-md text-light-error"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleLookup} className="flex flex-col gap-gutter-md">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="bookingId"
                  className="font-label text-label-md text-navy-text"
                >
                  Booking Code *
                </label>
                <input
                  id="bookingId"
                  type="text"
                  required
                  value={bookingId}
                  onChange={(e) => setBookingId(e.target.value)}
                  placeholder="E.G. BN-9F3K8P2Q7M4X"
                  className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-3 font-body text-body-md text-navy-text uppercase focus:border-button-blue focus:outline-none"
                />
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Found on your appointment pass or PDF voucher.
                </span>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="lookupPhone"
                  className="font-label text-label-md text-navy-text"
                >
                  Phone Number *
                </label>
                <input
                  id="lookupPhone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(555) 019-2834"
                  className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-3 font-body text-body-md text-navy-text focus:border-button-blue focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 px-gutter-lg py-3.5 rounded-md bg-button-blue text-light-on-primary font-label text-label-lg hover:bg-light-on-primary-container disabled:opacity-60 transition-colors cursor-pointer"
              >
                <span>{loading ? "Checking..." : "Find My Booking"}</span>
                <span
                  className="material-symbols-outlined text-lg"
                  aria-hidden="true"
                >
                  search
                </span>
              </button>
            </form>
          </div>

          <div className="w-full rounded-xl bg-light-surface border border-light-outline-variant p-gutter-md flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-soft-blue border border-light-outline-variant text-button-blue flex items-center justify-center shrink-0">
                <span
                  className="material-symbols-outlined text-xl"
                  aria-hidden="true"
                >
                  support_agent
                </span>
              </div>
              <div>
                <p className="font-headline text-title-md text-navy-text">
                  Lost your booking code?
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Our front desk can look it up in seconds.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={CLINIC_INFO.phoneHref}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-light-outline-variant bg-light-surface font-label text-label-md text-navy-text hover:border-button-blue tabular-nums"
              >
                <span
                  className="material-symbols-outlined text-base text-button-blue"
                  aria-hidden="true"
                >
                  call
                </span>
                <span>{CLINIC_INFO.phoneDisplay}</span>
              </a>
              <a
                href={`mailto:${CLINIC_INFO.email}`}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-light-outline-variant bg-light-surface font-label text-label-md text-navy-text hover:border-button-blue"
              >
                <span
                  className="material-symbols-outlined text-base text-button-blue"
                  aria-hidden="true"
                >
                  mail
                </span>
                <span>Email</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
