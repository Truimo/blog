import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  reactCompiler: true,
  typedRoutes: true,
  experimental: {
    turbopackRustReactCompiler: true,
  },
  async redirects() {
    return [
      // 旧文章路径永久重定向（308）
      { source: "/posts/:slug", destination: "/post/:slug", permanent: true },
    ];
  },
};

export default nextConfig;
