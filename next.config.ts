import type { NextConfig } from "next";
const nextConfig: NextConfig = { poweredByHeader: false, images: { formats: ["image/avif", "image/webp"], qualities: [55, 65, 75], minimumCacheTTL: 86400 } };
export default nextConfig;

