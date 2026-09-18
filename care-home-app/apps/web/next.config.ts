import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    // Seed data uses pravatar.cc placeholder avatars for residents.
    remotePatterns: [{ protocol: 'https', hostname: 'i.pravatar.cc' }],
  },
}

export default nextConfig
