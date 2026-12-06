import { DetailsForm } from "@/components/forms/details-form";
import { LangLinks, Logo } from "@/components/ui";
import { detailsByToken } from "@/lib/details";
import { visitorLocale } from "@/lib/locale";
import { profileDict } from "@/i18n/profile";
import { dirOf, isLocale, type Locale } from "@/i18n";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

/** Follow-up: a candidate who already took the test adds their details */
export default async function DetailsPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ lang?: string }> }) {
  const { token } = await params;
  const { lang } = await searchParams;
  const found = await detailsByToken(token);
  const locale = (isLocale(lang) ? lang : found && isLocale(found.candidate.locale) ? found.candidate.locale : await visitorLocale()) as Locale;
  const pd = profileDict(locale);
  const fill = (s: string) => s.replace("{company}", found?.owner.company || "").replace("{role}", found?.job.title || "");
  const initial: Record<string, string> = {};
  if (found) for (const [k, v] of Object.entries(found.profile)) if (v !== undefined && v !== null) initial[k] = String(v);
  return (
    <div dir={dirOf(locale)} lang={locale} className="mx-auto min-h-screen max-w-2xl px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Logo href={`/d/${token}?lang=${locale}`} />
        <LangLinks current={locale} next={`/d/${token}`} param />
      </div>
      <div className="card mt-6 space-y-5 p-6">
        {!found ? (
          <p className="text-ink/70">{pd.reqInvalid}</p>
        ) : (
          <>
            <div>
              <p className="text-sm font-semibold text-brand">{found.owner.company}</p>
              <h1 className="mt-1 text-xl font-extrabold leading-snug">{fill(pd.reqHead)}</h1>
              <p className="mt-1 text-sm text-ink/60">{pd.reqIntro}</p>
            </div>
            <DetailsForm token={token} pd={pd} cfg={found.config} name={found.candidate.fullName} phone={found.candidate.phone || ""} initial={initial} />
          </>
        )}
      </div>
    </div>
  );
}
