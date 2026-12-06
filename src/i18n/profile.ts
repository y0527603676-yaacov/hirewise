import type { Locale } from "./index";
import type { CandidateProfile, ProfileConfig, Sensitive } from "@/lib/core/profile";

/** Texts for the candidate-details step, the employer's settings and the report box. */
const en = {
  // candidate
  title: "A few details about you",
  intro: "Short, job-related details the employer will see next to your results.",
  availability: "When could you start?", av_now: "Right away", av_2w: "Within two weeks", av_1m: "Within a month", av_later: "Later",
  scope: "Preferred scope", sc_full: "Full time", sc_part: "Part time", sc_shifts: "Shifts", sc_flex: "Flexible",
  experience: "Years of experience in this kind of role", expHint: "0 is fine. Half years are fine too (e.g. 1.5).",
  commute: "Getting to the workplace", cm_easy: "Easy for me", cm_ok: "Possible", cm_hard: "Hard for me",
  workAuth: "Are you authorised to work in the hiring country?", yes: "Yes", no: "No",
  lastRole: "Current or last role and workplace", lastRoleHint: "e.g. Sales rep, Home Center Haifa, 2022–2025",
  education: "Education, certificates and courses",
  languages: "Languages you work in",
  salary: "Salary expectations",
  link: "LinkedIn, portfolio or website",
  notes: "Anything else you want the employer to know?", notesHint: "Achievements, special skills, what you're looking for",
  license: "Driving licence", li_none: "None", li_car: "Private car", li_heavy: "Truck / heavy vehicle",
  adult: "Are you 18 or older?",
  sensTitle: "Details the employer asked for because of the role",
  sensReason: "The employer's reason: {reason}",
  sensOptional: "Optional. You may choose not to answer — it will not count against you, and it is not part of your score.",
  preferNot: "Prefer not to say",
  age: "Age",
  marital: "Family status", ma_single: "Single", ma_married: "Married", ma_divorced: "Divorced", ma_widowed: "Widowed",
  religion: "Religious lifestyle", re_secular: "Secular", re_traditional: "Traditional", re_religious: "Religious", re_haredi: "Ultra-Orthodox", re_other: "Other",
  religionStyle: "Community / style (optional)", religionStyleHint: "In your own words",
  errField: "Please fill this in",
  errLink: "This doesn't look like a web address",
  // employer
  cfgTitle: "What the candidate fills in before the test",
  cfgIntro: "Every candidate gives contact details and these job-related details: start date, scope, years of experience, commute, work authorisation, last role, education, languages, salary expectations, a link and a free note.",
  cfgExtra: "Add if relevant to the role",
  cfgLicense: "Driving licence",
  cfgAdult: "Minimum age 18 (only when the law requires it, e.g. night work, alcohol, driving)",
  cfgSensTitle: "Sensitive details — only when the role truly requires them",
  cfgSensIntro: "Age, family status and religion are protected. They may be asked only when the nature of the role requires it (for example a teacher in a religious institution). Write why, and the system checks the reason. Candidates see your reason, may skip the question, and the answer is never scored.",
  cfgILOnly: "Available only for roles hiring in Israel.",
  cfgReason: "Why does this role require it?",
  cfgReasonHint: "Explain the connection to the job itself (at least 15 characters).",
  cfgSave: "Save", cfgSaved: "Saved",
  cfgRejected: "Not approved",
  cfgShort: "Please explain the reason in a full sentence",
  // report
  repTitle: "Candidate details",
  repContact: "Contact",
  repEmail: "Email", repPhone: "Phone", repWhatsapp: "WhatsApp",
  repSens: "Details collected because of the role's requirements",
  repSensNote: "Not part of the score. Use them only to the extent the role's nature requires; any other use may be unlawful discrimination.",
  repNone: "Not provided",
  repYears: "{n} years",
};
export type ProfileDict = typeof en;

