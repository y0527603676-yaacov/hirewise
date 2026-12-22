import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanProfile, configFromForm, parseConfig } from "../src/lib/core/profile";
import { profileRows } from "../src/i18n/profile";

const base = { availability: "now", scope: "full", experience: "2.5", commute: "easy", workAuth: "yes" };

test("standard details: required fields and clean values", () => {
  const empty = cleanProfile({}, {});
  assert.deepEqual(empty.bad.sort(), ["availability", "commute", "experience", "scope", "workAuth"]);
  const ok = cleanProfile({ ...base, link: "linkedin.com/in/x", notes: "  hello   there ", age: "33", religion: "haredi" }, {});
  assert.deepEqual(ok.bad, []);
  assert.equal(ok.profile.experience, 2.5);
  assert.equal(ok.profile.link, "https://linkedin.com/in/x");
  assert.equal(ok.profile.notes, "hello there");
  // sensitive fields are dropped when the role did not get them approved
  assert.equal(ok.profile.age, undefined);
  assert.equal(ok.profile.religion, undefined);
});

test("optional extras become required when switched on", () => {
  const r = cleanProfile(base, { license: true, adult: true });
  assert.deepEqual(r.bad.sort(), ["adult", "license"]);
});

test("sensitive details: only in Israel, only with a reason, always optional", () => {
  const abroad = configFromForm({ sReligionOn: "1", sReligion: "Teacher in a religious school, part of the role" }, "US");
  assert.deepEqual(abroad.requested, {});
  const short = configFromForm({ sAgeOn: "1", sAge: "because" }, "IL");
  assert.deepEqual(short.short, ["age"]);
  const il = configFromForm({ sReligionOn: "1", sReligion: "מלמד בתלמוד תורה, חלק מהותי מהתפקיד", pLicense: "1" }, "IL");
  assert.ok(il.requested.religion);
  assert.equal(il.config.license, true);
  const cfg = parseConfig(JSON.stringify({ sensitive: { religion: il.requested.religion } }));
  const skipped = cleanProfile(base, cfg);
  assert.deepEqual(skipped.bad, []);
  const answered = cleanProfile({ ...base, religion: "religious", religionStyle: "חסידי" }, cfg);
  assert.equal(answered.profile.religionStyle, "חסידי");
  const declined = cleanProfile({ ...base, religion: "na", religionStyle: "x" }, cfg);
  assert.equal(declined.profile.religion, "na");
  assert.equal(declined.profile.religionStyle, undefined);
});

test("report rows keep sensitive details apart", () => {
  const cfg = parseConfig(JSON.stringify({ license: true, sensitive: { religion: "מלמד בתלמוד תורה, חלק מהותי מהתפקיד" } }));
  const p = cleanProfile({ ...base, license: "car", religion: "na" }, cfg).profile;
  const { rows, sensitive } = profileRows(p, cfg, "he");
  assert.ok(rows.some((r) => r.key === "license" && r.value === "רכב פרטי"));
  assert.ok(!rows.some((r) => r.key === "religion"));
  assert.deepEqual(sensitive.map((r) => [r.key, r.value]), [["religion", "מעדיף/ה לא לציין"]]);
});

import { cleanOnboarding, ageOn } from "../src/lib/core/profile";
import { onboardingRows } from "../src/i18n/profile";

test("פרטי טופס 101: רק בישראל, לא חובה, נפרדים מפרטי ההתאמה", () => {
  assert.equal(configFromForm({ pOnboarding: "1" }, "US").config.onboarding, undefined);
  const cfg = parseConfig(JSON.stringify(configFromForm({ pOnboarding: "1" }, "IL").config));
  assert.equal(cfg.onboarding, true);
  const now = new Date("2026-12-22T12:00:00Z");
  assert.deepEqual(cleanOnboarding({}, cfg, now), { data: null, bad: [] });
  const ok = cleanOnboarding({ ob_birthDate: "1990-05-03", ob_marital: "married", ob_children: "2", ob_childrenYears: "2015, 2018", ob_street: "הרצל 5", ob_city: "צפת", ob_zip: "1311001" }, cfg, now);
  assert.deepEqual(ok.bad, []);
  assert.deepEqual(ok.data, { birthDate: "1990-05-03", marital: "married", children: 2, childrenYears: [2015, 2018], street: "הרצל 5", city: "צפת", zip: "1311001" });
  const bad = cleanOnboarding({ ob_birthDate: "2020-02-30", ob_children: "x", ob_zip: "123" }, cfg, now);
  assert.deepEqual(bad.bad.sort(), ["ob_birthDate", "ob_children", "ob_zip"]);
  // לא נכנסים לפרופיל שמוצג בדוח
  const p = cleanProfile({ ...base, ob_birthDate: "1990-05-03", ob_marital: "married" }, cfg);
  assert.equal(JSON.stringify(p.profile).includes("1990"), false);
  // תפקיד בלי האפשרות: לא נשמר כלום
  assert.equal(cleanOnboarding({ ob_city: "צפת" }, {}, now).data, null);
  assert.equal(ageOn("1990-12-23", now), 35);
  const rows = onboardingRows(ok.data, "he", now);
  assert.equal(rows[0].value, "03/05/1990 (בן/בת 36)");
  assert.equal(rows[4].value, "הרצל 5, צפת, 1311001");
});
