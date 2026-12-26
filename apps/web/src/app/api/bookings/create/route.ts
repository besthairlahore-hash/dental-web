import { NextRequest, NextResponse } from "next/server";
import { getAdminFirestore } from "@brightnest/shared/firebase-admin";
import {
  BOOKING_DOCTORS,
  getDoctorNameById,
  getServiceById,
} from "@brightnest/shared/booking-catalog";
import {
  buildSlotKey,
  createBookingAccessToken,
  generateLongBookingCode,
  normalizePhone,
} from "@brightnest/shared/booking-security";
import { notifyStaffViaPush } from "@brightnest/shared/staff-push";

interface CreateBookingBody {
  serviceId: string;
  doctorId: string;
  date: string;
  time: string;
  patientType: "new" | "returning";
  patientName: string;
  dob: string;
  phone: string;
  email: string;
  note?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CreateBookingBody;
    const {
      serviceId,
      doctorId,
      date,
      time,
      patientType,
      patientName,
      dob,
      phone,
      email,
      note,
    } = body;

    if (
      !serviceId ||
      !doctorId ||
      !date ||
      !time ||
      !patientName?.trim() ||
      !dob?.trim() ||
      !phone?.trim() ||
      !email?.trim()
    ) {
      return NextResponse.json(
        { error: "All required booking fields must be provided." },
        { status: 400 }
      );
    }

    const normalizedPhone = normalizePhone(phone);
    if (normalizedPhone.length < 7) {
      return NextResponse.json(
        { error: "Please enter a valid mobile phone number." },
        { status: 400 }
      );
    }

    const service = getServiceById(serviceId);
    const doctorName = getDoctorNameById(doctorId);
    const bookingId = generateLongBookingCode();
    const db = getAdminFirestore();

    const createdBooking = await db.runTransaction(async (tx) => {
      let assignedDoctorId = doctorId;
      let assignedDoctorName = doctorName;
      let slotRef = db
        .collection("slots")
        .doc(buildSlotKey(assignedDoctorId, date, time));

      if (doctorId === "any") {
        let foundDoctor: (typeof BOOKING_DOCTORS)[number] | null = null;
        for (const doc of BOOKING_DOCTORS) {
          const candidateRef = db
            .collection("slots")
            .doc(buildSlotKey(doc.id, date, time));
          const candidateSnap = await tx.get(candidateRef);
          if (!candidateSnap.exists || candidateSnap.data()?.status !== "booked") {
            foundDoctor = doc;
            slotRef = candidateRef;
            break;
          }
        }
        if (!foundDoctor) {
          throw new Error("SLOT_TAKEN");
        }
        assignedDoctorId = foundDoctor.id;
        assignedDoctorName = foundDoctor.name;
      } else {
        const slotSnap = await tx.get(slotRef);
        if (slotSnap.exists && slotSnap.data()?.status === "booked") {
          throw new Error("SLOT_TAKEN");
        }
      }

      const now = Date.now();
      const bookingRecord = {
        bookingId,
        serviceId: service.id,
        serviceTitle: service.title,
        duration: service.duration,
        priceLabel: service.priceLabel,
        doctorId: assignedDoctorId,
        doctorName: assignedDoctorName,
        date,
        time,
        patientType: patientType === "returning" ? "returning" : "new",
        patientName: patientName.trim(),
        dob: dob.trim(),
        phone: phone.trim(),
        normalizedPhone,
        email: email.trim().toLowerCase(),
        note: (note || "").trim().slice(0, 500),
        status: "pending",
        slotKey: slotRef.id,
        createdAt: now,
        updatedAt: now,
      };

      tx.set(slotRef, {
        status: "booked",
        bookingId,
        doctorId: assignedDoctorId,
        date,
        time,
        updatedAt: now,
      });

      tx.set(db.collection("bookings").doc(bookingId), bookingRecord);

      tx.set(db.collection("notifications").doc(), {
        type: "new_booking",
        title: "New Pending Booking",
        message: `${bookingRecord.patientName} requested ${service.title} on ${date} at ${time} (${assignedDoctorName}).`,
        bookingId,
        read: false,
        createdAt: now,
      });

      return bookingRecord;
    });

    const accessToken = createBookingAccessToken(
      createdBooking.bookingId,
      createdBooking.normalizedPhone
    );

    await notifyStaffViaPush({
      title: "New Pending Booking",
      body: `${createdBooking.patientName} • ${createdBooking.serviceTitle} (${createdBooking.date} ${createdBooking.time})`,
      url: "/appointments",
    });

    return NextResponse.json({
      booking: createdBooking,
      accessToken,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "SLOT_TAKEN") {
      return NextResponse.json(
        { error: "That time slot was just reserved by another patient. Please pick a different time." },
        { status: 409 }
      );
    }
    console.error("[bookings/create] Error:", error);
    return NextResponse.json(
      { error: "Unable to create booking right now. Please try again." },
      { status: 500 }
    );
  }
}
