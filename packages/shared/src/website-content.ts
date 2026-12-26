export interface WebsiteContentConfig {
  heroHeadline?: string;
  heroImageUrl?: string;
  mobileHeroImageUrl?: string;
  serviceImages?: Record<string, string>;
  doctorImages?: Record<string, string>;
  galleryImages?: string[];
  updatedAt?: number;
  updatedBy?: string;
}

export const DEFAULT_WEBSITE_CONTENT: Required<
  Pick<
    WebsiteContentConfig,
    "heroHeadline" | "heroImageUrl" | "mobileHeroImageUrl" | "serviceImages" | "doctorImages" | "galleryImages"
  >
> = {
  heroHeadline: "Brighter, healthier smiles for every stage of life",
  heroImageUrl: "/images/desktop_home_1.jpg",
  mobileHeroImageUrl: "/images/mobile_home_1.jpg",
  serviceImages: {
    "general-cleanings": "/images/services/services-1.jpg",
    "cosmetic-whitening": "/images/placeholder-studio.svg",
    "invisalign-aligners": "/images/services/invisalign-1.jpg",
    "implants-crowns": "/images/placeholder-studio.svg",
    "pediatric-family": "/images/new-patients-lounge.jpg",
    "emergency-care": "/images/services/emergency-1.jpg",
  },
  doctorImages: {
    "elena-vance": "/images/team/elena-vance.jpg",
    "marcus-chen": "/images/placeholder-studio.svg",
    "priya-nair": "/images/placeholder-studio.svg",
    "david-kim": "/images/placeholder-studio.svg",
    "sophia-reyes": "/images/placeholder-studio.svg",
    "noah-brooks": "/images/placeholder-studio.svg",
  },
  galleryImages: [
    "/images/about_1.jpg",
    "/images/new-patients-lounge.jpg",
    "/images/services/services-1.jpg",
    "/images/services/invisalign-1.jpg",
  ],
};
