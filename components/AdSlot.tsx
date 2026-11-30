import type { AdPosition, AdSlot as Ad } from "@/lib/types";
import HtmlEmbed from "./HtmlEmbed";

export default function AdSlot({ ads, position, className = "" }: { ads: Ad[]; position: AdPosition; className?: string }) {
  const list = ads.filter((a) => a.enabled && a.position === position && a.code.trim());
  if (!list.length) return null;
  return (
    <div className={`space-y-3 ${className}`} data-ad-position={position}>
      {list.map((a) => (
        <HtmlEmbed key={a.id} html={a.code} className="ad-box flex justify-center overflow-hidden" />
      ))}
    </div>
  );
}
