"use client";

import { useEffect, useRef, useState } from "react";
import type { StreamServer } from "@/lib/types";
import HtmlEmbed from "./HtmlEmbed";
import { PlayIcon } from "./Icons";

const QUALITY_CLS: Record<string, string> = {
  SD: "bg-slate-500",
  HD: "bg-sky-600",
  FHD: "bg-violet-600",
  "4K": "bg-amber-500",
};

const ReloadIcon = ({ spin }: { spin?: boolean }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className={`h-4 w-4 ${spin ? "animate-spin" : ""}`} aria-hidden>
    <path d="M21 12a9 9 0 1 1-2.64-6.36" />
    <path d="M21 3v6h-6" />
  </svg>
);

const ExpandIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden>
    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
  </svg>
);

export default function Player({ servers, live }: { servers: StreamServer[]; live?: boolean }) {
  const valid = servers.filter((s) => s.content.trim());
  const [active, setActive] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [canFullscreen, setCanFullscreen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCanFullscreen(typeof document !== "undefined" && !!document.fullscreenEnabled);
  }, []);

  if (!valid.length) {
    return (
      <div className="-mx-4 grid aspect-video place-items-center bg-slate-900 px-4 text-center text-slate-300 sm:mx-0 sm:rounded-xl">
        <div>
          <PlayIcon className="mx-auto mb-2 h-10 w-10 opacity-60" />
          <p className="font-bold">سيتوفر البث قبل انطلاق المباراة</p>
          <p className="mt-1 text-sm opacity-70">يرجى العودة لاحقاً</p>
        </div>
      </div>
    );
  }

  const idx = Math.min(active, valid.length - 1);
  const cur = valid[idx];
  const playerKey = `${cur.id}-${idx}-${reloadKey}`;

  const reload = () => {
    setReloadKey((k) => k + 1);
    setSpinning(true);
    setTimeout(() => setSpinning(false), 700);
  };

  const fullscreen = () => {
    const el = boxRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen?.().catch(() => {});
  };

  return (
    <div>
      {/* شريط السيرفرات */}
      <div className="mb-3 flex items-center gap-2">
        <div
          className="-mx-1 flex flex-1 gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
          aria-label="السيرفرات والجودات"
        >
          {valid.map((s, i) => {
            const on = i === idx;
            return (
              <button
                key={s.id + i}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setActive(i)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-bold transition ${
                  on ? "bg-[color:var(--pl-active-bg)] text-[color:var(--pl-active-text)] [box-shadow:0_4px_12px_var(--pl-active-shadow)]" : "bg-[color:var(--pl-btn-bg)] text-[color:var(--pl-btn-text)] hover:brightness-95"
                }`}
              >
                <PlayIcon className="h-3.5 w-3.5" />
                {s.name}
                {s.quality && (
                  <span
                    dir="ltr"
                    className={`rounded px-1.5 py-0.5 text-[10px] font-black leading-none text-white ${
                      on ? "bg-white/25" : QUALITY_CLS[s.quality] || "bg-slate-500"
                    }`}
                  >
                    {s.quality}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <div className="flex shrink-0 gap-1.5">
          <button
            type="button"
            onClick={reload}
            title="إعادة تحميل المشغّل"
            aria-label="إعادة تحميل المشغّل"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[color:var(--pl-ctrl-bg)] px-3 py-2 text-sm font-bold text-[color:var(--pl-ctrl-text)] hover:opacity-90"
          >
            <ReloadIcon spin={spinning} />
            <span className="hidden sm:inline">إعادة تحميل</span>
          </button>
          {canFullscreen && (
            <button
              type="button"
              onClick={fullscreen}
              title="ملء الشاشة"
              aria-label="ملء الشاشة"
              className="grid place-items-center rounded-lg bg-[color:var(--pl-btn-bg)] px-2.5 py-2 text-[color:var(--pl-btn-text)] hover:brightness-95"
            >
              <ExpandIcon />
            </button>
          )}
        </div>
      </div>

      {/* المشغّل: يمتد لعرض الشاشة كاملاً على الهاتف */}
      <div ref={boxRef} className="player-box relative -mx-4 aspect-video overflow-hidden bg-black sm:mx-0 sm:rounded-xl">
        {cur.type === "url" ? (
          <iframe
            key={playerKey}
            src={cur.content.trim()}
            className="absolute inset-0 h-full w-full"
            allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
            title={cur.name}
          />
        ) : cur.type === "video" ? (
          <video
            key={playerKey}
            src={cur.content.trim()}
            className="absolute inset-0 h-full w-full bg-black"
            controls
            playsInline
            autoPlay
            muted
          />
        ) : (
          <HtmlEmbed key={playerKey} html={cur.content} className="absolute inset-0" />
        )}
        {live && (
          <span className="pointer-events-none absolute right-2 top-2 z-10 inline-flex items-center gap-1 rounded bg-red-600 px-2 py-0.5 text-[11px] font-black text-white shadow">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
            مباشر
          </span>
        )}
      </div>
      <p className="mt-2 text-center text-[11px] text-[color:var(--pl-text)]">
        إذا لم يعمل البث جرّب سيرفراً آخر أو اضغط «إعادة تحميل».
      </p>
    </div>
  );
}
