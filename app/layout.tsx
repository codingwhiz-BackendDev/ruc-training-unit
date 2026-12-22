import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist } from "next/font/google";
import { PwaRegister } from "@/components/portal/pwa-register";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  title: "Chapel of Power | Training Department",
  description:
    "Redeemer’s University Chapel of Power Training Department — grow in God’s Word through Believers, Baptismal and Workers in Training programmes.",
  openGraph: {
    title: "Chapel of Power | Training Department",
    description: "A guided journey through Scripture, community and service.",
    type: "website",
    images: [
      {
        url: "/images/group-bible-study.jpg",
        width: 1500,
        height: 1000,
        alt: "Students studying the Bible together",
      },
    ],
  },
  generator: "v0.app",
  icons: {
    icon: [
      {
        url: "/images/pwa-icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        url: "/images/pwa-icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
    apple: [
      {
        url: "/images/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#102b4d",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${bricolage.variable} bg-background`}
    >
      <body className="font-sans antialiased">
        {children}
        <PwaRegister />
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  );
}
