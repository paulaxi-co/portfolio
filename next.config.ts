import type { NextConfig } from "next";

// The home page is the static 3D portfolio in public/unpack.
// Case studies keep their own Next.js pages under /project/[projectId].
const nextConfig: NextConfig = {
  async rewrites() {
    return {
      beforeFiles: [{ source: "/", destination: "/unpack/index.html" }],
      afterFiles: [],
      fallback: [],
    };
  },
  async redirects() {
    return [
      { source: "/about", destination: "/#about", permanent: false },
      { source: "/project", destination: "/#history", permanent: false },
      { source: "/project/irth", destination: "/#irth", permanent: false },
    ];
  },
};

export default nextConfig;
