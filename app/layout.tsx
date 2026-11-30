import type { Metadata, Viewport } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";
import { TimezoneProvider } from "@/components/TimezoneProvider";
import ScrollTop from "@/components/ScrollTop";

const cairo = Cairo({ subsets: ["arabic", "latin"], variable: "--font-cairo", display: "swap" });

export const metadata: Metadata = {
  title: { default: "جدول المباريات | هوت لايف", template: "%s | هوت لايف" },
  description: "جدول مباريات اليوم والأمس والغد مع النتائج المباشرة والقنوات الناقلة والتغطية قبل المباراة.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#29a9e1",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable}>
      <body className="min-h-screen font-sans">
        <TimezoneProvider>
          {children}
          <ScrollTop />
        </TimezoneProvider>
      </body>
    </html>
  );
}
