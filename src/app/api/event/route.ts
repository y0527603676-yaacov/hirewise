import { NextResponse } from "next/server";
import { cfEnv } from "@/lib/cf";

/**
 * מדידה: ספירת מבקרים ושלבים בדרך לתשלום.
 * נשמרים רק שם האירוע, מזהה דפדפן אקראי ותווית קצרה. בלי שם, מייל, כתובת רשת או סכומים.
 */
const NAMES = ["visit", "cta_click", "login_view", "sample_view", "wallet_view"];

export async function POST(req: Request) {
  try {
    const origin = req.headers.get("origin"), host = req.headers.get("host");
    if (origin && host && new URL(origin).host !== host) return NextResponse.json({ ok: false });
    const b = (await req.json()) as { name?: string; vid?: string; extra?: string };
    if (b.name && NAMES.includes(b.name)) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const DB = (await cfEnv()).DB as any;
      await DB.prepare("INSERT INTO events (name, vid, day, extra, ts) VALUES (?, ?, ?, ?, ?)")
        .bind(b.name, String(b.vid || "").slice(0, 40), new Date().toISOString().slice(0, 10), String(b.extra || "").slice(0, 60), Date.now())
        .run();
    }
  } catch {}
  return NextResponse.json({ ok: true });
}
