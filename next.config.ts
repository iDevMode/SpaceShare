import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    // The favourites page was renamed Wishlist (GLOSSARY.md).
    return [{ source: "/dashboard/user/favorites", destination: "/wishlist", permanent: true }];
  },
};

export default nextConfig;
