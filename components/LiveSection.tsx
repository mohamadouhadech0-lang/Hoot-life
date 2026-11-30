import type { CSSProperties } from "react";
import type { PlayerTheme, StreamServer } from "@/lib/types";
import { playerThemeVars } from "@/lib/playerTheme";
import Player from "./Player";

/** قسم «البث المباشر» بألوان قابلة للتحكم من لوحة الإدارة (متغيرات CSS على القسم نفسه) */
export default function LiveSection({ servers, live, theme }: { servers: StreamServer[]; live: boolean; theme: PlayerTheme }) {
  return (
    <section
      style={playerThemeVars(theme) as CSSProperties}
      className="rounded-2xl bg-[color:var(--pl-bg)] p-4 ring-1 ring-[color:var(--pl-border)] [box-shadow:0_6px_20px_-6px_var(--pl-shadow)] sm:p-6"
    >
      <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold text-[color:var(--pl-title)]">
        <span className="h-5 w-1.5 rounded-full bg-[color:var(--pl-accent)]" />
        البث المباشر
      </h2>
      <Player servers={servers} live={live} />
    </section>
  );
}
