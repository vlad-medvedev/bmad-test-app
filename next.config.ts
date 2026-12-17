import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Sass-модули ищем и в src/styles, чтобы писать `@use "tokens" as t;`
  sassOptions: {
    loadPaths: [path.join(process.cwd(), "src/styles")],
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
