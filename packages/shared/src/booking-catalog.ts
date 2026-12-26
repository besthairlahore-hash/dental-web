export interface BookingServiceOption {
  id: string;
  title: string;
  description: string;
  duration: string;
  priceLabel: string;
  icon: string;
}

export interface BookingDoctorOption {
  id: string;
  name: string;
  specialty: string;
  imageUrl: string;
}

export const BOOKING_SERVICES: BookingServiceOption[] = [
  {
    id: "new-patient-exam",
    title: "New Patient Exam & Cleaning",
    description: "Comprehensive exam, digital X-rays, and gentle polish.",
    duration: "60 min",
    priceLabel: "$185",
    icon: "dentistry",
  },
  {
    id: "general-cleanings",
    title: "Routine Hygiene & Polish",
    description: "6-month preventive cleaning and gum health check.",
    duration: "45 min",
    priceLabel: "$135",
    icon: "clean_hands",
  },
  {
    id: "invisalign-aligners",
    title: "Invisalign Consultation",
    description: "3D digital smile scan and custom aligner timeline.",
    duration: "30 min",
    priceLabel: "Complimentary",
    icon: "sentiment_satisfied",
  },
  {
    id: "cosmetic-whitening",
    title: "Teeth Whitening",
    description: "Sensitivity-free brightening in a single studio visit.",
    duration: "60 min",
    priceLabel: "$295",
    icon: "auto_awesome",
  },
  {
    id: "implants-crowns",
    title: "Porcelain Veneers & Crowns Consult",
    description: "Shade matching and custom smile design preview.",
    duration: "45 min",
    priceLabel: "$120",
    icon: "flare",
  },
  {
    id: "emergency-care",
    title: "Emergency / Toothache Visit",
    description: "Same-day pain relief, X-ray, and repair plan.",
    duration: "45 min",
    priceLabel: "$95",
    icon: "emergency",
  },
];

export const BOOKING_DOCTORS: BookingDoctorOption[] = [
  {
    id: "elena-vance",
    name: "Dr. Elena Vance, DDS",
    specialty: "Cosmetic & Preventive",
    imageUrl: "/images/team/elena-vance.jpg",
  },
  {
    id: "marcus-chen",
    name: "Dr. Marcus Chen, DMD",
    specialty: "Invisalign & Orthodontics",
    imageUrl:
      "/images/placeholder-studio.svg",
  },
  {
    id: "priya-nair",
    name: "Dr. Priya Nair, DDS",
    specialty: "Family & Preventive",
    imageUrl:
      "/images/placeholder-studio.svg",
  },
  {
    id: "david-kim",
    name: "Dr. David Kim, DDS",
    specialty: "Restorative & Urgent Care",
    imageUrl:
      "/images/placeholder-studio.svg",
  },
];

export const ALL_TIME_SLOTS = {
  morning: ["8:30 AM", "9:15 AM", "10:00 AM", "11:15 AM"],
  afternoon: ["1:00 PM", "2:15 PM", "3:30 PM", "4:15 PM"],
  evening: ["5:00 PM", "5:30 PM"],
} as const;

export const FLAT_TIME_SLOTS = [
  ...ALL_TIME_SLOTS.morning,
  ...ALL_TIME_SLOTS.afternoon,
  ...ALL_TIME_SLOTS.evening,
];

export function getServiceById(id: string): BookingServiceOption {
  return (
    BOOKING_SERVICES.find((s) => s.id === id) ||
    BOOKING_SERVICES[0]
  );
}

export function getDoctorNameById(id: string): string {
  if (id === "any") return "Any Available Provider";
  return (
    BOOKING_DOCTORS.find((d) => d.id === id)?.name || "Any Available Provider"
  );
}
