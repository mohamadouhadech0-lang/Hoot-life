/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from "react";

/** Site logo: the custom image from the admin panel, or the default ⚽ badge. */
export default function SiteLogo({
  logo,
  size = "h-8 w-8",
  className = "",
  alt = "",
  style,
}: {
  logo?: string;
  size?: string;
  className?: string;
  alt?: string;
  style?: CSSProperties;
}) {
  if (logo) {
    return <img src={logo} alt={alt} style={style} className={`${size} shrink-0 rounded-lg object-contain ${className}`} />;
  }
  return (
    <span
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      style={style}
      className={`grid ${size} shrink-0 place-items-center rounded-lg bg-sky-brand text-white ${className}`}
    >
      ⚽
    </span>
  );
}
