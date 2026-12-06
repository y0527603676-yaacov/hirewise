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
    return out;
  } catch {
    return {};
  }
}

/** Reads the employer's choices from a form: pLicense, pAdult, and sAge / sMarital / sReligion (the reasons). */
export function configFromForm(raw: Record<string, unknown>, jurisdiction: string): { config: ProfileConfig; requested: Partial<Record<Sensitive, string>>; short: Sensitive[] } {
  const config: ProfileConfig = { license: raw.pLicense === "1" || raw.pLicense === true, adult: raw.pAdult === "1" || raw.pAdult === true };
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