const he: ProfileDict = {
  title: "כמה פרטים עליך",
  intro: "פרטים קצרים שקשורים לעבודה. המעסיק יראה אותם ליד התוצאות שלך.",
  availability: "מתי אפשר להתחיל?", av_now: "מיד", av_2w: "תוך שבועיים", av_1m: "תוך חודש", av_later: "מאוחר יותר",
  scope: "היקף משרה מועדף", sc_full: "משרה מלאה", sc_part: "משרה חלקית", sc_shifts: "משמרות", sc_flex: "גמיש",
  experience: "שנות ניסיון בתפקיד מהסוג הזה", expHint: "גם 0 זה בסדר. אפשר חצאי שנים (למשל 1.5).",
  commute: "הגעה למקום העבודה", cm_easy: "נוחה לי", cm_ok: "אפשרית", cm_hard: "קשה לי",
  workAuth: "האם יש לך אישור לעבוד במדינה שבה המשרה?", yes: "כן", no: "לא",
  lastRole: "תפקיד ומקום עבודה נוכחי או אחרון", lastRoleHint: "למשל: נציג מכירות, הום סנטר חיפה, 2022–2025",
  education: "השכלה, תעודות וקורסים",
  languages: "שפות שבהן אפשר לעבוד",
  salary: "ציפיות שכר",
  link: "לינקדאין, תיק עבודות או אתר",
  notes: "משהו נוסף שחשוב לך שהמעסיק יידע?", notesHint: "הישגים, כישורים מיוחדים, מה חשוב לך בעבודה",
  license: "רישיון נהיגה", li_none: "אין", li_car: "רכב פרטי", li_heavy: "משאית / רכב כבד",
  adult: "האם מלאו לך 18?",
  sensTitle: "פרטים שהמעסיק ביקש בגלל אופי התפקיד",
  sensReason: "הסיבה שהמעסיק ציין: {reason}",
  sensOptional: "לא חובה. אפשר לבחור לא לענות. זה לא ייזקף לחובתך ולא נכלל בציון.",
  preferNot: "מעדיף/ה לא לציין",
  age: "גיל",
  marital: "מצב משפחתי", ma_single: "רווק/ה", ma_married: "נשוי/אה", ma_divorced: "גרוש/ה", ma_widowed: "אלמן/ה",
  religion: "אורח חיים דתי", re_secular: "חילוני/ת", re_traditional: "מסורתי/ת", re_religious: "דתי/ה", re_haredi: "חרדי/ת", re_other: "אחר",
  religionStyle: "קהילה / סגנון (לא חובה)", religionStyleHint: "במילים שלך",
  errField: "יש למלא שדה זה",
  errLink: "זו לא נראית כתובת אתר",
  cfgTitle: "מה המועמד ממלא לפני המבחן",
  cfgIntro: "כל מועמד ממלא פרטי קשר ואת הפרטים המקצועיים האלה: מועד תחילה, היקף משרה, שנות ניסיון, הגעה למקום העבודה, אישור עבודה, תפקיד אחרון, השכלה, שפות, ציפיות שכר, קישור והערה חופשית.",
  cfgExtra: "להוסיף אם רלוונטי לתפקיד",
  cfgLicense: "רישיון נהיגה",
  cfgAdult: "גיל 18 ומעלה (רק כשהחוק מחייב, למשל עבודת לילה, אלכוהול, נהיגה)",
  cfgSensTitle: "פרטים רגישים — רק כשהתפקיד באמת מחייב",
  cfgSensIntro: "גיל, מצב משפחתי ודת מוגנים בחוק שוויון ההזדמנויות בעבודה. מותר לשאול עליהם רק כשאופי התפקיד או מהותו מחייבים זאת (למשל מלמד במוסד דתי). כתוב למה, והמערכת בודקת את הנימוק. המועמד רואה את הנימוק שלך, רשאי לדלג, והתשובה לא נכנסת לציון.",
  cfgILOnly: "זמין רק למשרות בישראל.",
  cfgReason: "למה התפקיד מחייב את זה?",
  cfgReasonHint: "הסבר את הקשר לעבודה עצמה (לפחות 15 תווים).",
  cfgSave: "שמירה", cfgSaved: "נשמר",
  cfgRejected: "לא אושר",
  cfgShort: "יש להסביר את הסיבה במשפט מלא",
  repTitle: "פרטי המועמד",
  repContact: "פרטי קשר",
  repEmail: "אימייל", repPhone: "טלפון", repWhatsapp: "וואטסאפ",
  repSens: "פרטים שנאספו לפי דרישות התפקיד",
  repSensNote: "לא נכללו בציון. מותר להתחשב בהם רק במידה שאופי התפקיד מחייב. שימוש אחר עלול להיות אפליה אסורה.",
  repNone: "לא צוין",
  repYears: "{n} שנים",
};

