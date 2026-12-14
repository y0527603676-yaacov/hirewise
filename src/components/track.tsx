"use client";

/**
 * מדידה: ספירת מבקרים ושלבים בדרך לתשלום, בדפים הציבוריים בלבד.
 * נשלחים רק שם האירוע, מזהה דפדפן אקראי ותווית קצרה. אף פעם לא שם, מייל, סכומים או תשובות.
 */
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const PRIVATE = ["/app", "/a", "/d", "/admin", "/auth"];
const VIEWS: Record<string, string> = {"/login": "login_view", "/sample": "sample_view", "/app/wallet": "wallet_view"};
const CTA = 'a[href="/login"], a[href="/app/jobs/new"]';

function vid() {
  try {
    let v = localStorage.getItem("vid");
    if (!v) {
      v = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2)).replace(/-/g, "").slice(0, 20);
      localStorage.setItem("vid", v);
    }
    return v;
  } catch {
    return "";
  }
}

export function sendEvent(name: string, extra = "") {
  try {
    fetch("/api/event", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, vid: vid(), extra }), keepalive: true }).catch(() => {});
  } catch {}
}

/** שולח אירוע פעם אחת בכל ביקור */
export function sendEventOnce(name: string, extra = "") {
  try {
    if (sessionStorage.getItem("ev-" + name)) return;
    sessionStorage.setItem("ev-" + name, "1");
  } catch {}
  sendEvent(name, extra);
}

export function Track() {
  const path = usePathname() || "/";
  useEffect(() => {
    const view = VIEWS[path];
    if (view) sendEventOnce(view);
    if (PRIVATE.some((p) => path === p || path.startsWith(p + "/"))) return;
    sendEventOnce("visit", (document.referrer || "").replace(/^https?:\/\//, "").split("/")[0].slice(0, 40));
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.(CTA);
      if (a) sendEvent("cta_click", (a.textContent || "").trim().slice(0, 40));
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [path]);
  return null;
}
