"use client";

import { useState } from "react";
import SiteLogo from "../SiteLogo";

export default function Login({ onSuccess, siteName = "", logo = "" }: { onSuccess: () => void; siteName?: string; logo?: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      if (r.ok) onSuccess();
      else setError((await r.json().catch(() => ({}))).error || "فشل تسجيل الدخول");
    } catch {
      setError("تعذّر الاتصال بالخادم");
    }
    setBusy(false);
  };

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-br from-sky-brand to-violet-brand p-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-5 text-center">
          {logo ? (
            <SiteLogo logo={logo} size="h-16 w-16" className="mx-auto mb-3" />
          ) : (
            <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-sky-brand text-2xl text-white">🔒</div>
          )}
          <h1 className="text-xl font-black">لوحة تحكم المدير</h1>
          {siteName && <p className="mt-0.5 text-sm font-bold text-sky-dark">{siteName}</p>}
          <p className="mt-1 text-sm text-slate-500">الدخول مقصور على حساب المدير المعتمد فقط</p>
        </div>

        <label className="label" htmlFor="email">
          البريد الإلكتروني
        </label>
        <input
          id="email"
          type="email"
          dir="ltr"
          required
          autoFocus
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="input"
        />

        <label className="label mt-3" htmlFor="pw">
          كلمة المرور
        </label>
        <input
          id="pw"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="input"
        />

        {error && (
          <p role="alert" className="mt-3 rounded-lg bg-red-50 p-2.5 text-sm font-bold text-red-700 ring-1 ring-red-200">
            {error}
          </p>
        )}
        <button disabled={busy || !email || !password} className="btn-primary mt-4 w-full py-2.5">
          {busy ? "جارِ التحقق…" : "دخول"}
        </button>
      </form>
    </div>
  );
}
