"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import {
  DEMO_ADMIN_APPOINTMENTS,
  type AdminAppointmentRecord,
} from "@brightnest/shared/admin-demo-data";
import { BOOKING_DOCTORS } from "@brightnest/shared/booking-catalog";

export default function AdminCalendarPage() {
  const [appointments, setAppointments] = useState<AdminAppointmentRecord[]>(
    DEMO_ADMIN_APPOINTMENTS
  );

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch("/api/staff/bookings");
        if (!res.ok) return;
        const data = (await res.json()) as {
          bookings?: AdminAppointmentRecord[];
        };
        if (active && data.bookings && data.bookings.length > 0) {
          setAppointments([...data.bookings, ...DEMO_ADMIN_APPOINTMENTS]);
        }
      } catch {
        // Ignore if offline
      }
    }
    load();
    const timer = setInterval(load, 15000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div>
        <h1 className="font-display text-headline-lg text-navy-text">
          Clinic Calendar
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Live provider schedule columns across Suites 1–4
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        {BOOKING_DOCTORS.map((doc) => {
          const docAppts = appointments.filter((a) =>
            a.doctorName.includes(doc.name.split(",")[0])
          );
          return (
            <div
              key={doc.id}
              className="rounded-xl bg-light-surface border border-light-outline-variant p-gutter-md shadow-sm flex flex-col gap-3"
            >
              <div className="flex items-center gap-2.5 pb-2 border-b border-light-outline-variant/60">
                <Image
                  width={36}
                  height={36}
                  src={doc.imageUrl}
                  alt={doc.name}
                  className="w-9 h-9 rounded-full object-cover object-top"
                />
                <div className="min-w-0">
                  <p className="font-headline text-label-md text-navy-text truncate">
                    {doc.name}
                  </p>
                  <p className="font-label text-label-sm text-button-blue truncate">
                    {doc.specialty}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                {docAppts.length === 0 ? (
                  <p className="font-body text-body-md text-light-on-surface-variant py-4 text-center">
                    Open schedule
                  </p>
                ) : (
                  docAppts.map((appt) => (
                    <div
                      key={appt.bookingId}
                      className="rounded-md bg-soft-blue/70 border border-light-outline-variant p-3 flex flex-col gap-1"
                    >
                      <div className="flex items-center justify-between text-label-sm font-label">
                        <span className="text-button-blue">{appt.time}</span>
                        <span className="text-light-on-surface-variant">
                          {appt.status}
                        </span>
                      </div>
                      <p className="font-headline text-label-md text-navy-text">
                        {appt.patientName}
                      </p>
                      <p className="font-label text-label-sm text-light-on-surface-variant">
                        {appt.serviceTitle} ({appt.date})
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
