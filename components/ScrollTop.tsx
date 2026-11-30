"use client";

import { useEffect, useState } from "react";
import { ArrowUpIcon } from "./Icons";

export default function ScrollTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > 300);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <button
      type="button"
      aria-label="الصعود إلى الأعلى"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className={`fixed bottom-5 left-5 z-40 grid h-12 w-12 place-items-center rounded-full bg-sky-brand text-white shadow-lg shadow-sky-brand/40 transition-all duration-300 hover:bg-sky-dark focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-brand/40 ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      <ArrowUpIcon />
    </button>
  );
}
