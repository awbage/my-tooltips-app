import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "iClarus — Tooltips, announcements & onboarding",
  description: "Add tooltips, announcements and onboarding tours to any website.",
  icons: {
    icon: "/icon128.png",
    apple: "/icon128.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Script src="https://sdk-seven.vercel.app/sdk.js?id=112" strategy="beforeInteractive" />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
