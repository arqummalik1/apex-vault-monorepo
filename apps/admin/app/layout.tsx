import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeBoot } from "@/components/theme-boot";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Apex Vault Admin",
  description: "Standalone admin console for the Apex Vault startup perks platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <ThemeBoot />
        {children}
      </body>
    </html>
  );
}
