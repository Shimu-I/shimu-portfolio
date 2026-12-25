import type { NextConfig } from "next";

const config: NextConfig = {
  // Room for a 4 MB upload plus the rest of the form.
  experimental: { serverActions: { bodySizeLimit: "4.4mb" } },
};

export default config;
