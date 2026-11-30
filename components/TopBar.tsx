import Link from "next/link";
import SiteLogo from "./SiteLogo";
import TimezoneSelect from "./TimezoneSelect";
import { DEFAULT_BRANDING } from "@/lib/branding";

/**
 * Sticky site header with a fixed height (64px phones / 76px desktop).
 * The logo is drawn in a logoWidth × logoHeight box with object-contain:
 * height is capped at 52px / 64px so it never stretches the header, and width
 * at 55vw on phones so the timezone picker always keeps room.
 */
export default function TopBar({
  siteName,
  logo = "",
  logoHeight = DEFAULT_BRANDING.logoHeight,
  logoWidth = DEFAULT_BRANDING.logoWidth,
  variant = "default",
}: {
  siteName: string;
  logo?: string;
  logoHeight?: number;
  logoWidth?: number;
  /** hero = شفاف فوق خلفية ألوان الفريقين في صفحة المباراة (غير ثابت، بلا حدود) */
  variant?: "default" | "hero";
}) {
  const hero = variant === "hero";
  return (
    <header className={hero ? "relative z-30" : "sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90"}>
      <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-3 px-3 sm:h-[76px]">
        <Link
          href="/"
          aria-label={siteName}
          title={siteName}
          className="flex h-[52px] max-w-[55vw] shrink-0 items-center sm:h-16 sm:max-w-[45vw]"
        >
          <SiteLogo
            logo={logo}
            alt={siteName}
            size="max-h-full max-w-full"
            style={
              logo
                ? { height: logoHeight, width: logoWidth, objectPosition: "right center" }
                : { height: logoHeight, width: logoHeight, fontSize: logoHeight * 0.5 }
            }
          />
        </Link>
        <div className="flex min-w-0 flex-1 justify-end">
          <TimezoneSelect onDark={hero} />
        </div>
      </div>
    </header>
  );
}
