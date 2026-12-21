import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  // The site importer drives a real browser from the server; Next shouldn't bundle it.
  serverExternalPackages: ["playwright-core"],
  // The bottom left corner holds the account menu.
  devIndicators: { position: "bottom-right" },
};

export default config;
