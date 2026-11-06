import type { Metadata, Viewport } from "next";
import { AudioProvider } from "@/lib/audio/AudioContext";
import { CrtProvider } from "@/lib/crt/CrtContext";
import { CrtOverlay } from "@/components/CrtOverlay";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#07050a",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "https://shador.onrender.com"
  ),
  title: "SHADOR",
  description:
    "Passive attack surface intelligence, DNS security, SPF/DMARC spoofability index, SSL cryptographic posture, and autonomous threat modeling.",
  icons: {
    icon: [
      { url: "/favicon-32x32.png?v=2", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png?v=2", sizes: "16x16", type: "image/png" },
    ],
    shortcut: "/favicon.ico?v=2",
    apple: [
      { url: "/apple-touch-icon.png?v=2", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/manifest.json?v=2",
  openGraph: {
    title: "SHADOR",
    description:
      "Enterprise-grade passive reconnaissance, attack surface mapping, cryptographic posture auditing, and autonomous threat modeling.",
    url: "/",
    siteName: "SHADOR",
    images: [
      {
        url: "/shador-oni-logo.jpg?v=2",
        width: 736,
        height: 736,
        alt: "SHADOR Reconnaissance Engine",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SHADOR",
    description:
      "Passive attack surface intelligence, DNS spoofability auditing, SSL cryptographic posture, and autonomous threat modeling.",
    images: ["/shador-oni-logo.jpg?v=2"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark h-full antialiased">
      <head>
        <link rel="icon" href="/favicon.ico?v=2" sizes="any" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png?v=2" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png?v=2" />
        <link rel="shortcut icon" href="/favicon.ico?v=2" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=2" />
      </head>
      <body className="min-h-full flex flex-col bg-deep-void text-[#f7f4ee] font-sans selection:bg-amber-500/30 selection:text-amber-100">
        <AudioProvider>
          <CrtProvider>
            {children}
            <CrtOverlay />
          </CrtProvider>
        </AudioProvider>
      </body>
    </html>
  );
}
