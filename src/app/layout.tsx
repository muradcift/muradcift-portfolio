import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

const SITE_TITLE =
  "Muhammed Murad Ciftci: MCP, automation, and on-chain tooling";
const SITE_DESCRIPTION =
  "Murad Ciftci (muradcift) builds MCP servers, Python and Telegram automation, and on-chain developer tools. Live projects include AevumGuard and Cartograph.";

const metadataOrigin = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(metadataOrigin),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    type: "website",
    siteName: "Murad Ciftci",
    images: [
      {
        url: "/media/aevumguard-benchmark.png",
        width: 1280,
        height: 800,
        alt: "AevumGuard benchmark page showing 32 of 32 scenarios passing and a signed audit receipt",
      },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#F5F6F4",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Schibsted+Grotesk:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
