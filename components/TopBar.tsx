import Link from "next/link";
import SiteLogo from "./SiteLogo";
import { DEFAULT_BRANDING } from "@/lib/branding";

/**
 * Sticky site header: logo mark only. Its height is set from the admin panel
 * (branding.logoSize, in px). On narrow phones it is capped at 22vw so a very
 * large logo doesn't swallow the screen.
 */
export default function TopBar({
  siteName,
  logo = "",
  logoSize = DEFAULT_BRANDING.logoSize,
}: {
  siteName: string;
  logo?: string;
  logoSize?: number;
}) {
  const h = `min(${logoSize}px, 22vw)`;
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-4xl items-center px-3 py-2">
        <Link href="/" aria-label={siteName} title={siteName} className="flex min-w-0 items-center">
          <SiteLogo
            logo={logo}
            alt={siteName}
            size={logo ? "w-auto max-w-[70vw] sm:max-w-[24rem]" : ""}
            style={logo ? { height: h } : { height: h, width: h, fontSize: `calc(${h} * 0.5)` }}
          />
        </Link>
      </div>
    </header>
  );
}
