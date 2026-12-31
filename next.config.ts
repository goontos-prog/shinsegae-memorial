import path from "path";
import { fileURLToPath } from "url";
import type { NextConfig } from "next";

const projectDir = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  outputFileTracingRoot: projectDir,
  turbopack: {
    root: projectDir,
  },
};

export default nextConfig;
