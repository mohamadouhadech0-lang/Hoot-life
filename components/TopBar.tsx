import Link from "next/link";
import SiteLogo from "./SiteLogo";
import TimezoneSelect from "./TimezoneSelect";
import { DEFAULT_BRANDING } from "@/lib/branding";

/**
 * Sticky site header with a fixed height (64px phones / 76px desktop).
 * The logo box is capped at 52px / 64px tall (object-contain), so the admin's
 * logo height can never stretch the header. The logo keeps priority for width;
 * the timezone picker on the left shrinks first on narrow screens.
 */
export default function TopBar({
  siteName,
  logo = "",
  logoHeight = DEFAULT_BRANDING.logoHeight,
}: {
  siteName: string;
  logo?: string;
  logoHeight?: number;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-3 px-3 sm:h-[76px]">
        <Link
          href="/"
          aria-label={siteName}
          title={siteName}
          className="flex h-[52px] max-w-[55vw] shrink-0 items-center sm:h-16 sm:max-w-[22rem]"
        >
          <SiteLogo
            logo={logo}
            alt={siteName}
            size={logo ? "w-auto max-h-full max-w-full" : "max-h-full"}
            style={logo ? { height: logoHeight } : { height: logoHeight, width: logoHeight, maxWidth: "100%", fontSize: logoHeight * 0.5 }}
          />
        </Link>
        <div className="flex min-w-0 flex-1 justify-end">
          <TimezoneSelect />
        </div>
      </div>
    </header>
  );
}
