const TIMEOUT_MS = 20000;

/** fetch wrapper for the admin API: JSON in/out, clear Arabic errors, and a hard timeout so the UI never hangs. */
export async function api<T = any>(url: string, method = "GET", body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (e: any) {
    if (e?.name === "TimeoutError" || e?.name === "AbortError") {
      throw new Error(`انتهت مهلة الاتصال بالخادم (${TIMEOUT_MS / 1000} ثانية). تحقّق من اتصال قاعدة البيانات ثم أعد المحاولة.`);
    }
    throw new Error("تعذّر الاتصال بالخادم. تحقّق من اتصالك بالإنترنت.");
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) throw Object.assign(new Error(data.error || "غير مصرح"), { status: 401 });
  if (!res.ok) throw Object.assign(new Error(data.error || `خطأ من الخادم (HTTP ${res.status})`), { status: res.status });
  return data as T;
}

/** تحويل ISO إلى قيمة input[type=datetime-local] بتوقيت المتصفح */
export function toLocalInput(iso: string) {
  const d = new Date(iso);
  const off = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - off).toISOString().slice(0, 16);
}

export function fromLocalInput(v: string) {
  return new Date(v).toISOString();
}
