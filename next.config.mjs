/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "**.supabase.co", pathname: "/storage/v1/object/public/**" }],
  },
  eslint: { ignoreDuringBuilds: true },
  async redirects() {
    return [{ source: "/terms-and-conditions", destination: "/terms", permanent: true }];
  },
};

export default nextConfig;
