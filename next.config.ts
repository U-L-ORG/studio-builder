import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  // The bottom left corner holds the account menu.
  devIndicators: { position: "bottom-right" },
  poweredByHeader: false,
  redirects: async () => [{ source: "/manual", destination: "/manual/index.html", permanent: false }],
  // The builder is on a public address: other sites can't put it in a frame, and its links don't leak project or invite addresses.
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    },
  ],
};

export default config;
