"use client";
import { useState, useTransition } from "react";
import { Check, Loader2, ShieldAlert, UserRound } from "lucide-react";
import type { ProfileDict } from "@/i18n/profile";
import { REASON_MIN, type ProfileConfig, type Sensitive } from "@/lib/core/profile";
import { profileConfigAction } from "@/app/actions";

type V = Record<string, string>;
export type ProfileIssue = { field: Sensitive; explanation: string };
const KEY: Record<Sensitive, string> = { age: "sAge", marital: "sMarital", religion: "sReligion" };

/** Form values for an existing configuration */
export function configToValues(c: ProfileConfig): V {
  const v: V = { pLicense: c.license ? "1" : "", pAdult: c.adult ? "1" : "", pOnboarding: c.onboarding ? "1" : "" };
  for (const k of Object.keys(KEY) as Sensitive[]) if (c.sensitive?.[k]) { v[`${KEY[k]}On`] = "1"; v[KEY[k]] = c.sensitive[k]!; }
  return v;
}

/** The employer's choice of what candidates fill in before the test */
export function ProfileConfigFields({ pd, jurisdiction, v, set, issues }: { pd: ProfileDict; jurisdiction: string; v: V; set: (k: string, val: string) => void; issues: ProfileIssue[] }) {
  const toggle = (k: string, label: string) => (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-ink/10 bg-white p-3 text-sm">
      <input type="checkbox" className="mt-0.5 h-4 w-4 accent-brand" checked={v[k] === "1"} onChange={(e) => set(k, e.target.checked ? "1" : "")} />
      <span>{label}</span>
    </label>
  );
  const sens: [Sensitive, string][] = [["religion", pd.religion], ["age", pd.age], ["marital", pd.marital]];
  return (
    <div className="space-y-4">
      <div>
        <h3 className="flex items-center gap-2 font-bold"><UserRound className="h-5 w-5 text-brand" />{pd.cfgTitle}</h3>
        <p className="mt-1 text-sm leading-relaxed text-ink/65">{pd.cfgIntro}</p>
      </div>
      <div className="space-y-2">
        <span className="label">{pd.cfgExtra}</span>
        {toggle("pLicense", pd.cfgLicense)}
        {toggle("pAdult", pd.cfgAdult)}
        {jurisdiction === "IL" && toggle("pOnboarding", `🔒 ${pd.cfgOnboarding}`)}
      </div>
      <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/60 p-4">
        <h4 className="flex items-center gap-2 font-bold"><ShieldAlert className="h-4 w-4 text-amber-700" />{pd.cfgSensTitle}</h4>
        <p className="text-sm leading-relaxed text-ink/70">{pd.cfgSensIntro}</p>
        {jurisdiction !== "IL" ? (
          <p className="text-sm font-medium text-ink/55">{pd.cfgILOnly}</p>
        ) : (
          sens.map(([k, label]) => {
            const on = v[`${KEY[k]}On`] === "1";
            const issue = issues.find((i) => i.field === k);
            return (
              <div key={k} className="space-y-2">
                {toggle(`${KEY[k]}On`, label)}
                {on && (
                  <div className="ps-7">
                    <label className="label" htmlFor={KEY[k]}>{pd.cfgReason}</label>
                    <textarea id={KEY[k]} rows={2} className={`input ${issue ? "border-red-400" : ""}`} value={v[KEY[k]] || ""} onChange={(e) => set(KEY[k], e.target.value)} />
                    <p className="hint">{pd.cfgReasonHint}</p>
                    {issue && (
                      <div className="mt-2 rounded-lg border border-red-200 bg-red-50 p-2.5 text-sm text-red-800">
                        <b>{pd.cfgRejected}.</b> {issue.explanation || ((v[KEY[k]] || "").trim().length < REASON_MIN ? pd.cfgShort : "")}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

/** On the role page: edit and save */
export function ProfileConfigEditor({ pd, jobId, jurisdiction, initial, errText }: { pd: ProfileDict; jobId: string; jurisdiction: string; initial: ProfileConfig; errText: string }) {
  const [v, setV] = useState<V>(configToValues(initial));
  const [issues, setIssues] = useState<ProfileIssue[]>([]);
  const [msg, setMsg] = useState<"" | "saved" | "error">("");
  const [pending, start] = useTransition();
  return (
    <div className="card space-y-4">
      <ProfileConfigFields pd={pd} jurisdiction={jurisdiction} v={v} set={(k, val) => { setV((x) => ({ ...x, [k]: val })); setMsg(""); }} issues={issues} />
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="btn-primary"
          disabled={pending}
          onClick={() =>
            start(async () => {
              setIssues([]);
              const r = await profileConfigAction(jobId, v);
              if (r.ok) setMsg("saved");
              else if (r.code === "profile") setIssues(r.issues);
              else setMsg("error");
            })
          }
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}{pd.cfgSave}
        </button>
        {msg === "saved" && <span className="flex items-center gap-1 text-sm font-semibold text-mint"><Check className="h-4 w-4" />{pd.cfgSaved}</span>}
        {msg === "error" && <span className="err">{errText}</span>}
      </div>
    </div>
  );
}
