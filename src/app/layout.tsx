import type { Metadata, Viewport } from "next";
import { Geist, Playfair_Display } from "next/font/google";
import FloatingButtons from "@/components/FloatingButtons";
import NavigationProgress from "@/components/NavigationProgress";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["700", "800", "900"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#0d9488",
};

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
  title: {
    default: "Aadarshini Hospital | Caring For You, For Life",
    template: "%s | Aadarshini Hospital",
  },
  description:
    "Aadarshini Hospital - Trusted specialty healthcare in Marandahalli, Tamil Nadu. Quality medical services.",
  icons: {
    icon: "/images/hospital-logo.png",
    apple: "/images/hospital-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
      <html
        lang="en"
        data-scroll-behavior="smooth"
        className={`${geistSans.variable} ${playfairDisplay.variable} h-full antialiased`}
      >
        <body className="min-h-full flex flex-col overflow-x-hidden">
          <NavigationProgress />
          {children}
          <FloatingButtons />
        </body>
      </html>
    );
  }
