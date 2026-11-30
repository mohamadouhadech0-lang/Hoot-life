import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center p-6 text-center">
      <div>
        <div className="text-6xl">⚽</div>
        <h1 className="mt-3 text-2xl font-black">الصفحة غير موجودة</h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">ربما انتهت المباراة أو تم حذفها.</p>
        <Link href="/" className="btn-primary mt-5">
          العودة إلى جدول المباريات
        </Link>
      </div>
    </main>
  );
}
