"use client";

import { useEffect, useRef, useState } from "react";

const TOOLS: { cmd: string; arg?: string; label: string; title: string }[] = [
  { cmd: "bold", label: "B", title: "عريض" },
  { cmd: "italic", label: "I", title: "مائل" },
  { cmd: "underline", label: "U", title: "تسطير" },
  { cmd: "formatBlock", arg: "h2", label: "H2", title: "عنوان رئيسي" },
  { cmd: "formatBlock", arg: "h3", label: "H3", title: "عنوان فرعي" },
  { cmd: "formatBlock", arg: "p", label: "¶", title: "فقرة" },
  { cmd: "insertUnorderedList", label: "•", title: "قائمة نقطية" },
  { cmd: "insertOrderedList", label: "1.", title: "قائمة مرقمة" },
  { cmd: "formatBlock", arg: "blockquote", label: "❝", title: "اقتباس" },
];

export default function RichEditor({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [source, setSource] = useState(false);

  // تعيين المحتوى عند التحميل أو عند العودة من وضع HTML فقط (لتجنّب قفز المؤشر)
  useEffect(() => {
    if (!source && ref.current && ref.current.innerHTML !== value) ref.current.innerHTML = value;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source]);

  const exec = (cmd: string, arg?: string) => {
    ref.current?.focus();
    document.execCommand(cmd, false, arg);
    if (ref.current) onChange(ref.current.innerHTML);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-300 focus-within:border-sky-brand">
      <div className="flex flex-wrap items-center gap-1 border-b bg-slate-50 p-1.5">
        {!source &&
          TOOLS.map((t) => (
            <button
              key={t.title}
              type="button"
              title={t.title}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => exec(t.cmd, t.arg)}
              className="min-w-[2rem] rounded-md px-2 py-1 text-sm font-bold text-slate-700 hover:bg-white hover:shadow-sm"
            >
              {t.label}
            </button>
          ))}
        {!source && (
          <>
            <button
              type="button"
              title="رابط"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                const u = prompt("أدخل الرابط:");
                if (u) exec("createLink", u);
              }}
              className="rounded-md px-2 py-1 text-sm hover:bg-white"
            >
              🔗
            </button>
            <button
              type="button"
              title="صورة"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                const u = prompt("رابط الصورة:");
                if (u) exec("insertImage", u);
              }}
              className="rounded-md px-2 py-1 text-sm hover:bg-white"
            >
              🖼️
            </button>
            <button
              type="button"
              title="إزالة التنسيق"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => exec("removeFormat")}
              className="rounded-md px-2 py-1 text-sm hover:bg-white"
            >
              ⌫
            </button>
          </>
        )}
        <button
          type="button"
          onClick={() => setSource((s) => !s)}
          className={`mr-auto rounded-md px-2 py-1 text-xs font-bold ${source ? "bg-sky-brand text-white" : "text-slate-600 hover:bg-white"}`}
        >
          {"</>"} HTML
        </button>
      </div>
      {source ? (
        <textarea
          dir="ltr"
          rows={12}
          className="block w-full p-3 font-mono text-xs focus:outline-none"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <div
          ref={ref}
          contentEditable
          suppressContentEditableWarning
          onInput={(e) => onChange((e.target as HTMLDivElement).innerHTML)}
          className="article min-h-[220px] bg-white p-3 focus:outline-none"
        />
      )}
    </div>
  );
}
