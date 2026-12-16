import type { NextConfig } from "next";

// Supabase: next/image sources, browser uploads (admin) and MP4 video playback.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL) : null;
const supabaseIsLocal = supabaseUrl ? ["localhost", "127.0.0.1"].includes(supabaseUrl.hostname) : false;
const supabaseOrigin = supabaseUrl?.origin ?? "";
const isDev = process.env.NODE_ENV === "development";

/**
 * Content Security Policy without nonces: nonces need fully dynamic rendering,
 * which Partial Prerendering (cacheComponents) does not allow. See
 * node_modules/next/dist/docs/app/guides/content-security-policy.md.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${supabaseOrigin} https://i.ytimg.com`,
  "font-src 'self'",
  `media-src 'self' ${supabaseOrigin}`,
  `connect-src 'self' ${supabaseOrigin}${isDev ? " ws: wss:" : ""}`,
  "frame-src https://www.youtube-nocookie.com https://player.vimeo.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
]
  .map((d) => d.replace(/\s+/g, " ").trim())
  .join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      ...(supabaseUrl
        ? [
            {
              protocol: supabaseUrl.protocol.replace(":", "") as "http" | "https",
              hostname: supabaseUrl.hostname,
              port: supabaseUrl.port,
              pathname: "/storage/v1/object/public/**",
            },
          ]
        : []),
      { protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" },
    ],
    // Only for a local Supabase (npx supabase start) during development.
    dangerouslyAllowLocalIP: supabaseIsLocal,
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // www.kojobyte.com → kojobyte.com (ROADMAP.md section 12). Vercel adds HTTPS.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.kojobyte.com" }],
        destination: "https://kojobyte.com/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
