import type { DB, Match, Settings } from "./types";
import { DEFAULT_BRANDING } from "./branding";
import { DEFAULT_DAY_TABS, sanitizeDayTabs } from "./dayTabs";
import { DEFAULT_NEWS_API } from "./news";
import { DEFAULT_PLAYER_THEME } from "./playerTheme";
import { DEFAULT_UI } from "./ui";

const H = 60 * 60 * 1000;

function demoServers(label: string) {
  const placeholder = (q: string, n: number) => `<div style="display:flex;align-items:center;justify-content:center;width:100%;height:100%;background:linear-gradient(135deg,#0f172a,#1e3a5f);color:#fff;font-family:Cairo,Tahoma,sans-serif;text-align:center;padding:12px;box-sizing:border-box">
  <div><div style="font-size:clamp(28px,7vw,46px)">▶</div><div style="font-size:clamp(14px,3.5vw,20px);font-weight:700">${label}</div><div style="opacity:.75;font-size:clamp(11px,2.8vw,14px);margin-top:6px">مشغّل تجريبي — سيرفر ${n} (${q})<br>الصق كود التضمين المرخّص من لوحة التحكم</div></div>
</div>`;
  return [
    { id: "s1", name: "سيرفر 1", quality: "HD" as const, type: "html" as const, content: placeholder("HD", 1) },
    { id: "s2", name: "سيرفر 2", quality: "FHD" as const, type: "html" as const, content: placeholder("FHD", 2) },
    { id: "s3", name: "سيرفر 3", quality: "SD" as const, type: "html" as const, content: placeholder("SD", 3) },
  ];
}

function emptyCoverage() {
  return { title: "", body: "", homeLineup: "", awayLineup: "", published: false };
}

type Raw = [string, string, number, number | null, number | null, Match["status"], string, string, string];

