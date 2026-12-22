import type { NextConfig } from "next";

const scenario = process.env.CLEAN_LAP_FIXTURE_SCENARIO;
const nextConfig: NextConfig = {
  ...(scenario === "season" || scenario === "offseason"
    ? { distDir: `.next/e2e-${scenario}` }
    : {}),
};

export default nextConfig;
