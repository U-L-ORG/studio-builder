import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  // The bottom left corner holds the account menu.
  devIndicators: { position: "bottom-right" },
};

export default config;
