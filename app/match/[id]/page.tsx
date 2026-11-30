import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getDB } from "@/lib/site";
import TopBar from "@/components/TopBar";
import Footer from "@/components/Footer";
import AdSlot from "@/components/AdSlot";
import MatchSummary from "@/components/MatchSummary";
import Player from "@/components/Player";
import MatchNews, { type NewsCardItem } from "@/components/MatchNews";
import { after } from "next/server";
import { relatedNews } from "@/lib/news";
import { maybeAutoSyncNews } from "@/lib/newsSync";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const db = await getDB();
  const m = db.matches.find((x) => x.id === id);
  if (!m) return { title: "مباراة غير موجودة" };
  return {
    title: `${m.home.name} ضد ${m.away.name}`,
    description: m.coverage.published && m.coverage.title ? m.coverage.title : `${m.competition} - ${m.home.name} × ${m.away.name}`,
  };
}

const stripHtml = (html: string) =>
  html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 160);

export default async function MatchPage({ params }: Props) {
  const { id } = await params;
  const db = await getDB();
  const match = db.matches.find((m) => m.id === id);
  if (!match) notFound();
  const { ads } = db.settings;
  // الحالة موحّدة مسبقاً (FT / AET / PEN ... تُحوَّل إلى finished عند المزامنة)
  const isFinished = match.status === "finished";

  // مزامنة أخبار الـ API في الخلفية (إن كانت مفعّلة وانتهت المدة)
  after(maybeAutoSyncNews);

  // 1) الأخبار المرتبطة بالفريقين / البطولة / الأخبار العامة (يدوية أو من الـ API)
  const newsItems: NewsCardItem[] = relatedNews(db.news, match, 8).map((a) => ({
    key: a.id,
    title: a.title,
    summary: a.summary || stripHtml(a.content),
    image: a.image,
    source: a.source,
    date: a.publishedAt,
    // رابط المصدر إن وُجد، وإلا صفحة الخبر الداخلية إن كان له محتوى
    href: a.url || (a.content.trim() ? `/news/${a.id}` : ""),
    external: Boolean(a.url),
  }));

  // 2) تغطيات منشورة لمباريات أخرى من نفس البطولة
  const coverageItems: NewsCardItem[] = db.matches
    .filter((m) => m.id !== match.id && m.competition && m.competition === match.competition && m.coverage.published && m.coverage.title)
    .sort((a, b) => (b.coverage.updatedAt || b.kickoff).localeCompare(a.coverage.updatedAt || a.kickoff))
    .slice(0, 4)
    .map((m) => ({
      key: `cov-${m.id}`,
      title: m.coverage.title,
      summary: stripHtml(m.coverage.body),
      image: "",
      source: "",
      date: m.coverage.updatedAt,
      href: `/match/${m.id}`,
      external: false,
      tag: `${m.home.name} × ${m.away.name}`,
    }));
  const items = [...newsItems, ...coverageItems];

  return (
    <>
      <TopBar siteName={db.settings.siteName} logo={db.settings.branding.logo} logoHeight={db.settings.branding.logoHeight} logoWidth={db.settings.branding.logoWidth} />
      <main className="mx-auto max-w-4xl space-y-4 px-3 pb-10 pt-4 sm:space-y-5">
        <nav className="truncate text-sm text-slate-500">
          <Link href="/" className="font-bold text-sky-dark hover:underline">
            جدول المباريات
          </Link>
          <span className="mx-2">‹</span>
          <span>
            {match.home.name} × {match.away.name}
          </span>
        </nav>

        <MatchSummary match={match} />

        <AdSlot ads={ads} position="above_player" />

        {isFinished ? (
          <section className="card flex items-center gap-3 py-4 text-slate-600">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-slate-100 text-lg" aria-hidden>
              🏁
            </span>
            <div>
              <p className="font-extrabold text-slate-800">انتهت المباراة</p>
              <p className="text-sm text-slate-500">البث المباشر غير متاح بعد نهاية المباراة.</p>
            </div>
          </section>
        ) : (
          <section className="card">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold">
              <span className="h-5 w-1.5 rounded-full bg-sky-brand" />
              البث المباشر
            </h2>
            <Player servers={match.servers} live={match.status === "live"} />
          </section>
        )}

        <AdSlot ads={ads} position="below_player" />

        <MatchNews match={match} items={items} />

        <AdSlot ads={ads} position="page_bottom" />
      </main>
      <Footer siteName={db.settings.siteName} />
    </>
  );
}
