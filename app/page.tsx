import { after } from "next/server";
import { readDB } from "@/lib/db";
import { maybeAutoSync } from "@/lib/sync";
import TopBar from "@/components/TopBar";
import MatchList from "@/components/MatchList";
import AdSlot from "@/components/AdSlot";
import Footer from "@/components/Footer";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const db = await readDB();
  // مزامنة تلقائية في الخلفية (إن كانت مفعّلة وانتهت المدة)
  after(maybeAutoSync);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const matches = db.matches.map(({ servers, coverage, ...m }) => m);

  return (
    <>
      <TopBar siteName={db.settings.siteName} />
      <main className="mx-auto max-w-4xl px-3 pb-10 pt-4">
        <header className="relative mb-5 overflow-hidden rounded-2xl bg-gradient-to-l from-sky-brand to-sky-dark px-4 py-6 text-center text-white shadow-md sm:py-8">
          <div className="pointer-events-none absolute -left-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-12 -right-8 h-32 w-32 rounded-full bg-white/10" />
          <h1 className="relative text-2xl font-black tracking-tight sm:text-4xl">جدول المباريات</h1>
          <p className="relative mt-1 text-sm text-white/85">النتائج المباشرة والقنوات الناقلة لأهم المباريات</p>
        </header>

        <AdSlot ads={db.settings.ads} position="top_table" className="mb-5" />
        <MatchList initial={matches} ads={db.settings.ads} />
        <AdSlot ads={db.settings.ads} position="page_bottom" className="mt-8" />
      </main>
      <Footer siteName={db.settings.siteName} />
    </>
  );
}
