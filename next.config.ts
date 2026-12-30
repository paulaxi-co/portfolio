import type { NextConfig } from "next";

// The home page is the static 3D portfolio in public/unpack.
// The concept projects are static pages in public/unpack too, served at /project/<name>.
const nextConfig: NextConfig = {
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/unpack/index.html" },
        { source: "/project/:id(bacano|jaguar|kopis)", destination: "/unpack/:id.html" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async redirects() {
    return [
      { source: "/about", destination: "/#about", permanent: false },
      { source: "/project", destination: "/#history", permanent: false },
      { source: "/project/gopass", destination: "/#history", permanent: false },
      { source: "/project/irth", destination: "/#irth", permanent: false },
    ];
  },
};

export default nextConfig;
