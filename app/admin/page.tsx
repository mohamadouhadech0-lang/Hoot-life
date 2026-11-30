import type { Metadata } from "next";
import AdminApp from "@/components/admin/AdminApp";
import { getSiteIdentity } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "لوحة التحكم",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  // Only public identity (name + logo) is passed down — shown on the login screen before authentication
  const { siteName, branding } = await getSiteIdentity();
  // .light-only: لوحة التحكم تبقى بالوضع الفاتح دائماً مهما كان وضع الموقع العام
  return (
    <div className="light-only">
      <AdminApp initialSiteName={siteName} initialLogo={branding.logo} />
    </div>
  );
}
