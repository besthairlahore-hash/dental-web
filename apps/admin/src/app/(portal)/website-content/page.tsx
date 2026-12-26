"use client";

import React, { useEffect, useState } from "react";
import { CloudinaryUploader } from "@/components/CloudinaryUploader";
import {
  DEFAULT_WEBSITE_CONTENT,
  type WebsiteContentConfig,
} from "@brightnest/shared/website-content";
import { BOOKING_DOCTORS, BOOKING_SERVICES } from "@brightnest/shared/booking-catalog";

export default function AdminWebsiteContentPage() {
  const [content, setContent] = useState<WebsiteContentConfig>(
    DEFAULT_WEBSITE_CONTENT
  );
  const [selectedServiceId, setSelectedServiceId] = useState(
    BOOKING_SERVICES[0].id
  );
  const [selectedDoctorId, setSelectedDoctorId] = useState(
    BOOKING_DOCTORS[0].id
  );
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/staff/website-content")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setContent(d);
      })
      .catch(() => {});
  }, []);

  async function saveContent(next: WebsiteContentConfig) {
    setSaving(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/staff/website-content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      if (res.ok) {
        setStatusMsg("Saved to Firestore — public website updated.");
      } else {
        setStatusMsg("Failed to save website content.");
      }
    } catch {
      setStatusMsg("Network error while saving.");
    } finally {
      setSaving(false);
    }
  }

  function buildCloudinaryUrl(publicId: string, format: string) {
    const cloudName =
      process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "demo";
    const ext = format ? `.${format}` : "";
    return `https://res.cloudinary.com/${cloudName}/image/upload/${publicId}${ext}`;
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div>
        <h1 className="font-display text-headline-lg text-navy-text">
          Website Content &amp; Media
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Replace hero, service, doctor, and gallery images via signed
          Cloudinary uploads
        </p>
      </div>

      {statusMsg && (
        <div className="rounded-md bg-soft-blue border border-button-blue/40 px-4 py-3 font-label text-label-md text-navy-text">
          {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
        {/* Hero Copy & Hero Image */}
        <div className="rounded-xl bg-light-surface border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col gap-4">
          <h2 className="font-headline text-title-lg text-navy-text">
            Hero Section
          </h2>
          <textarea
            rows={2}
            value={content.heroHeadline || ""}
            onChange={(e) =>
              setContent({ ...content, heroHeadline: e.target.value })
            }
            className="rounded-md border border-light-outline-variant px-3.5 py-2.5 font-body text-body-md text-navy-text"
          />
          <CloudinaryUploader
            folder="dentists-web/public"
            label="Replace Hero Image"
            onUploaded={(asset) => {
              const url = buildCloudinaryUrl(asset.publicId, asset.format);
              const next = { ...content, heroImageUrl: url };
              setContent(next);
              saveContent(next);
            }}
          />
          <button
            type="button"
            disabled={saving}
            onClick={() => saveContent(content)}
            className="px-4 py-2.5 rounded-md bg-button-blue text-light-on-primary font-label text-label-md w-fit cursor-pointer"
          >
            {saving ? "Saving..." : "Save Hero Copy"}
          </button>
        </div>

        {/* Service Image */}
        <div className="rounded-xl bg-light-surface border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col gap-4">
          <h2 className="font-headline text-title-lg text-navy-text">
            Service Card Image
          </h2>
          <select
            value={selectedServiceId}
            onChange={(e) => setSelectedServiceId(e.target.value)}
            className="rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md text-navy-text"
          >
            {BOOKING_SERVICES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
          <CloudinaryUploader
            folder="dentists-web/public"
            label="Upload Service Image"
            onUploaded={(asset) => {
              const url = buildCloudinaryUrl(asset.publicId, asset.format);
              const next = {
                ...content,
                serviceImages: {
                  ...(content.serviceImages || {}),
                  [selectedServiceId]: url,
                },
              };
              setContent(next);
              saveContent(next);
            }}
          />
        </div>

        {/* Doctor Image */}
        <div className="rounded-xl bg-light-surface border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col gap-4">
          <h2 className="font-headline text-title-lg text-navy-text">
            Doctor Portrait
          </h2>
          <select
            value={selectedDoctorId}
            onChange={(e) => setSelectedDoctorId(e.target.value)}
            className="rounded-md border border-light-outline-variant px-3 py-2 font-body text-body-md text-navy-text"
          >
            {BOOKING_DOCTORS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <CloudinaryUploader
            folder="dentists-web/public"
            label="Upload Doctor Portrait"
            onUploaded={(asset) => {
              const url = buildCloudinaryUrl(asset.publicId, asset.format);
              const next = {
                ...content,
                doctorImages: {
                  ...(content.doctorImages || {}),
                  [selectedDoctorId]: url,
                },
              };
              setContent(next);
              saveContent(next);
            }}
          />
        </div>

        {/* Studio Gallery Image */}
        <div className="rounded-xl bg-light-surface border border-light-outline-variant p-gutter-lg shadow-sm flex flex-col gap-4">
          <h2 className="font-headline text-title-lg text-navy-text">
            Studio Gallery ({(content.galleryImages || []).length} images)
          </h2>
          <CloudinaryUploader
            folder="dentists-web/public"
            label="Add Gallery Image"
            onUploaded={(asset) => {
              const url = buildCloudinaryUrl(asset.publicId, asset.format);
              const next = {
                ...content,
                galleryImages: [url, ...(content.galleryImages || [])],
              };
              setContent(next);
              saveContent(next);
            }}
          />
        </div>
      </div>
    </div>
  );
}
