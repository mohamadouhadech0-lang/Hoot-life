"use client";

import { useState } from "react";

const COLORS = ["#29a9e1", "#f0625f", "#7b5cd6", "#16a34a", "#ea580c", "#0f766e", "#be185d", "#1d4ed8", "#a16207"];

function colorFor(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return COLORS[h % COLORS.length];
}

export default function TeamLogo({ name, logo, size = 56 }: { name: string; logo?: string; size?: number }) {
  const [failed, setFailed] = useState(false);
  if (logo && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={logo}
        alt={name}
        width={size}
        height={size}
        loading="lazy"
        onError={() => setFailed(true)}
        className="object-contain"
        style={{ width: size, height: size }}
      />
    );
  }
  const c = colorFor(name);
  const initial = name.trim().charAt(0) || "?";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-label={name} role="img">
      <path d="M32 3 L57 12 V30 C57 45 46 56 32 61 C18 56 7 45 7 30 V12 Z" fill={c} />
      <path d="M32 9 L51 16 V30 C51 42 43 51 32 55 C21 51 13 42 13 30 V16 Z" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="2" />
      <text x="32" y="40" textAnchor="middle" fontSize="22" fontWeight="800" fill="#fff" fontFamily="Cairo, Tahoma, sans-serif">
        {initial}
      </text>
    </svg>
  );
}