export function buildSeed(): DB {
  const now = Date.now();
  const raw: Raw[] = [
    // الأمس
    ["الهلال", "النصر", -26, 2, 1, "finished", "القناة الرياضية 1", "السعودية", "دوري روشن"],
    ["ريال مدريد", "إشبيلية", -24.5, 3, 0, "finished", "القناة الرياضية 2", "إسبانيا", "الدوري الإسباني"],
    ["الأهلي", "الزمالك", -23, 1, 1, "finished", "القناة الرياضية 3", "مصر", "الدوري المصري"],
    // اليوم
    ["برشلونة", "أتلتيكو مدريد", -0.7, 0, 0, "live", "القناة الرياضية 1", "إسبانيا", "الدوري الإسباني"],
    ["مانشستر سيتي", "ليفربول", -0.4, 1, 0, "live", "القناة الرياضية 2", "إنجلترا", "الدوري الإنجليزي"],
    ["الوداد", "الرجاء", -2.5, 2, 2, "finished", "القناة الرياضية 4", "المغرب", "البطولة المغربية"],
    ["بايرن ميونخ", "دورتموند", 1.5, null, null, "upcoming", "القناة الرياضية 3", "ألمانيا", "الدوري الألماني"],
    ["إنتر ميلان", "يوفنتوس", 3, null, null, "upcoming", "القناة الرياضية 5", "إيطاليا", "الدوري الإيطالي"],
    // الغد
    ["الاتحاد", "الأهلي السعودي", 23, null, null, "upcoming", "القناة الرياضية 1", "السعودية", "دوري روشن"],
    ["باريس سان جيرمان", "مارسيليا", 25, null, null, "upcoming", "القناة الرياضية 2", "فرنسا", "الدوري الفرنسي"],
    ["الترجي", "النجم الساحلي", 26.5, null, null, "upcoming", "القناة الرياضية 6", "تونس", "الرابطة التونسية"],
  ];

  const matches: Match[] = raw.map((r, i) => ({
    id: `demo-${i + 1}`,
    home: { name: r[0], logo: "" },
    away: { name: r[1], logo: "" },
    kickoff: new Date(Math.round((now + r[2] * H) / (5 * 60 * 1000)) * 5 * 60 * 1000).toISOString(),
    homeScore: r[3],
    awayScore: r[4],
    status: r[5],
    channel: r[6],
    country: r[7],
    competition: r[8],
    servers: demoServers(`${r[0]} × ${r[1]}`),
    coverage: emptyCoverage(),
    source: "manual",
  }));

  // تغطية تجريبية لمباراة اليوم
  matches[3].coverage = {
    title: "قمة نارية في كتالونيا: برشلونة يستضيف أتلتيكو مدريد",
    body: `<p>يدخل <strong>برشلونة</strong> مواجهة اليوم بمعنويات مرتفعة بعد سلسلة من الانتصارات المتتالية، بينما يسعى <strong>أتلتيكو مدريد</strong> لتقليص الفارق في صدارة الترتيب.</p>
<h3>مفاتيح المباراة</h3>
<ul><li>السيطرة على وسط الملعب ستكون حاسمة.</li><li>الكرات الثابتة سلاح أتلتيكو الأبرز.</li><li>سرعة الأطراف لدى برشلونة قد تصنع الفارق.</li></ul>
<p>التوقع: مباراة متكافئة مع أفضلية طفيفة لأصحاب الأرض.</p>`,
    homeLineup: "تير شتيغن\nكوندي\nأراوخو\nكوبارسي\nبالدي\nدي يونغ\nبيدري\nغافي\nيامال\nليفاندوفسكي\nرافينيا",
    awayLineup: "أوبلاك\nمولينا\nخيمينيز\nلونغليه\nهيرموسو\nكوكي\nدي بول\nليمار\nغريزمان\nسورلوث\nألفاريز",
    published: true,
    updatedAt: new Date(now).toISOString(),
  };

  // خبر ثانٍ في نفس البطولة ليظهر ضمن "أخبار البطولة"
  matches[1].coverage = {
    title: "ريال مدريد يكتسح إشبيلية بثلاثية نظيفة",
    body: `<p>حقق <strong>ريال مدريد</strong> فوزاً مريحاً على ضيفه إشبيلية بثلاثة أهداف دون رد، ليواصل الضغط على المتصدر.</p>
<p>سيطر أصحاب الأرض على مجريات اللقاء منذ الدقائق الأولى، وحسموا النتيجة قبل نهاية الشوط الأول.</p>`,
    homeLineup: "",
    awayLineup: "",
    published: true,
    updatedAt: new Date(now - 22 * H).toISOString(),
  };

  const t = (team: string, played: number, won: number, drawn: number, gf: number, ga: number) => ({
    team,
    played,
    won,
    drawn,
    lost: played - won - drawn,
    gf,
    ga,
  });

  const standings: DB["standings"] = {
    "الدوري الإسباني": [
      t("برشلونة", 14, 11, 1, 38, 14),
      t("ريال مدريد", 14, 10, 3, 31, 12),
      t("أتلتيكو مدريد", 14, 9, 3, 25, 11),
      t("فياريال", 14, 8, 2, 22, 15),
      t("أتلتيك بلباو", 14, 7, 4, 19, 13),
      t("ريال بيتيس", 14, 6, 5, 20, 17),
      t("إشبيلية", 14, 5, 3, 17, 21),
      t("فالنسيا", 14, 3, 5, 14, 22),
    ],
    "الدوري الإنجليزي": [
      t("ليفربول", 13, 10, 2, 29, 11),
      t("آرسنال", 13, 9, 3, 26, 10),
      t("مانشستر سيتي", 13, 8, 2, 28, 15),
      t("تشيلسي", 13, 7, 3, 24, 16),
      t("أستون فيلا", 13, 6, 4, 19, 17),
      t("توتنهام", 13, 6, 2, 23, 20),
      t("نيوكاسل", 13, 5, 4, 17, 16),
      t("مانشستر يونايتد", 13, 5, 3, 16, 18),
    ],
    "دوري روشن": [
      t("الهلال", 12, 9, 2, 30, 9),
      t("الاتحاد", 12, 8, 3, 26, 12),
      t("النصر", 12, 8, 2, 28, 13),
      t("الأهلي السعودي", 12, 7, 3, 21, 12),
      t("القادسية", 12, 6, 3, 18, 14),
      t("الشباب", 12, 5, 3, 16, 17),
    ],
  };

  const settings: Settings = {
    siteName: "هوت لايف",
    branding: { ...DEFAULT_BRANDING },
    dayTabs: sanitizeDayTabs(DEFAULT_DAY_TABS),
    api: {
      provider: "api-football",
      baseUrl: "https://v3.football.api-sports.io",
      apiKey: "",
      autoSync: false,
      syncIntervalMinutes: 10,
      filter: "",
    },
    newsApi: { ...DEFAULT_NEWS_API },
    playerTheme: { ...DEFAULT_PLAYER_THEME },
    ui: { ...DEFAULT_UI },
    ads: [
      {
        id: "ad1",
        name: "بانر أعلى الجدول",
        enabled: true,
        position: "top_table",
        code: `<div style="background:#fff7ed;border:2px dashed #fb923c;color:#9a3412;padding:14px;text-align:center;border-radius:12px;font-family:Cairo,Tahoma">مساحة إعلانية تجريبية (1) — أعلى الجدول 728×90</div>`,
      },
      {
        id: "ad2",
        name: "إعلان بين المباريات",
        enabled: false,
        position: "between_matches",
        code: "",
      },
      {
        id: "ad3",
        name: "فوق المشغّل",
        enabled: true,
        position: "above_player",
        code: `<div style="background:#eff6ff;border:2px dashed #60a5fa;color:#1e40af;padding:14px;text-align:center;border-radius:12px;font-family:Cairo,Tahoma">مساحة إعلانية تجريبية (3) — فوق مشغل الفيديو</div>`,
      },
      { id: "ad4", name: "أسفل المشغّل", enabled: false, position: "below_player", code: "" },
      { id: "ad5", name: "أسفل الصفحة / Popunder", enabled: false, position: "page_bottom", code: "" },
    ],
  };

  return { matches, news: [], settings, standings };
}
