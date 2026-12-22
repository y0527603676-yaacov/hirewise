/**
 * Follow-up request: the employer asks a candidate who already took the test to complete their details.
 * The candidate gets a personal link (/d/<token>) with only the details form — the test is not reopened.
 */
import { randomBytes } from "crypto";
import { eq } from "drizzle-orm";
import { getDb } from "./db";
import { candidates, candidateSubmissions, jobProfiles, users, type User } from "./schema";
import { appUrl, notifyAddress } from "./constants";
import { mailConfigured, mailHtml, sendMail } from "./mail";
import { cleanOnboarding, cleanProfile, parseConfig, parseProfile } from "./core/profile";
import { profileDict } from "@/i18n/profile";
import { isLocale, type Locale } from "@/i18n";

const fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
const loc = (l: string | null | undefined): Locale => (isLocale(l) ? l : "en") as Locale;
export const detailsLink = (token: string, locale: string) => `${appUrl()}/d/${token}?lang=${locale}`;

export type DetailsRequestResult = { ok: true; link: string; emailed: boolean; waText: string; phone: string | null } | { ok: false };

/** Employer side: create (or reuse) the candidate's link and email it */
export async function requestDetails(user: User, subId: string): Promise<DetailsRequestResult> {
  const db = await getDb();
  const [row] = await db
    .select({ c: candidates, j: jobProfiles })
    .from(candidateSubmissions)
    .innerJoin(candidates, eq(candidates.id, candidateSubmissions.candidateId))
    .innerJoin(jobProfiles, eq(jobProfiles.id, candidateSubmissions.jobProfileId))
    .where(eq(candidateSubmissions.id, subId))
    .limit(1);
  if (!row || row.j.userId !== user.id) return { ok: false };
  const { c, j } = row;
  const token = c.detailsToken || randomBytes(18).toString("base64url");
  await db.update(candidates).set({ detailsToken: token, detailsRequestedAt: new Date() }).where(eq(candidates.id, c.id));
  const locale = loc(c.locale);
  const link = detailsLink(token, locale);
  const pd = profileDict(locale);
  const vars = { company: user.company || "", role: j.title, name: c.fullName };
  let emailed = false;
  if (mailConfigured()) {
    emailed = await sendMail({
      to: c.email,
      subject: fill(pd.reqMailSubject, vars),
      html: mailHtml(locale, { lines: [fill(pd.reqMailLine, vars), pd.reqIntro], button: { label: pd.reqMailBtn, href: link } }),
    });
  }
  // The WhatsApp text is in the employer's language (the employer sends it)
  const ed = profileDict(loc(user.locale));
  return { ok: true, link, emailed, waText: fill(ed.reqWaText, { ...vars, link }), phone: c.phone };
}

/** Candidate side: what the form needs */
export async function detailsByToken(token: string) {
  if (!token || token.length < 16) return null;
  const db = await getDb();
  const [row] = await db
    .select({ c: candidates, j: jobProfiles, owner: users })
    .from(candidates)
    .innerJoin(jobProfiles, eq(jobProfiles.id, candidates.jobProfileId))
    .innerJoin(users, eq(users.id, jobProfiles.userId))
    .where(eq(candidates.detailsToken, token))
    .limit(1);
  if (!row) return null;
  return { candidate: row.c, job: row.j, owner: row.owner, config: parseConfig(row.j.profileConfig), profile: parseProfile(row.c.profile) };
}

export type SaveDetailsResult = { ok: true } | { ok: false; code: "invalid"; fields: string[] } | { ok: false; code: "not_found" };

export async function saveDetails(token: string, raw: { phone: string; consent: boolean; profile: Record<string, unknown> }): Promise<SaveDetailsResult> {
  const found = await detailsByToken(token);
  if (!found) return { ok: false, code: "not_found" };
  const bad: string[] = [];
  const phone = String(raw.phone || "").trim().slice(0, 40);
  if (phone.replace(/\D/g, "").length < 7) bad.push("phone");
  if (!raw.consent) bad.push("consent");
  const { profile, bad: badProfile } = cleanProfile(raw.profile, found.config);
  const ob = cleanOnboarding(raw.profile, found.config);
  bad.push(...badProfile.map((k) => `p.${k}`), ...ob.bad.map((k) => `p.${k}`));
  if (bad.length) return { ok: false, code: "invalid", fields: bad };
  const db = await getDb();
  const first = !found.candidate.detailsCompletedAt;
  await db.update(candidates).set({ phone, profile: JSON.stringify(profile), ...(ob.data ? { onboarding: JSON.stringify(ob.data) } : {}), detailsCompletedAt: new Date() }).where(eq(candidates.id, found.candidate.id));
  // Tell the employer (first time only)
  if (first && mailConfigured()) {
    const to = notifyAddress(found.owner);
    const [sub] = await db.select({ id: candidateSubmissions.id }).from(candidateSubmissions).where(eq(candidateSubmissions.candidateId, found.candidate.id)).limit(1);
    if (to && sub) {
      const el = loc(found.owner.locale);
      const pd = profileDict(el);
      const vars = { name: found.candidate.fullName, role: found.job.title };
      await sendMail({
        to,
        subject: fill(pd.reqDoneMailSubject, vars),
        html: mailHtml(el, { lines: [fill(pd.reqDoneMailLine, vars)], button: { label: pd.reqOpenReport, href: `${appUrl()}/app/reports/${sub.id}` } }),
      });
    }
  }
  return { ok: true };
}

/** המעסיק מסמן שהמועמד התקבל (או מבטל). רק אז נפתחים פרטי הקמת העובד. */
export async function setHired(user: User, subId: string, hired: boolean): Promise<boolean> {
  const db = await getDb();
  const [row] = await db
    .select({ cid: candidates.id, owner: jobProfiles.userId, status: candidateSubmissions.status })
    .from(candidateSubmissions)
    .innerJoin(candidates, eq(candidates.id, candidateSubmissions.candidateId))
    .innerJoin(jobProfiles, eq(jobProfiles.id, candidateSubmissions.jobProfileId))
    .where(eq(candidateSubmissions.id, subId))
    .limit(1);
  if (!row || row.owner !== user.id || row.status !== "COMPLETED") return false;
  await db.update(candidates).set({ hiredAt: hired ? new Date() : null }).where(eq(candidates.id, row.cid));
  return true;
}
