"use client";
import { useState, useTransition } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import type { ProfileDict } from "@/i18n/profile";
import type { ProfileConfig } from "@/lib/core/profile";
import { saveDetailsAction } from "@/app/actions";
import { ProfileFields } from "./profile-fields";

export function DetailsForm({ token, pd, cfg, name, phone: phone0, initial }: { token: string; pd: ProfileDict; cfg: ProfileConfig; name: string; phone: string; initial: Record<string, string> }) {
  const [p, setP] = useState<Record<string, string>>(initial);
  const [phone, setPhone] = useState(phone0);
  const [consent, setConsent] = useState(false);
  const [bad, setBad] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  if (done)
    return (
      <div className="flex items-start gap-3 rounded-xl bg-mint/10 p-4">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-mint" />
        <div><p className="font-bold">{pd.reqThanks}</p><p className="text-sm text-ink/60">{pd.reqThanksEdit}</p></div>
      </div>
    );
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          setErr("");
          const r = await saveDetailsAction(token, { phone, consent, profile: p });
          if (r.ok) setDone(true);
          else if (r.code === "invalid") { setBad(r.fields); setErr(pd.errField); }
          else setErr(pd.reqInvalid);
        });
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div><span className="label">{name}</span></div>
        <div>
          <label className="label" htmlFor="ph">{pd.reqPhone} *</label>
          <input id="ph" type="tel" dir="ltr" className={`input ${bad.includes("phone") ? "border-red-400" : ""}`} value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
          {bad.includes("phone") && <p className="err">{pd.errField}</p>}
        </div>
      </div>
      <ProfileFields pd={pd} cfg={cfg} v={p} set={(k, val) => setP((x) => ({ ...x, [k]: val }))} bad={bad} />
      <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm ${bad.includes("consent") ? "border-red-300 bg-red-50" : "border-ink/10 bg-white"}`}>
        <input type="checkbox" className="mt-0.5 h-4 w-4 accent-brand" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>{pd.reqConsent}</span>
      </label>
      {err && <p className="err">{err}</p>}
      <button className="btn-primary w-full py-3" disabled={pending}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}{pd.reqSend}
      </button>
    </form>
  );
}
