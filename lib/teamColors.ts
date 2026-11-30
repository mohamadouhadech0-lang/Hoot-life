import { norm } from "./news";

/** ألوان الأندية والمنتخبات المعروفة: [اللون الأساسي، اللون الثانوي] — الأسماء بالعربية والإنجليزية */
const CLUBS: [string[], string, string][] = [
  // إسبانيا
  [["real madrid", "ريال مدريد"], "#febe10", "#00529f"],
  [["barcelona", "برشلونة"], "#a50044", "#004d98"],
  [["atletico madrid", "atlético madrid", "atletico", "اتلتيكو مدريد", "أتلتيكو مدريد"], "#cb3524", "#262e61"],
  [["sevilla", "اشبيلية", "إشبيلية"], "#d71920", "#f4f4f4"],
  [["real betis", "betis", "ريال بيتيس", "بيتيس"], "#0bb363", "#f4f4f4"],
  [["valencia", "فالنسيا"], "#ee3524", "#1a1a1a"],
  [["villarreal", "فياريال"], "#ffe667", "#005187"],
  [["athletic club", "athletic bilbao", "اتلتيك بلباو", "أتلتيك بلباو"], "#ee2523", "#f4f4f4"],
  [["real sociedad", "ريال سوسيداد"], "#0067b1", "#f4f4f4"],
  [["getafe", "خيتافي"], "#005999", "#d71920"],
  [["espanyol", "اسبانيول", "إسبانيول"], "#007fc8", "#f4f4f4"],
  [["celta vigo", "celta", "سيلتا فيغو"], "#8ac3ee", "#e5254e"],
  [["osasuna", "اوساسونا", "أوساسونا"], "#d91a21", "#0a346f"],
  [["mallorca", "مايوركا"], "#e20613", "#1a1a1a"],
  [["girona", "جيرونا"], "#cd2534", "#f4f4f4"],
  [["rayo vallecano", "رايو فاييكانو"], "#e53027", "#f4f4f4"],
  [["alaves", "alavés", "الافيس", "ألافيس"], "#0761af", "#f4f4f4"],
  [["las palmas", "لاس بالماس"], "#ffe400", "#0055a5"],
  [["leganes", "leganés", "ليغانيس"], "#0055a5", "#f4f4f4"],
  [["valladolid", "بلد الوليد"], "#921b88", "#f4f4f4"],
  // إنجلترا
  [["manchester united", "man united", "مانشستر يونايتد"], "#da291c", "#fbe122"],
  [["manchester city", "man city", "مانشستر سيتي"], "#6cabdd", "#1c2c5b"],
  [["liverpool", "ليفربول"], "#c8102e", "#00b2a9"],
  [["arsenal", "ارسنال", "أرسنال"], "#ef0107", "#f4f4f4"],
  [["chelsea", "تشيلسي"], "#034694", "#f4f4f4"],
  [["tottenham", "توتنهام"], "#132257", "#f4f4f4"],
  [["newcastle", "نيوكاسل"], "#241f20", "#f4f4f4"],
  [["aston villa", "استون فيلا", "أستون فيلا"], "#670e36", "#95bfe5"],
  [["west ham", "وست هام"], "#7a263a", "#1bb1e7"],
  [["everton", "ايفرتون", "إيفرتون"], "#003399", "#f4f4f4"],
  [["brighton", "برايتون"], "#0057b8", "#f4f4f4"],
  // إيطاليا
  [["juventus", "يوفنتوس"], "#1a1a1a", "#f4f4f4"],
  [["inter milan", "internazionale", "inter", "انتر ميلان", "إنتر ميلان", "الانتر", "الإنتر"], "#0068a8", "#1a1a1a"],
  [["ac milan", "milan", "ميلان"], "#fb090b", "#1a1a1a"],
  [["napoli", "نابولي"], "#12a0d7", "#f4f4f4"],
  [["as roma", "roma", "روما"], "#8e1f2f", "#f0bc42"],
  [["lazio", "لاتسيو"], "#87d8f7", "#f4f4f4"],
  [["atalanta", "اتالانتا", "أتالانتا"], "#1e71b8", "#1a1a1a"],
  [["fiorentina", "فيورنتينا"], "#482e92", "#f4f4f4"],
  // ألمانيا وفرنسا وغيرها
  [["bayern", "بايرن"], "#dc052d", "#f4f4f4"],
  [["borussia dortmund", "dortmund", "دورتموند"], "#fde100", "#1a1a1a"],
  [["leverkusen", "ليفركوزن"], "#e32221", "#1a1a1a"],
  [["rb leipzig", "leipzig", "لايبزيغ"], "#dd0741", "#f4f4f4"],
  [["paris saint germain", "paris saint-germain", "psg", "باريس سان جيرمان"], "#004170", "#da291c"],
  [["marseille", "مارسيليا"], "#2faee0", "#f4f4f4"],
  [["lyon", "ليون"], "#1a3d8f", "#da0812"],
  [["monaco", "موناكو"], "#e51b22", "#f4f4f4"],
  [["benfica", "بنفيكا"], "#e83030", "#f4f4f4"],
  [["porto", "بورتو"], "#003893", "#f4f4f4"],
  [["sporting", "سبورتينغ"], "#008057", "#f4f4f4"],
  [["ajax", "اياكس", "أياكس"], "#d2122e", "#f4f4f4"],
  [["galatasaray", "غلطة سراي"], "#a90432", "#fdb912"],
  [["fenerbahce", "fenerbahçe", "فنربخشة"], "#163962", "#ffed00"],
  [["inter miami", "انتر ميامي", "إنتر ميامي"], "#f7b5cd", "#231f20"],
  // العرب
  [["al hilal", "al-hilal", "الهلال"], "#005baa", "#f4f4f4"],
  [["al nassr", "al-nassr", "النصر"], "#fcd116", "#1e3a8a"],
  [["al ittihad", "al-ittihad", "الاتحاد"], "#fcd116", "#1a1a1a"],
  [["al ahli saudi", "الاهلي السعودي", "الأهلي السعودي"], "#00813e", "#f4f4f4"],
  [["al shabab", "الشباب"], "#f4f4f4", "#1a1a1a"],
  [["al ahly", "الاهلي", "الأهلي"], "#c8102e", "#f4f4f4"],
  [["zamalek", "الزمالك"], "#f4f4f4", "#d71920"],
  [["pyramids", "بيراميدز"], "#0d2c6c", "#87ceeb"],
  [["wydad", "الوداد"], "#d71920", "#f4f4f4"],
  [["raja", "الرجاء"], "#00843d", "#f4f4f4"],
  [["esperance", "الترجي"], "#d71920", "#fcd116"],
  [["al sadd", "السد"], "#f4f4f4", "#1a1a1a"],
  [["al ain", "العين"], "#5c2d91", "#f4f4f4"],
  // منتخبات
  [["morocco", "المغرب"], "#c1272d", "#006233"],
  [["saudi arabia", "السعودية"], "#006c35", "#f4f4f4"],
  [["egypt", "مصر"], "#ce1126", "#1a1a1a"],
  [["algeria", "الجزائر"], "#006233", "#f4f4f4"],
  [["tunisia", "تونس"], "#e70013", "#f4f4f4"],
  [["spain", "اسبانيا", "إسبانيا"], "#aa151b", "#f1bf00"],
  [["france", "فرنسا"], "#002395", "#ed2939"],
  [["argentina", "الارجنتين", "الأرجنتين"], "#75aadb", "#f4f4f4"],
  [["brazil", "البرازيل"], "#ffdf00", "#009c3b"],
];

