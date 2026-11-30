"use client";

import { formatDate } from "@/lib/time";
import { useTimezone } from "./TimezoneProvider";

/** تاريخ الخبر بالمنطقة الزمنية التي اختارها الزائر */
export default function NewsDate({ iso }: { iso: string }) {
  const { tz } = useTimezone();
  return <time dateTime={iso}>{formatDate(iso, tz)}</time>;
}
