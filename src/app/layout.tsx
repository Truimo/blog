import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import {
  blogDescription,
  blogIcon,
  blogKeywords,
  blogLink,
  blogName,
  blogTitle,
  umamiId,
  umamiScript,
} from "@/lib/site-info";

import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(blogLink),
  title: {
    default: blogTitle,
    template: `%s - ${blogTitle}`,
  },
  description: blogDescription,
  keywords: blogKeywords,
  icons: {
    icon: [{ url: blogIcon, type: "image/png", sizes: "500x500" }],
  },
  verification: {
    google: "GdFb_xYFw9Ait8bFcxGoIPoZwD1BfatxIpEXznZdpUE",
  },
  openGraph: {
    siteName: blogName,
    type: "website",
    images: [{ url: blogIcon }],
  },
  twitter: {
    card: "summary_large_image",
  },
};

export const viewport: Viewport = {
  // 让浏览器自带的滚动条与表单控件跟随系统深浅；静态导出，不会把路由变动态
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fcfcfb" },
    { media: "(prefers-color-scheme: dark)", color: "#111110" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-CN">
      <head>
        <link href="/fonts/noto-serif-sc.css" rel="stylesheet" />
        {/* RSS 自动发现：静态壳中稳定输出，不依赖 metadata 流式渲染 */}
        <link
          rel="alternate"
          type="application/rss+xml"
          title={blogTitle}
          href={`${blogLink}/feed`}
        />
      </head>
      <body>
        <a className="skip-link" href="#main">
          跳到正文
        </a>
        <Header />
        <main className="main" id="main" tabIndex={-1}>
          {children}
        </main>
        <Footer />
        <Analytics />
        <Script
          strategy="afterInteractive"
          src={umamiScript}
          data-website-id={umamiId}
        />
      </body>
    </html>
  );
}