const ar: Partial<ProfileDict> = {
  title: "بعض التفاصيل عنك", intro: "تفاصيل قصيرة متعلقة بالعمل سيراها صاحب العمل بجانب نتائجك.",
  availability: "متى يمكنك البدء؟", av_now: "فورًا", av_2w: "خلال أسبوعين", av_1m: "خلال شهر", av_later: "لاحقًا",
  scope: "نطاق الوظيفة المفضل", sc_full: "دوام كامل", sc_part: "دوام جزئي", sc_shifts: "ورديات", sc_flex: "مرن",
  experience: "سنوات الخبرة في هذا النوع من الوظائف", expHint: "0 مقبول. يمكن كتابة نصف سنة (مثلًا 1.5).",
  commute: "الوصول إلى مكان العمل", cm_easy: "سهل بالنسبة لي", cm_ok: "ممكن", cm_hard: "صعب بالنسبة لي",
  workAuth: "هل يحق لك العمل في بلد الوظيفة؟", yes: "نعم", no: "لا",
  lastRole: "الوظيفة ومكان العمل الحالي أو الأخير", lastRoleHint: "مثلًا: مندوب مبيعات، شركة ...، 2022–2025",
  education: "التعليم والشهادات والدورات", languages: "اللغات التي تعمل بها", salary: "توقعات الراتب",
  link: "لينكدإن أو ملف أعمال أو موقع", notes: "هل هناك شيء آخر تريد أن يعرفه صاحب العمل؟", notesHint: "إنجازات، مهارات خاصة، ما تبحث عنه",
  license: "رخصة القيادة", li_none: "لا يوجد", li_car: "سيارة خاصة", li_heavy: "شاحنة / مركبة ثقيلة", adult: "هل عمرك 18 عامًا أو أكثر؟",
  sensTitle: "تفاصيل طلبها صاحب العمل بسبب طبيعة الوظيفة", sensReason: "سبب صاحب العمل: {reason}",
  sensOptional: "اختياري. يمكنك عدم الإجابة، ولن يُحسب ذلك ضدك ولا يدخل في التقييم.", preferNot: "أفضل عدم الإجابة",
  age: "العمر", marital: "الحالة العائلية", ma_single: "أعزب/عزباء", ma_married: "متزوج/ة", ma_divorced: "مطلق/ة", ma_widowed: "أرمل/ة",
  religion: "نمط الحياة الديني", re_secular: "علماني/ة", re_traditional: "تقليدي/ة", re_religious: "متدين/ة", re_haredi: "متدين/ة جدًا", re_other: "آخر",
  religionStyle: "المجتمع / الأسلوب (اختياري)", religionStyleHint: "بكلماتك", errField: "يرجى تعبئة هذا الحقل", errLink: "لا يبدو هذا عنوان موقع",
};

const es: Partial<ProfileDict> = {
  title: "Algunos datos sobre ti", intro: "Datos breves relacionados con el trabajo que el empleador verá junto a tus resultados.",
  availability: "¿Cuándo podrías empezar?", av_now: "De inmediato", av_2w: "En dos semanas", av_1m: "En un mes", av_later: "Más adelante",
  scope: "Jornada preferida", sc_full: "Completa", sc_part: "Parcial", sc_shifts: "Turnos", sc_flex: "Flexible",
  experience: "Años de experiencia en este tipo de puesto", expHint: "0 está bien. También medios años (p. ej. 1,5).",
  commute: "Llegar al lugar de trabajo", cm_easy: "Me resulta fácil", cm_ok: "Posible", cm_hard: "Me resulta difícil",
  workAuth: "¿Tienes permiso para trabajar en el país del puesto?", yes: "Sí", no: "No",
  lastRole: "Puesto y empresa actual o último", lastRoleHint: "p. ej. Comercial, Empresa X, 2022–2025",
  education: "Estudios, certificados y cursos", languages: "Idiomas en los que trabajas", salary: "Expectativa salarial",
  link: "LinkedIn, portafolio o web", notes: "¿Algo más que quieras que sepa el empleador?", notesHint: "Logros, habilidades especiales, lo que buscas",
  license: "Permiso de conducir", li_none: "Ninguno", li_car: "Coche", li_heavy: "Camión / vehículo pesado", adult: "¿Tienes 18 años o más?",
  sensTitle: "Datos que el empleador pidió por la naturaleza del puesto", sensReason: "Motivo del empleador: {reason}",
  sensOptional: "Opcional. Puedes no responder; no contará en tu contra ni forma parte de tu puntuación.", preferNot: "Prefiero no decirlo",
  age: "Edad", marital: "Estado civil", ma_single: "Soltero/a", ma_married: "Casado/a", ma_divorced: "Divorciado/a", ma_widowed: "Viudo/a",
  religion: "Estilo de vida religioso", re_secular: "Laico/a", re_traditional: "Tradicional", re_religious: "Religioso/a", re_haredi: "Ultraortodoxo/a", re_other: "Otro",
  religionStyle: "Comunidad / estilo (opcional)", religionStyleHint: "Con tus palabras", errField: "Completa este campo", errLink: "No parece una dirección web",
};

