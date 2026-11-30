"use client";

import { useEffect, useRef } from "react";

/**
 * يحقن كود HTML (iframe / بانر / سكربت إعلاني) ويعيد إنشاء وسوم <script> لتُنفَّذ،
 * لأن innerHTML وحده لا ينفّذ السكربتات. مناسب لأكواد Adsterra و Monetag و PropellerAds ...
 */
export default function HtmlEmbed({ html, className }: { html: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.innerHTML = html;
    el.querySelectorAll("script").forEach((old) => {
      const s = document.createElement("script");
      for (const attr of Array.from(old.attributes)) s.setAttribute(attr.name, attr.value);
      s.text = old.text;
      old.replaceWith(s);
    });
    return () => {
      el.innerHTML = "";
    };
  }, [html]);

  return <div ref={ref} className={className} />;
}
