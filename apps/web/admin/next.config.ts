import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@brightnest/shared"],
  serverExternalPackages: ["firebase-admin"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
};

export default nextConfig;
