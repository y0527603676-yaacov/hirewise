"use client";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Copy, Loader2, Lock, MessageCircle, Printer, RefreshCw, Send } from "lucide-react";
import { requestDetailsAction, retryAction, setHiredAction, unlockAction } from "@/app/actions";

export function UnlockButton({ subId, label, noCredits }: { subId: string; label: string; noCredits: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [err, setErr] = useState("");
  return (
    <div>
      <button
        type="button"
        className="btn-primary px-6 py-3"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const r = await unlockAction(subId);
            if (r === "no_credits") setErr(noCredits);
            else router.refresh();
          })
        }
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
        {label}
      </button>
      {err && <p className="err">{err}</p>}
    </div>
  );
}

/** While a report is being prepared: asks the server to run it now, then refreshes until it is ready */
export function PendingWatcher({ subId }: { subId: string }) {
  const router = useRouter();
  useEffect(() => {
    let stop = false;
    fetch(`/api/eval/${subId}`, { method: "POST" })
      .catch(() => {})
      .finally(() => !stop && router.refresh());
    const iv = setInterval(() => !stop && router.refresh(), 8000);
    return () => {
      stop = true;
      clearInterval(iv);
    };
  }, [subId, router]);
  return <Loader2 className="h-6 w-6 animate-spin text-brand" />;
}

export function RetryButton({ subId, label }: { subId: string; label: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button type="button" className="btn-outline" disabled={pending} onClick={() => start(async () => { await retryAction(subId); router.refresh(); })}>
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
      {label}
    </button>
  );
}

export function PrintButton({ label }: { label: string }) {
  return (
    <button type="button" className="btn-outline no-print" onClick={() => window.print()}>
      <Printer className="h-4 w-4" />{label}
    </button>
  );
}

type ReqLabels = { btn: string; again: string; explain: string; sent: string; noMail: string; copy: string; copied: string; wa: string; status: string };

/** Employer: ask a candidate who already took the test to complete their details (separate link, no retake) */
export function DetailsRequest({ subId, L, showPhone }: { subId: string; L: ReqLabels; showPhone: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [res, setRes] = useState<{ link: string; emailed: boolean; waText: string; phone: string | null } | null>(null);
  const [copied, setCopied] = useState(false);
  const wa = (r: NonNullable<typeof res>) => {
    const d = (r.phone || "").replace(/\D/g, "");
    const num = showPhone && d ? (d.startsWith("0") ? `972${d.slice(1)}` : d) : "";
    return `https://wa.me/${num}?text=${encodeURIComponent(r.waText)}`;
  };
  return (
    <div className="no-print card space-y-3">
      <p className="text-sm text-ink/65">{L.explain}</p>
      {L.status && <p className="text-sm font-semibold text-ink/70">{L.status}</p>}
      <button
        type="button"
        className="btn-outline"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const r = await requestDetailsAction(subId);
            if (r.ok) setRes(r);
            router.refresh();
          })
        }
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {L.status ? L.again : L.btn}
      </button>
      {res && (
        <div className="space-y-2 rounded-xl bg-brand/[0.05] p-3 text-sm">
          <p className="font-semibold">{res.emailed ? `✓ ${L.sent}` : L.noMail}</p>
          <p dir="ltr" className="break-all rounded-lg bg-white px-2 py-1.5 text-xs">{res.link}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-outline text-sm" onClick={() => { navigator.clipboard?.writeText(res.link); setCopied(true); }}>
              <Copy className="h-4 w-4" />{copied ? L.copied : L.copy}
            </button>
            <a className="btn-outline text-sm" href={wa(res)} target="_blank" rel="noopener noreferrer"><MessageCircle className="h-4 w-4" />{L.wa}</a>
          </div>
        </div>
      )}
    </div>
  );
}

type ObLabels = { title: string; locked: string; filled: string; notFilled: string; hire: string; confirm: string; undo: string; hiredOn: string; copy: string; copied: string; missing: string };

/** פרטים להקמת עובד: נעולים עד שהמעסיק מסמן "התקבל". השורות מגיעות מהשרת רק אחרי הסימון. */
export function OnboardingBox({ subId, L, hired, filled, rows, copyText }: { subId: string; L: ObLabels; hired: boolean; filled: boolean; rows: { label: string; value: string }[]; copyText: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [copied, setCopied] = useState(false);
  const act = (h: boolean) => start(async () => { await setHiredAction(subId, h); router.refresh(); });
  return (
    <div className="no-print card space-y-3">
      <h3 className="font-bold">🔒 {L.title}</h3>
      {!hired ? (
        <>
          <p className="text-sm text-ink/65">{L.locked}</p>
          <p className="text-sm font-semibold text-ink/70">{filled ? L.filled : L.notFilled}</p>
          <button type="button" className="btn-primary" disabled={pending} onClick={() => { if (window.confirm(L.confirm)) act(true); }}>
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}{L.hire}
          </button>
        </>
      ) : (
        <>
          <p className="text-sm font-semibold text-mint">✓ {L.hiredOn}</p>
          <dl className="grid gap-x-4 gap-y-1.5 text-sm sm:grid-cols-[auto_1fr]">
            {rows.map((r) => (
              <div key={r.label} className="contents"><dt className="text-ink/55">{r.label}</dt><dd className="font-medium">{r.value}</dd></div>
            ))}
          </dl>
          {!filled && <p className="text-sm text-ink/60">{L.missing}</p>}
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-outline text-sm" onClick={() => { navigator.clipboard?.writeText(copyText); setCopied(true); }}>
              <Copy className="h-4 w-4" />{copied ? L.copied : L.copy}
            </button>
            <button type="button" className="btn-ghost text-sm text-ink/50" disabled={pending} onClick={() => act(false)}>{L.undo}</button>
          </div>
        </>
      )}
    </div>
  );
}
