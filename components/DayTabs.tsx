"use client";

import type { CSSProperties } from "react";
import { DAY_DEFAULT_BG, DAY_DEFAULT_LABEL, DAY_KEYS, DAY_SIZE_PRESETS, type DayKey, type DayTabsSettings } from "@/lib/dayTabs";

/** The yesterday / today / tomorrow buttons, styled from the admin settings. Used by the site and the admin preview. */
export default function DayTabs({
  settings,
  active,
  onSelect,
}: {
  settings: DayTabsSettings;
  active: DayKey;
  onSelect: (k: DayKey) => void;
}) {
  const preset = DAY_SIZE_PRESETS[settings.size];
  const font = settings.fontSize || preset.font;
  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-3">
      {DAY_KEYS.map((k) => {
        const t = settings.tabs[k];
        const on = k === active;
        const bg = t.bg || DAY_DEFAULT_BG[k];
        const fill = on ? t.activeBg || bg : bg;
        const ring = settings.borderColor || `color-mix(in srgb, ${fill} 40%, transparent)`;
        const shadow = [on ? `0 0 0 4px ${ring}` : "", on && settings.shadow ? "0 10px 15px -3px rgb(0 0 0 / 0.18)" : ""]
          .filter(Boolean)
          .join(", ");
        const style: CSSProperties = {
          backgroundColor: fill,
          color: t.text || "#ffffff",
          fontSize: font,
          paddingTop: preset.padY,
          paddingBottom: preset.padY,
          minHeight: preset.minH,
          borderRadius: preset.radius,
          boxShadow: shadow || undefined,
        };
        return (
          <button
            key={k}
            type="button"
            onClick={() => onSelect(k)}
            aria-pressed={on}
            style={style}
            className={`relative flex items-center justify-center whitespace-nowrap px-2 font-bold leading-tight transition ${on ? "scale-[1.02]" : "opacity-75 hover:opacity-100"}`}
          >
            {t.label || DAY_DEFAULT_LABEL[k]}
            {on && (
              <span
                aria-hidden
                className="absolute -bottom-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 rounded-sm"
                style={{ backgroundColor: fill }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
