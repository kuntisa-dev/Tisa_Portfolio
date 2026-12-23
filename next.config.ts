import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // hide the round "N" button in development; build and runtime errors still show
  devIndicators: false,
  // another local server holds localhost:3000 on IPv6, so the site is opened at 127.0.0.1 in development
  allowedDevOrigins: ["127.0.0.1"],
};

export default nextConfig;
