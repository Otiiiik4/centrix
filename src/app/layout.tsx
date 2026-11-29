import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#22d3ee",
};

export const metadata: Metadata = {
  title: "Centrix | Integrovaná Stavební Platforma",
  description: "Multi-tenant B2B platforma pro koordinaci stavebních projektů, týmů a zón v reálném čase.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Centrix",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.svg", type: "image/svg+xml" },
    ],
    apple: "/icons/icon-192.svg",
  },
};

import { CentrixProvider } from "@/lib/CentrixContext";
import { ToastProvider } from "@/lib/ToastContext";
import { GlobalCommandPalette } from "@/components/GlobalCommandPalette";
import { AIChatWidget } from "@/components/AIChatWidget";
import { OnboardingTour } from "@/components/OnboardingTour";
import { AmbientBackground } from "@/components/AmbientBackground";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="cs"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <CentrixProvider>
          <AmbientBackground />
          <ToastProvider>
            <GlobalCommandPalette />
            <OnboardingTour />
            <AIChatWidget />
            {children}
          </ToastProvider>
        </CentrixProvider>
      </body>
    </html>
  );
}
