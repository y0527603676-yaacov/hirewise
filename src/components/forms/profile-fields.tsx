"use client";
import type { ProfileDict } from "@/i18n/profile";
import { AVAILABILITY, COMMUTE, LICENSE, MARITAL, RELIGION, SCOPE, type ProfileConfig } from "@/lib/core/profile";

type V = Record<string, string>;

/** The candidate's details step inside the briefing form */
export function ProfileFields({ pd, cfg, v, set, bad }: { pd: ProfileDict; cfg: ProfileConfig; v: V; set: (k: string, val: string) => void; bad: string[] }) {
  const L: Record<string, string> = { ...(pd as unknown as Record<string, string>), _yes: pd.yes, _no: pd.no };
  const isBad = (k: string) => bad.includes(`p.${k}`);
  const err = (k: string) => (isBad(k) ? <p className="err">{k === "link" ? pd.errLink : pd.errField}</p> : null);
  const chips = (k: string, opts: readonly string[], prefix: string, extra?: [string, string]) => (
    <div className={`flex flex-wrap gap-2 ${isBad(k) ? "rounded-xl ring-2 ring-red-300 p-1" : ""}`} role="radiogroup">
      {opts.filter((o) => o !== "na").map((o) => (
        <button type="button" key={o} role="radio" aria-checked={v[k] === o} onClick={() => set(k, o)} className={`chip ${v[k] === o ? "chip-on" : ""}`}>
          {L[`${prefix}_${o}`] ?? o}
        </button>
      ))}
      {extra && (
        <button type="button" role="radio" aria-checked={v[k] === extra[0]} onClick={() => set(k, extra[0])} className={`chip ${v[k] === extra[0] ? "chip-on" : ""}`}>{extra[1]}</button>
      )}
    </div>
  );
  const yn = (k: string) => chips(k, ["yes", "no"], "", undefined);
  const text = (k: string, opts: { hint?: string; multi?: boolean; ltr?: boolean } = {}) => (
    <div className={opts.multi ? "sm:col-span-2" : ""}>
      <label className="label" htmlFor={`p-${k}`}>{L[k]}</label>
      {opts.multi ? (
        <textarea id={`p-${k}`} rows={2} className={`input ${isBad(k) ? "border-red-400" : ""}`} value={v[k] || ""} onChange={(e) => set(k, e.target.value)} />
      ) : (
        <input id={`p-${k}`} dir={opts.ltr ? "ltr" : undefined} className={`input ${isBad(k) ? "border-red-400" : ""}`} value={v[k] || ""} onChange={(e) => set(k, e.target.value)} />
      )}
      {opts.hint && <p className="hint">{opts.hint}</p>}
      {err(k)}
    </div>
  );
  const sens = cfg.sensitive || {};

  return (
    <div className="space-y-4 rounded-2xl border border-ink/10 bg-white p-4">
      <div>
        <h3 className="font-bold">{pd.title}</h3>
        <p className="mt-0.5 text-sm text-ink/55">{pd.intro}</p>
      </div>
      <div><span className="label">{pd.availability} *</span>{chips("availability", AVAILABILITY, "av")}{err("availability")}</div>
      <div><span className="label">{pd.scope} *</span>{chips("scope", SCOPE, "sc")}{err("scope")}</div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="p-experience">{pd.experience} *</label>
          <input id="p-experience" inputMode="decimal" dir="ltr" className={`input max-w-[8rem] ${isBad("experience") ? "border-red-400" : ""}`} value={v.experience || ""} onChange={(e) => set("experience", e.target.value)} />
          <p className="hint">{pd.expHint}</p>
          {err("experience")}
        </div>
        <div><span className="label">{pd.commute} *</span>{chips("commute", COMMUTE, "cm")}{err("commute")}</div>
      </div>
      <div><span className="label">{pd.workAuth} *</span>{yn("workAuth")}{err("workAuth")}</div>
      {cfg.license && <div><span className="label">{pd.license} *</span>{chips("license", LICENSE, "li")}{err("license")}</div>}
      {cfg.adult && <div><span className="label">{pd.adult} *</span>{yn("adult")}{err("adult")}</div>}
      <div className="grid gap-4 sm:grid-cols-2">
        {text("lastRole", { hint: pd.lastRoleHint, multi: true })}
        {text("education")}
        {text("languages")}
        {text("salary")}
        {text("link", { ltr: true })}
        {text("notes", { hint: pd.notesHint, multi: true })}
      </div>

      {cfg.onboarding && (
        <div className="space-y-4 rounded-xl border border-brand/20 bg-brand/[0.04] p-4">
          <div>
            <h4 className="flex items-center gap-2 font-bold">🔒 {pd.obTitle}</h4>
            <p className="mt-0.5 text-sm leading-relaxed text-ink/60">{pd.obIntro}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="p-ob_birthDate">{pd.obBirthDate}</label>
              <input id="p-ob_birthDate" type="date" dir="ltr" className={`input ${isBad("ob_birthDate") ? "border-red-400" : ""}`} value={v.ob_birthDate || ""} onChange={(e) => set("ob_birthDate", e.target.value)} />
              {err("ob_birthDate")}
            </div>
            <div>
              <label className="label" htmlFor="p-ob_children">{pd.obChildren}</label>
              <input id="p-ob_children" inputMode="numeric" dir="ltr" className={`input max-w-[6rem] ${isBad("ob_children") ? "border-red-400" : ""}`} value={v.ob_children || ""} onChange={(e) => set("ob_children", e.target.value)} />
              {err("ob_children")}
            </div>
          </div>
          <div><span className="label">{pd.obMarital}</span>{chips("ob_marital", MARITAL, "ma")}</div>
          {v.ob_children && v.ob_children !== "0" && (
            <div>
              <label className="label" htmlFor="p-ob_childrenYears">{pd.obChildrenYears}</label>
              <input id="p-ob_childrenYears" dir="ltr" className={`input ${isBad("ob_childrenYears") ? "border-red-400" : ""}`} value={v.ob_childrenYears || ""} onChange={(e) => set("ob_childrenYears", e.target.value)} />
              <p className="hint">{pd.obChildrenYearsHint}</p>
              {err("ob_childrenYears")}
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="label" htmlFor="p-ob_street">{pd.obStreet}</label>
              <input id="p-ob_street" className="input" value={v.ob_street || ""} onChange={(e) => set("ob_street", e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="p-ob_city">{pd.obCity}</label>
              <input id="p-ob_city" className="input" value={v.ob_city || ""} onChange={(e) => set("ob_city", e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="p-ob_zip">{pd.obZip}</label>
              <input id="p-ob_zip" inputMode="numeric" dir="ltr" className={`input max-w-[9rem] ${isBad("ob_zip") ? "border-red-400" : ""}`} value={v.ob_zip || ""} onChange={(e) => set("ob_zip", e.target.value)} />
              {err("ob_zip")}
            </div>
          </div>
        </div>
      )}

      {(sens.age || sens.marital || sens.religion) && (
        <div className="space-y-4 rounded-xl border border-amber-200 bg-amber-50/60 p-4">
          <div>
            <h4 className="font-bold">{pd.sensTitle}</h4>
            <p className="mt-0.5 text-sm text-ink/60">{pd.sensOptional}</p>
          </div>
          {sens.age && (
            <div>
              <label className="label" htmlFor="p-age">{pd.age}</label>
              <p className="hint mb-1.5">{pd.sensReason.replace("{reason}", sens.age)}</p>
              <div className="flex flex-wrap items-center gap-2">
                <input id="p-age" inputMode="numeric" dir="ltr" className={`input max-w-[6rem] ${isBad("age") ? "border-red-400" : ""}`} value={v.age === "na" ? "" : v.age || ""} onChange={(e) => set("age", e.target.value)} />
                <button type="button" onClick={() => set("age", v.age === "na" ? "" : "na")} className={`chip ${v.age === "na" ? "chip-on" : ""}`}>{pd.preferNot}</button>
              </div>
              {err("age")}
            </div>
          )}
          {sens.marital && (
            <div>
              <span className="label">{pd.marital}</span>
              <p className="hint mb-1.5">{pd.sensReason.replace("{reason}", sens.marital)}</p>
              {chips("marital", MARITAL, "ma", ["na", pd.preferNot])}
            </div>
          )}
          {sens.religion && (
            <div>
              <span className="label">{pd.religion}</span>
              <p className="hint mb-1.5">{pd.sensReason.replace("{reason}", sens.religion)}</p>
              {chips("religion", RELIGION, "re", ["na", pd.preferNot])}
              {v.religion && v.religion !== "na" && (
                <input aria-label={pd.religionStyle} placeholder={`${pd.religionStyle} — ${pd.religionStyleHint}`} className="input mt-2" value={v.religionStyle || ""} onChange={(e) => set("religionStyle", e.target.value)} />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
