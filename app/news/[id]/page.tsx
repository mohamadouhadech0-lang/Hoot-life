/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getDB } from "@/lib/site";
import TopBar from "@/components/TopBar";
import Footer from "@/components/Footer";
import AdSlot from "@/components/AdSlot";
import NewsDate from "@/components/NewsDate";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const db = await getDB();
  const a = db.news.find((x) => x.id === id && x.published);
  if (!a) return { title: "خبر غير موجود" };
  return { title: a.title, description: a.summary.slice(0, 160) };
}

export default async function NewsPage({ params }: Props) {
  const { id } = await params;
  const db = await getDB();
  const a = db.news.find((x) => x.id === id && x.published);
  if (!a) notFound();

  return (
    <>
      <TopBar siteName={db.settings.siteName} logo={db.settings.branding.logo} logoHeight={db.settings.branding.logoHeight} logoWidth={db.settings.branding.logoWidth} />
      <main className="mx-auto max-w-3xl space-y-4 px-3 pb-10 pt-4">
        <nav className="truncate text-sm text-slate-500 dark:text-slate-400">
          <Link href="/" className="font-bold text-sky-dark hover:underline">
            جدول المباريات
          </Link>
          <span className="mx-2">‹</span>
          <span>الأخبار</span>
        </nav>
        <article className="card">
          <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            {a.competition && <span className="rounded-full bg-sky-brand/10 px-2.5 py-0.5 font-bold text-sky-dark">{a.competition}</span>}
            {a.source && <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">{a.source}</span>}
            <NewsDate iso={a.publishedAt} />
          </div>
          <h1 className="mb-4 text-xl font-black leading-9 text-slate-800 sm:text-3xl sm:leading-[3rem] dark:text-slate-100">{a.title}</h1>
          {a.image && <img src={a.image} alt={a.title} referrerPolicy="no-referrer" className="mb-4 aspect-video w-full rounded-xl object-cover" />}
          {a.content.trim() ? (
            // المحتوى يكتبه المدير فقط من لوحة التحكم
            <div className="article break-words" dangerouslySetInnerHTML={{ __html: a.content }} />
          ) : (
            <p className="leading-8 text-slate-700 dark:text-slate-300">{a.summary}</p>
          )}
          {a.url && (
            <a href={a.url} target="_blank" rel="noopener noreferrer nofollow" className="btn-ghost mt-5 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">
              قراءة الخبر من المصدر ↗
            </a>
          )}
        </article>
        <AdSlot ads={db.settings.ads} position="page_bottom" />
      </main>
      <Footer siteName={db.settings.siteName} />
    </>
  );
}
