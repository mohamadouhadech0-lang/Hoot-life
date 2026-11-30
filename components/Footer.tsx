import Link from "next/link";

export default function Footer({ siteName }: { siteName: string }) {
  return (
    <footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
      <p>
        © {new Date().getFullYear()} {siteName} — جميع الحقوق محفوظة
      </p>
      <p className="mt-1">
        <Link href="/" className="hover:text-sky-dark">
          جدول المباريات
        </Link>
      </p>
    </footer>
  );
}
