import Link from "next/link";
import SiteLogo from "./SiteLogo";
import TimezoneSelect from "./TimezoneSelect";
import { DEFAULT_BRANDING } from "@/lib/branding";

/**
 * Sticky site header with a fixed height (56px mobile / 64px desktop).
 * The logo sits in a box capped at 40px / 48px tall (object-contain), so the
 * admin's logo size can never stretch the header. Timezone picker on the left.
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
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-3 px-3 sm:h-16">
        <Link
          href="/"
          aria-label={siteName}
          title={siteName}
          className="flex h-10 min-w-0 shrink items-center overflow-hidden sm:h-12"
        >
          <SiteLogo
            logo={logo}
            alt={siteName}
            size={logo ? "w-auto max-h-full max-w-[45vw] sm:max-w-[18rem]" : "max-h-full"}
            style={logo ? { height: logoSize } : { height: logoSize, width: logoSize, maxWidth: "100%", fontSize: logoSize * 0.5 }}
          />
        </Link>
        <TimezoneSelect />
      </div>
    </header>
  );
}
