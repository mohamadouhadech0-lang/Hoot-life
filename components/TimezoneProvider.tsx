"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { DEFAULT_TZ, isValidTz } from "@/lib/time";

interface Ctx {
  tz: string;
  mode: "auto" | "manual";
  ready: boolean;
  setManual: (tz: string) => void;
  setAuto: () => void;
}

const TzContext = createContext<Ctx>({
  tz: DEFAULT_TZ,
  mode: "auto",
  ready: false,
  setManual: () => {},
  setAuto: () => {},
});

const KEY = "hl_tz";

function detect() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return tz && isValidTz(tz) ? tz : DEFAULT_TZ;
  } catch {
    return DEFAULT_TZ;
  }
}

export function TimezoneProvider({ children }: { children: React.ReactNode }) {
  // نبدأ بقيمة ثابتة مطابقة للخادم لتجنّب اختلاف الترطيب، ثم نطبّق اختيار المستخدم بعد التحميل
  const [tz, setTz] = useState(DEFAULT_TZ);
  const [mode, setMode] = useState<"auto" | "manual">("auto");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (saved && saved !== "auto" && isValidTz(saved)) {
      setTz(saved);
      setMode("manual");
    } else {
      setTz(detect());
      setMode("auto");
    }
    setReady(true);
  }, []);

  const setManual = (v: string) => {
    if (!isValidTz(v)) return;
    localStorage.setItem(KEY, v);
    setTz(v);
    setMode("manual");
  };
  const setAuto = () => {
    localStorage.setItem(KEY, "auto");
    setTz(detect());
    setMode("auto");
  };

  return <TzContext.Provider value={{ tz, mode, ready, setManual, setAuto }}>{children}</TzContext.Provider>;
}

export const useTimezone = () => useContext(TzContext);
