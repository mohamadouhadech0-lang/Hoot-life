"use client";

/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import Link from "next/link";
import type { Match } from "@/lib/types";
import { formatDate } from "@/lib/time";
import { useTimezone } from "./TimezoneProvider";

export interface NewsCardItem {
  key: string;
  title: string;
  summary: string;
  image: string;
  source: string;
  date?: string;
  href: string; // فارغ = غير قابل للنقر
  external: boolean;
  tag?: string; // مثال: اسم الفريقين لتغطيات المباريات الأخرى
}

function Thumb({ src, alt }: { src: string; alt: string }) {
  const [broken, setBroken] = useState(false);
  if (!src || broken) {
    return (
      <div className="grid h-full w-full place-items-center bg-gradient-to-br from-sky-brand/15 to-violet-brand/15 text-3xl" aria-hidden>
        📰
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(true)} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />;
}

function Card({ n, tz }: { n: NewsCardItem; tz: string }) {
  const body = (
    <>
      <div className="aspect-[16/9] shrink-0 overflow-hidden bg-slate-100 dark:bg-slate-800">
        <Thumb src={n.image} alt={n.title} />
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
          {n.tag && <span className="font-bold text-sky-dark dark:text-sky-brand">{n.tag}</span>}
          {n.source && <span className="rounded-full bg-slate-100 px-2 py-0.5 font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">{n.source}</span>}
          {n.date && <time dateTime={n.date}>{formatDate(n.date, tz)}</time>}
        </div>
        <h3 className="line-clamp-2 font-extrabold leading-7 text-slate-800 group-hover:text-sky-dark dark:text-slate-100 dark:group-hover:text-sky-brand">{n.title}</h3>
        {n.summary && <p className="line-clamp-2 text-xs leading-6 text-slate-500 dark:text-slate-400">{n.summary}</p>}
        {n.external && <span className="mt-auto pt-1 text-[11px] font-bold text-sky-dark dark:text-sky-brand">قراءة من المصدر ↗</span>}
      </div>
    </>
  );
  const cls =
    "group flex h-full flex-col overflow-hidden rounded-xl bg-white ring-1 ring-slate-200 transition hover:shadow-md hover:ring-sky-brand/50 dark:bg-slate-900 dark:ring-slate-800 dark:hover:ring-sky-brand/50";
  if (!n.href) return <div className={cls}>{body}</div>;
  if (n.external) {
    return (
      <a href={n.href} target="_blank" rel="noopener noreferrer nofollow" className={cls}>
        {body}
      </a>
    );
  }
  return (
    <Link href={n.href} className={cls}>
      {body}
    </Link>
  );
}

export default function MatchNews({ match, items, title = "أخبار المباراة" }: { match: Match; items: NewsCardItem[]; title?: string }) {
  const { tz } = useTimezone();
  const cov = match.coverage;
  const hasMain = cov.published && (cov.title || cov.body);

  return (
    <section className="card" aria-labelledby="match-news-title">
      <h2 id="match-news-title" className="mb-4 flex items-center gap-2 text-lg font-extrabold text-slate-800 dark:text-slate-100">
        <span className="h-5 w-1.5 rounded-full bg-sky-brand" />
        {title}
        {items.length > 0 && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-400">{items.length}</span>}
      </h2>

      {hasMain && (
        <article className="mb-6 border-b border-slate-100 pb-6 dark:border-slate-800">
          <span className="mb-2 inline-block rounded-full bg-violet-brand/10 px-2.5 py-0.5 text-[11px] font-bold text-violet-brand">التغطية قبل المباراة</span>
          {cov.title && <h3 className="mb-1 text-lg font-black leading-8 text-slate-800 sm:text-2xl dark:text-slate-100">{cov.title}</h3>}
          {cov.updatedAt && <p className="mb-3 text-xs text-slate-400">{formatDate(cov.updatedAt, tz)}</p>}
          {/* المحتوى يكتبه المدير فقط من لوحة التحكم */}
          <div className="article break-words" dangerouslySetInnerHTML={{ __html: cov.body }} />
        </article>
      )}

      {items.length ? (
        <ul className="grid gap-3 sm:grid-cols-2">
          {items.map((n) => (
            <li key={n.key}>
              <Card n={n} tz={tz} />
            </li>
          ))}
        </ul>
      ) : (
        !hasMain && (
          <div className="rounded-xl bg-slate-50 p-8 text-center dark:bg-slate-800/50">
            <div className="mb-2 text-3xl" aria-hidden>
              📰
            </div>
            <p className="font-bold text-slate-700 dark:text-slate-200">لا تتوفر أخبار متعلقة بهذه المباراة حالياً</p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">تابعنا لاحقاً لمعرفة آخر المستجدات.</p>
          </div>
        )
      )}
    </section>
  );
}
