/**
 * Candidate details collected before the assessment ("פרטים בסיסיים").
 *
 * Three tiers:
 * 1. Standard job-related details, asked in every role (availability, scope, experience, commute, work authorisation...).
 * 2. Optional job-related details the employer switches on (driving licence, legal minimum age of 18).
 * 3. Sensitive details (age, family status, religious lifestyle) — Israel only, and only when the employer states why the
 *    nature of the role requires it (Equal Employment Opportunities Law, s.2(c)) and an AI review accepts that reason.
 *    They are always optional for the candidate ("prefer not to say"), never sent to the evaluation, never scored,
 *    and shown to the employer in a separate, labelled box.
 */

export const AVAILABILITY = ["now", "2w", "1m", "later"] as const;
export const SCOPE = ["full", "part", "shifts", "flex"] as const;
export const COMMUTE = ["easy", "ok", "hard"] as const;
export const YESNO = ["yes", "no"] as const;
export const LICENSE = ["none", "car", "heavy"] as const;
export const MARITAL = ["single", "married", "divorced", "widowed", "na"] as const;
export const RELIGION = ["secular", "traditional", "religious", "haredi", "other", "na"] as const;

export const SENSITIVE = ["age", "marital", "religion"] as const;
export type Sensitive = (typeof SENSITIVE)[number];

export type ProfileConfig = {
  license?: boolean;
  adult?: boolean;
  /** Approved sensitive fields with the employer's job-related reason (shown to the candidate) */
  sensitive?: Partial<Record<Sensitive, string>>;
  /** Israel: details for setting up the employee (Form 101), sealed until the employer marks the candidate as hired */
  onboarding?: boolean;
};

export type CandidateProfile = {
  availability?: string; scope?: string; experience?: number; commute?: string; workAuth?: string;
  lastRole?: string; education?: string; languages?: string; salary?: string; link?: string; notes?: string;
  license?: string; adult?: string;
  age?: number | "na"; marital?: string; religion?: string; religionStyle?: string;
};

export const STANDARD_REQUIRED = ["availability", "scope", "experience", "commute", "workAuth"] as const;
export const REASON_MIN = 15;

const s = (v: unknown, max: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);
const one = <T extends readonly string[]>(list: T, v: unknown): T[number] | undefined => (list.includes(String(v)) ? (String(v) as T[number]) : undefined);

export function parseConfig(json: string | null | undefined): ProfileConfig {
  try {
    const c = JSON.parse(json || "{}") as ProfileConfig;
    const out: ProfileConfig = { license: Boolean(c.license), adult: Boolean(c.adult) };
    const sens: Partial<Record<Sensitive, string>> = {};
    for (const k of SENSITIVE) if (typeof c.sensitive?.[k] === "string" && c.sensitive[k]!.trim().length >= REASON_MIN) sens[k] = s(c.sensitive[k], 300);
    if (Object.keys(sens).length) out.sensitive = sens;
    if (c.onboarding) out.onboarding = true;
    return out;
  } catch {
    return {};
  }
}

/** Reads the employer's choices from a form: pLicense, pAdult, and sAge / sMarital / sReligion (the reasons). */
export function configFromForm(raw: Record<string, unknown>, jurisdiction: string): { config: ProfileConfig; requested: Partial<Record<Sensitive, string>>; short: Sensitive[] } {
  const config: ProfileConfig = { license: raw.pLicense === "1" || raw.pLicense === true, adult: raw.pAdult === "1" || raw.pAdult === true };
  if (jurisdiction === "IL" && (raw.pOnboarding === "1" || raw.pOnboarding === true)) config.onboarding = true;
  const requested: Partial<Record<Sensitive, string>> = {};
  const short: Sensitive[] = [];
  const keys: Record<Sensitive, string> = { age: "sAge", marital: "sMarital", religion: "sReligion" };
  if (jurisdiction === "IL") {
    for (const k of SENSITIVE) {
      const on = raw[`${keys[k]}On`] === "1" || raw[`${keys[k]}On`] === true;
      if (!on) continue;
      const reason = s(raw[keys[k]], 300);
      if (reason.length < REASON_MIN) short.push(k);
      else requested[k] = reason;
    }
  }
  return { config, requested, short };
}

