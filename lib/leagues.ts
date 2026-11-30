/**
 * Arabic display names for well-known competitions, as returned by the match APIs
 * (api-football / football-data / custom). Some names are shared by several
 * countries ("Premier League", "Serie A", "Ligue 1"…), so entries can be scoped by country.
 * Order = display priority on the home page (earlier = shown first).
 */
const LEAGUES: { names: string[]; country?: string[]; ar: string }[] = [
  { names: ["uefa champions league", "champions league"], ar: "دوري أبطال أوروبا" },
  { names: ["premier league"], country: ["england"], ar: "الدوري الإنجليزي الممتاز" },
  { names: ["la liga", "laliga", "primera division", "laliga ea sports"], country: ["spain", ""], ar: "الدوري الإسباني" },
  { names: ["serie a"], country: ["italy"], ar: "الدوري الإيطالي" },
  { names: ["bundesliga", "1. bundesliga"], country: ["germany"], ar: "الدوري الألماني" },
  { names: ["ligue 1"], country: ["france"], ar: "الدوري الفرنسي" },
  { names: ["pro league", "saudi pro league", "saudi professional league", "roshn saudi league"], country: ["saudi-arabia", "saudi arabia"], ar: "الدوري السعودي" },
  { names: ["botola pro", "botola pro 1", "botola"], ar: "الدوري المغربي" },
  { names: ["premier league"], country: ["egypt"], ar: "الدوري المصري" },
  { names: ["ligue 1", "ligue professionnelle 1"], country: ["algeria"], ar: "الدوري الجزائري" },
  { names: ["ligue 1", "ligue professionnelle 1"], country: ["tunisia"], ar: "الدوري التونسي" },
  { names: ["super lig", "trendyol super lig"], ar: "الدوري التركي" },
  { names: ["eredivisie"], ar: "الدوري الهولندي" },
  { names: ["primeira liga", "liga portugal", "liga portugal betclic"], ar: "الدوري البرتغالي" },
  { names: ["uefa europa league", "europa league"], ar: "الدوري الأوروبي" },
  { names: ["uefa europa conference league", "uefa conference league", "conference league"], ar: "دوري المؤتمر الأوروبي" },
  { names: ["caf champions league"], ar: "دوري أبطال أفريقيا" },
  { names: ["caf confederation cup"], ar: "كأس الكونفدرالية الأفريقية" },
  { names: ["afc champions league", "afc champions league elite"], ar: "دوري أبطال آسيا" },
  { names: ["world cup", "fifa world cup"], ar: "كأس العالم" },
  { names: ["africa cup of nations", "africa cup of nations qualification"], ar: "كأس أمم أفريقيا" },
  { names: ["uefa nations league"], ar: "دوري الأمم الأوروبية" },
  { names: ["euro championship", "european championship"], ar: "كأس أمم أوروبا" },
  { names: ["arab cup", "fifa arab cup"], ar: "كأس العرب" },
  { names: ["fifa club world cup", "club world cup"], ar: "كأس العالم للأندية" },
  { names: ["stars league", "qatar stars league"], ar: "الدوري القطري" },
  { names: ["uae pro league", "pro league"], country: ["united-arab-emirates", "uae", "united arab emirates"], ar: "الدوري الإماراتي" },
  { names: ["championship"], country: ["england"], ar: "دوري البطولة الإنجليزية" },
  { names: ["fa cup"], ar: "كأس الاتحاد الإنجليزي" },
  { names: ["league cup", "efl cup", "carabao cup"], country: ["england"], ar: "كأس الرابطة الإنجليزية" },
  { names: ["copa del rey"], ar: "كأس ملك إسبانيا" },
  { names: ["coppa italia"], ar: "كأس إيطاليا" },
  { names: ["dfb pokal", "dfb-pokal"], ar: "كأس ألمانيا" },
  { names: ["coupe de france"], ar: "كأس فرنسا" },
  { names: ["king's cup", "kings cup"], country: ["saudi-arabia", "saudi arabia"], ar: "كأس خادم الحرمين الشريفين" },
  { names: ["serie a"], country: ["brazil"], ar: "الدوري البرازيلي" },
  { names: ["liga profesional argentina", "primera division"], country: ["argentina"], ar: "الدوري الأرجنتيني" },
  { names: ["major league soccer", "mls"], ar: "الدوري الأمريكي" },
  { names: ["friendlies"], ar: "مباريات ودية دولية" },
  { names: ["club friendlies"], ar: "مباريات ودية للأندية" },
];

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

function find(competition: string, country: string) {
  const n = norm(competition);
  const c = norm(country);
  // A country-scoped entry wins over a generic one with the same name
  let generic = -1;
  for (let i = 0; i < LEAGUES.length; i++) {
    const l = LEAGUES[i];
    if (!l.names.includes(n)) continue;
    if (l.country) {
      if (l.country.includes(c)) return i;
    } else if (generic < 0) generic = i;
  }
  return generic;
}

/** Arabic name for a well-known competition, otherwise the name as stored. */
export function leagueName(competition: string, country = ""): string {
  if (!competition.trim()) return country.trim() ? `بطولات ${country.trim()}` : "بطولات أخرى";
  const i = find(competition, country);
  return i >= 0 ? LEAGUES[i].ar : competition.trim();
}

/** Sort weight: known competitions keep the order above, unknown ones come after. */
export function leaguePriority(competition: string, country = ""): number {
  const i = find(competition, country);
  return i >= 0 ? i : LEAGUES.length;
}