/** إزالة اللهجات اللاتينية (é → e) ثم تطبيع العربية وتحويل الرموز إلى مسافات */
function clean(s: string) {
  const latin = s.normalize("NFD").replace(/[̀-ͯ]/g, "").normalize("NFC");
  return norm(latin).replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

// أطول الأسماء أولاً حتى لا يطابق "inter" اسم "inter miami" مثلاً
const INDEX = CLUBS.flatMap(([names, a, b]) => names.map((n) => ({ key: clean(n), colors: [a, b] as [string, string] }))).sort(
  (x, y) => y.key.length - x.key.length
);

/** ألوان احتياطية متناسقة (نفس ألوان درع الشعار البديل في TeamLogo) */
export const FALLBACK_COLORS = ["#29a9e1", "#f0625f", "#7b5cd6", "#16a34a", "#ea580c", "#0f766e", "#be185d", "#1d4ed8", "#a16207"];

export function hashIndex(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % FALLBACK_COLORS.length;
}


function known(name: string): [string, string] | null {
  const n = clean(name);
  if (!n) return null;
  // مطابقة كلمة كاملة لتجنّب الإيجابيات الكاذبة
  const padded = ` ${n} `;
  for (const { key, colors } of INDEX) {
    if (padded.includes(` ${key} `)) return colors;
  }
  return null;
}

function rgb(hex: string) {
  const v = parseInt(hex.slice(1), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

function distance(a: string, b: string) {
  const [r1, g1, b1] = rgb(a);
  const [r2, g2, b2] = rgb(b);
  return Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2);
}

/** يعيد لونَي الفريقين للخلفية المدمجة، مع ضمان اختلافهما بصرياً */
export function matchColors(home: string, away: string): { home: string; away: string } {
  const h = known(home);
  const a = known(away);
  const hi = hashIndex(home);
  let ai = hashIndex(away);
  if (!h && !a && ai === hi) ai = (ai + 3) % FALLBACK_COLORS.length;
  const homeC = h ? h[0] : FALLBACK_COLORS[hi];
  let awayC = a ? a[0] : FALLBACK_COLORS[ai];
  // إن تشابه اللونان (مثل خيتافي وإسبانيول — كلاهما أزرق) نستخدم اللون الثانوي للضيف
  if (distance(homeC, awayC) < 90) {
    const alt = a ? a[1] : FALLBACK_COLORS[(ai + 4) % FALLBACK_COLORS.length];
    awayC = distance(homeC, alt) >= 90 ? alt : h ? h[1] : awayC;
  }
  return { home: homeC, away: awayC };
}
