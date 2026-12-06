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