const fr: Partial<ProfileDict> = {
  title: "Quelques informations sur vous", intro: "Des informations courtes liées au poste, que l'employeur verra à côté de vos résultats.",
  availability: "Quand pourriez-vous commencer ?", av_now: "Immédiatement", av_2w: "Sous deux semaines", av_1m: "Sous un mois", av_later: "Plus tard",
  scope: "Temps de travail souhaité", sc_full: "Temps plein", sc_part: "Temps partiel", sc_shifts: "Postes / équipes", sc_flex: "Flexible",
  experience: "Années d'expérience dans ce type de poste", expHint: "0 convient. Les demi-années aussi (ex. 1,5).",
  commute: "Se rendre sur le lieu de travail", cm_easy: "Facile pour moi", cm_ok: "Possible", cm_hard: "Difficile pour moi",
  workAuth: "Êtes-vous autorisé(e) à travailler dans le pays du poste ?", yes: "Oui", no: "Non",
  lastRole: "Poste et employeur actuel ou dernier", lastRoleHint: "ex. Commercial, Société X, 2022–2025",
  education: "Formation, diplômes et cours", languages: "Langues de travail", salary: "Prétentions salariales",
  link: "LinkedIn, portfolio ou site", notes: "Autre chose que l'employeur devrait savoir ?", notesHint: "Réalisations, compétences particulières, ce que vous recherchez",
  license: "Permis de conduire", li_none: "Aucun", li_car: "Voiture", li_heavy: "Poids lourd", adult: "Avez-vous 18 ans ou plus ?",
  sensTitle: "Informations demandées en raison de la nature du poste", sensReason: "Raison indiquée par l'employeur : {reason}",
  sensOptional: "Facultatif. Vous pouvez ne pas répondre ; cela ne vous sera pas reproché et n'entre pas dans votre score.", preferNot: "Je préfère ne pas répondre",
  age: "Âge", marital: "Situation familiale", ma_single: "Célibataire", ma_married: "Marié(e)", ma_divorced: "Divorcé(e)", ma_widowed: "Veuf / veuve",
  religion: "Mode de vie religieux", re_secular: "Laïque", re_traditional: "Traditionaliste", re_religious: "Religieux/se", re_haredi: "Ultra-orthodoxe", re_other: "Autre",
  religionStyle: "Communauté / courant (facultatif)", religionStyleHint: "Avec vos mots", errField: "Veuillez remplir ce champ", errLink: "Cela ne ressemble pas à une adresse web",
};

