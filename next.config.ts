import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // 報告フォームの写真アップロードのため上限を引き上げる
    serverActions: {
      bodySizeLimit: "8mb",
    },
  },
};

export default nextConfig;
