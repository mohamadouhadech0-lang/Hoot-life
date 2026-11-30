import Link from "next/link";
import SiteLogo from "./SiteLogo";

/**
 * Sticky site header: logo mark only (the text brand name and the timezone
 * selector were removed). Times are still shown in the visitor's own timezone,
 * detected automatically by TimezoneProvider.
 */
export default function TopBar({ siteName, logo = "" }: { siteName: string; logo?: string }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-4xl items-center px-3 sm:h-16">
        <Link href="/" aria-label={siteName} title={siteName} className="flex h-full min-w-0 items-center py-2">
          <SiteLogo
            logo={logo}
            alt={siteName}
            size={logo ? "h-full w-auto max-w-[60vw] sm:max-w-[16rem]" : "h-10 w-10 text-xl sm:h-12 sm:w-12 sm:text-2xl"}
          />
        </Link>
      </div>
    </header>
  );
}