const de: Partial<ProfileDict> = {
  title: "Ein paar Angaben zu Ihnen", intro: "Kurze, berufsbezogene Angaben, die der Arbeitgeber neben Ihren Ergebnissen sieht.",
  availability: "Ab wann könnten Sie anfangen?", av_now: "Sofort", av_2w: "Innerhalb von zwei Wochen", av_1m: "Innerhalb eines Monats", av_later: "Später",
  scope: "Gewünschter Umfang", sc_full: "Vollzeit", sc_part: "Teilzeit", sc_shifts: "Schichten", sc_flex: "Flexibel",
  experience: "Jahre Erfahrung in dieser Art von Tätigkeit", expHint: "0 ist in Ordnung. Halbe Jahre auch (z. B. 1,5).",
  commute: "Weg zum Arbeitsplatz", cm_easy: "Für mich einfach", cm_ok: "Machbar", cm_hard: "Für mich schwierig",
  workAuth: "Dürfen Sie im Land der Stelle arbeiten?", yes: "Ja", no: "Nein",
  lastRole: "Aktuelle oder letzte Position und Arbeitgeber", lastRoleHint: "z. B. Verkäufer, Firma X, 2022–2025",
  education: "Ausbildung, Zertifikate und Kurse", languages: "Arbeitssprachen", salary: "Gehaltsvorstellung",
  link: "LinkedIn, Portfolio oder Website", notes: "Möchten Sie dem Arbeitgeber noch etwas mitteilen?", notesHint: "Erfolge, besondere Fähigkeiten, was Sie suchen",
  license: "Führerschein", li_none: "Keiner", li_car: "Pkw", li_heavy: "Lkw / schweres Fahrzeug", adult: "Sind Sie mindestens 18 Jahre alt?",
  sensTitle: "Angaben, die der Arbeitgeber wegen der Art der Stelle erbittet", sensReason: "Begründung des Arbeitgebers: {reason}",
  sensOptional: "Freiwillig. Sie können die Antwort auslassen; das wird Ihnen nicht angelastet und fließt nicht in die Bewertung ein.", preferNot: "Keine Angabe",
  age: "Alter", marital: "Familienstand", ma_single: "Ledig", ma_married: "Verheiratet", ma_divorced: "Geschieden", ma_widowed: "Verwitwet",
  religion: "Religiöse Lebensweise", re_secular: "Säkular", re_traditional: "Traditionell", re_religious: "Religiös", re_haredi: "Ultraorthodox", re_other: "Andere",
  religionStyle: "Gemeinde / Richtung (freiwillig)", religionStyleHint: "In Ihren Worten", errField: "Bitte ausfüllen", errLink: "Das sieht nicht nach einer Webadresse aus",
};

const DICTS: Record<Locale, Partial<ProfileDict>> = { en, he, ar, es, fr, de };

export function profileDict(locale: Locale): ProfileDict {
  return { ...en, ...(DICTS[locale] || {}) };
}

export type ProfileRow = { key: string; label: string; value: string; href?: string };

/** The report rows in the employer's language. Sensitive rows are returned separately. */
export function profileRows(p: CandidateProfile, cfg: ProfileConfig, locale: Locale): { rows: ProfileRow[]; sensitive: ProfileRow[] } {
  const d = profileDict(locale);
  const pick = (prefix: string, v?: string) => (v ? ((d as Record<string, string>)[`${prefix}_${v}`] ?? v) : d.repNone);
  const yn = (v?: string) => (v === "yes" ? d.yes : v === "no" ? d.no : d.repNone);
  const rows: ProfileRow[] = [
    { key: "availability", label: d.availability, value: pick("av", p.availability) },
    { key: "scope", label: d.scope, value: pick("sc", p.scope) },
    { key: "experience", label: d.experience, value: p.experience === undefined ? d.repNone : d.repYears.replace("{n}", String(p.experience)) },
    { key: "commute", label: d.commute, value: pick("cm", p.commute) },
    { key: "workAuth", label: d.workAuth, value: yn(p.workAuth) },
  ];
  if (cfg.license || p.license) rows.push({ key: "license", label: d.license, value: pick("li", p.license) });
  if (cfg.adult || p.adult) rows.push({ key: "adult", label: d.adult, value: yn(p.adult) });
  const texts: [keyof CandidateProfile, string][] = [["lastRole", d.lastRole], ["education", d.education], ["languages", d.languages], ["salary", d.salary]];
  for (const [k, label] of texts) if (p[k]) rows.push({ key: k, label, value: String(p[k]) });
  if (p.link) rows.push({ key: "link", label: d.link, value: p.link, href: p.link });
  if (p.notes) rows.push({ key: "notes", label: d.notes, value: p.notes });

  const sensitive: ProfileRow[] = [];
  const asked = cfg.sensitive || {};
  const has = (k: Sensitive) => Boolean(asked[k]) || p[k] !== undefined;
  if (has("age")) sensitive.push({ key: "age", label: d.age, value: p.age === "na" ? d.preferNot : p.age === undefined ? d.repNone : String(p.age) });
  if (has("marital")) sensitive.push({ key: "marital", label: d.marital, value: p.marital === "na" ? d.preferNot : pick("ma", p.marital) });
  if (has("religion")) {
    const base = p.religion === "na" ? d.preferNot : pick("re", p.religion);
    sensitive.push({ key: "religion", label: d.religion, value: p.religionStyle ? `${base} · ${p.religionStyle}` : base });
  }
  return { rows, sensitive };
}
