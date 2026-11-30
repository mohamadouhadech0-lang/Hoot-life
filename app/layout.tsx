import type { Metadata, Viewport } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";
import { TimezoneProvider } from "@/components/TimezoneProvider";
import ScrollTop from "@/components/ScrollTop";
import { getSiteIdentity } from "@/lib/site";
import { themeCss } from "@/lib/branding";
import { AUTO_DARK_SCRIPT } from "@/lib/ui";

const cairo = Cairo({ subsets: ["arabic", "latin"], variable: "--font-cairo", display: "swap" });

export const metadata: Metadata = {
  title: { default: "جدول المباريات | هوت لايف", template: "%s | هوت لايف" },
  description: "جدول مباريات اليوم والأمس والغد مع النتائج المباشرة والقنوات الناقلة والتغطية قبل المباراة.",
};

export async function generateViewport(): Promise<Viewport> {
  const { branding } = await getSiteIdentity();
  return { width: "device-width", initialScale: 1, themeColor: branding.primaryColor };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { branding, ui } = await getSiteIdentity();
  // الوضع الداكن: ثابت من لوحة التحكم، أو حسب جهاز الزائر (auto) عبر سكربت قبل الرسم
  const htmlClass = `${cairo.variable}${ui.colorMode === "dark" ? " dark" : ""}`;
  return (
    <html lang="ar" dir="rtl" className={htmlClass} data-template={ui.template} suppressHydrationWarning>
      <head>
        {/* Theme colors chosen in the admin panel (validated hex values only) */}
        <style id="site-theme" dangerouslySetInnerHTML={{ __html: themeCss(branding) }} />
        {ui.colorMode === "auto" && <script dangerouslySetInnerHTML={{ __html: AUTO_DARK_SCRIPT }} />}
      </head>
      <body className="min-h-screen font-sans">
        <TimezoneProvider>
          {children}
          <ScrollTop />
        </TimezoneProvider>
      </body>
    </html>
  );
}