/** Validates what the candidate filled in against the role's configuration. Returns the clean profile and the invalid fields. */
export function cleanProfile(raw: Record<string, unknown> | undefined, cfg: ProfileConfig): { profile: CandidateProfile; bad: string[] } {
  const r = raw || {};
  const p: CandidateProfile = {};
  const bad: string[] = [];
  p.availability = one(AVAILABILITY, r.availability);
  p.scope = one(SCOPE, r.scope);
  p.commute = one(COMMUTE, r.commute);
  p.workAuth = one(YESNO, r.workAuth);
  const exp = Number(String(r.experience ?? "").replace(",", "."));
  if (String(r.experience ?? "").trim() !== "" && Number.isFinite(exp) && exp >= 0 && exp <= 60) p.experience = Math.round(exp * 2) / 2;
  for (const k of STANDARD_REQUIRED) if (p[k] === undefined) bad.push(k);
  const texts: [keyof CandidateProfile, number][] = [["lastRole", 200], ["education", 300], ["languages", 150], ["salary", 60], ["notes", 600]];
  for (const [k, max] of texts) {
    const v = s(r[k], max);
    if (v) (p as Record<string, unknown>)[k] = v;
  }
  const link = s(r.link, 300);
  if (link) {
    if (/^(https?:\/\/)?[^\s/$.?#][^\s]*\.[^\s]{2,}$/i.test(link)) p.link = /^https?:\/\//i.test(link) ? link : `https://${link}`;
    else bad.push("link");
  }
  if (cfg.license) {
    p.license = one(LICENSE, r.license);
    if (!p.license) bad.push("license");
  }
  if (cfg.adult) {
    p.adult = one(YESNO, r.adult);
    if (!p.adult) bad.push("adult");
  }
  const sens = cfg.sensitive || {};
  if (sens.age) {
    if (r.age === "na") p.age = "na";
    else {
      const a = Number(r.age);
      if (String(r.age ?? "").trim() === "") p.age = undefined;
      else if (Number.isInteger(a) && a >= 14 && a <= 90) p.age = a;
      else bad.push("age");
    }
  }
  if (sens.marital) p.marital = one(MARITAL, r.marital);
  if (sens.religion) {
    p.religion = one(RELIGION, r.religion);
    const style = s(r.religionStyle, 80);
    if (style && p.religion !== "na") p.religionStyle = style;
  }
  for (const k of Object.keys(p) as (keyof CandidateProfile)[]) if (p[k] === undefined) delete p[k];
  return { profile: p, bad };
}

export function parseProfile(json: string | null | undefined): CandidateProfile {
  try {
    return (JSON.parse(json || "{}") as CandidateProfile) || {};
  } catch {
    return {};
  }
}

/** The sensitive part only (for the separate box in the report) */
export function sensitivePart(p: CandidateProfile): Pick<CandidateProfile, "age" | "marital" | "religion" | "religionStyle"> {
  const out: Pick<CandidateProfile, "age" | "marital" | "religion" | "religionStyle"> = {};
  if (p.age !== undefined) out.age = p.age;
  if (p.marital) out.marital = p.marital;
  if (p.religion) out.religion = p.religion;
  if (p.religionStyle) out.religionStyle = p.religionStyle;
  return out;
}

/**
 * פרטים להקמת עובד (טופס 101): תאריך לידה, מצב משפחתי, ילדים וכתובת.
 * נאספים באותו טופס לפני המבחן, אבל נשמרים בעמודה נפרדת (candidates.onboarding):
 * לא נשלחים להערכה, לא מוצגים בדוח, ונפתחים למעסיק רק אחרי שסימן שהמועמד התקבל.
 * מותר לא למלא. אצל מי שלא התקבל הם נמחקים אחרי ONBOARDING_KEEP_DAYS.
 * המפתחות בטופס מתחילים ב-ob_ כדי שלא יתערבבו בפרטי ההתאמה.
 */
export type OnboardingDetails = {
  birthDate?: string; // YYYY-MM-DD
  marital?: string;
  children?: number;
  childrenYears?: number[];
  street?: string;
  city?: string;
  zip?: string;
};
export const ONBOARDING_KEEP_DAYS = 60;
export const ONBOARDING_KEYS = ["birthDate", "marital", "children", "childrenYears", "street", "city", "zip"] as const;

export function cleanOnboarding(raw: Record<string, unknown> | undefined, cfg: ProfileConfig, now = new Date()): { data: OnboardingDetails | null; bad: string[] } {
  if (!cfg.onboarding) return { data: null, bad: [] };
  const r = raw || {};
  const d: OnboardingDetails = {};
  const bad: string[] = [];
  const bd = s(r.ob_birthDate, 10);
  if (bd) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(bd);
    const dt = m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null;
    const ok = dt && dt.getUTCDate() === +m![3] && +m![1] >= now.getUTCFullYear() - 90 && dt.getTime() <= now.getTime() - 14 * 365.25 * 86400_000;
    if (ok) d.birthDate = bd;
    else bad.push("ob_birthDate");
  }
  d.marital = one(MARITAL.filter((x) => x !== "na"), r.ob_marital);
  const kids = String(r.ob_children ?? "").trim();
  if (kids) {
    const n = Number(kids);
    if (Number.isInteger(n) && n >= 0 && n <= 20) d.children = n;
    else bad.push("ob_children");
  }
  const years = s(r.ob_childrenYears, 120);
  if (years) {
    const list = years.split(/[\s,;/]+/).filter(Boolean).map(Number);
    const y = now.getUTCFullYear();
    if (list.length && list.every((v) => Number.isInteger(v) && v >= y - 60 && v <= y)) d.childrenYears = list.slice(0, 20);
    else bad.push("ob_childrenYears");
  }
  const street = s(r.ob_street, 120), city = s(r.ob_city, 60), zip = s(r.ob_zip, 7).replace(/\D/g, "");
  if (street) d.street = street;
  if (city) d.city = city;
  if (zip) {
    if (zip.length === 7) d.zip = zip;
    else bad.push("ob_zip");
  }
  for (const k of Object.keys(d) as (keyof OnboardingDetails)[]) if (d[k] === undefined) delete d[k];
  return { data: Object.keys(d).length ? d : null, bad };
}

export function parseOnboarding(json: string | null | undefined): OnboardingDetails | null {
  try {
    const d = JSON.parse(json || "null") as OnboardingDetails | null;
    return d && typeof d === "object" ? d : null;
  } catch {
    return null;
  }
}

/** גיל במלאות היום, לפי תאריך הלידה */
export function ageOn(birthDate: string, now = new Date()): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthDate);
  if (!m) return null;
  let a = now.getUTCFullYear() - +m[1];
  if (now.getUTCMonth() + 1 < +m[2] || (now.getUTCMonth() + 1 === +m[2] && now.getUTCDate() < +m[3])) a--;
  return a;
}
