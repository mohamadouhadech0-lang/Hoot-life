import { after } from "next/server";
import { getDB } from "@/lib/site";
import { maybeAutoSync } from "@/lib/sync";
import TopBar from "@/components/TopBar";
import MatchList from "@/components/MatchList";
import AdSlot from "@/components/AdSlot";
import Footer from "@/components/Footer";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const db = await getDB();
  // مزامنة تلقائية في الخلفية (إن كانت مفعّلة وانتهت المدة)
  after(maybeAutoSync);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const matches = db.matches.map(({ servers, coverage, ...m }) => m);

  return (
    <>
      <TopBar siteName={db.settings.siteName} logo={db.settings.branding.logo} logoHeight={db.settings.branding.logoHeight} logoWidth={db.settings.branding.logoWidth} />
      <main className="mx-auto max-w-4xl px-3 pb-10 pt-4">
        {/* Heading kept for screen readers / SEO only — the visual banner was removed */}
        <h1 className="sr-only">جدول المباريات</h1>
        <MatchList initial={matches} dayTabs={db.settings.dayTabs} template={db.settings.ui.template} summary={db.settings.ui.homeSummary} />
        <AdSlot ads={db.settings.ads} position="page_bottom" className="mt-8" />
      </main>
      <Footer siteName={db.settings.siteName} />
    </>
  );
}
