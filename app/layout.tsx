import type React from "react"
import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import { getAppUrl } from "@/lib/app-url"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata: Metadata = {
  metadataBase: new URL(getAppUrl()),
  title: {
    default: "Bella Institute | Professional Learning Platform",
    template: "%s | Bella Institute",
  },
  description:
    "Quality PDF-based courses for IGCSE Revision and Professional CPD. Expert instruction in Mathematics, Sciences, Customer Service, and Leadership.",
  keywords: ["IGCSE", "revision", "CPD", "professional development", "online learning", "courses"],
  authors: [{ name: "Bella Institute" }],
  creator: "Bella Institute",
  openGraph: {
    type: "website",
    locale: "en_GB",
    url: "https://bellainstitute.com",
    siteName: "Bella Institute",
    title: "Bella Institute | Professional Learning Platform",
    description: "Quality PDF-based courses for IGCSE Revision and Professional CPD",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Bella Institute",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Bella Institute | Professional Learning Platform",
    description: "Quality PDF-based courses for IGCSE Revision and Professional CPD",
    images: ["/opengraph-image"],
  },
  generator: "Next.js",
  icons: {
    icon: [
      {
        url: "/icon-light-32x32.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icon-dark-32x32.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/apple-icon.png",
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#3b8a9a" },
    { media: "(prefers-color-scheme: dark)", color: "#5db8cc" },
  ],
  width: "device-width",
  initialScale: 1,
  userScalable: false,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans antialiased`}>
        <a href="#main-content" className="skip-to-content">
          Skip to main content
        </a>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
