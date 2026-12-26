import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BrightNest Dental — Brighter, Healthier Smiles for Every Stage of Life",
  description:
    "Gentle family, preventive, and cosmetic dentistry in a calm studio setting—with transparent pricing, digital 3D diagnostics, and same-week appointments.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
        />
      </head>
      <body className="bg-light-surface text-navy-text font-body antialiased selection:bg-light-primary-container selection:text-light-on-primary-container">
        {children}
      </body>
    </html>
  );
}
