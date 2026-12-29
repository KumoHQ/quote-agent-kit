// Checks in plain code on what the model produced: its reading of the email, and its drafted reply.
// Each check is { label, ok: true | false | "warn", detail }.
import { MISSING } from "./rules.mjs";

// ---------- Numbers ----------
// Reads "1,850", "1 939,88", "2,345.60", "1.80" or "704" as a number.
export function parseNumber(token) {
  let t = String(token).replace(/[\s  ]/g, "");
  const lastComma = t.lastIndexOf(",");
  const lastDot = t.lastIndexOf(".");
  if (lastComma >= 0 && lastDot >= 0) {
    const at = Math.max(lastComma, lastDot);
    t = t.slice(0, at).replace(/[.,]/g, "") + "." + t.slice(at + 1);
  } else if (lastComma >= 0 || lastDot >= 0) {
    const parts = t.split(lastComma >= 0 ? "," : ".");
    // One separator followed by 1, 2 or 4+ digits is a decimal point; groups of 3 are thousands.
    t = parts.length === 2 && parts[1].length !== 3 ? parts.join(".") : parts.join("");
  }
  return Number(t);
}

const NUM = String.raw`\d{1,3}(?:[,.   ]\d{3})+(?:[.,]\d{1,2})?|\d+(?:[.,]\d{1,3})?`;
const NUMBER_RE = new RegExp(NUM, "g");
const MONEY_RE = new RegExp(String.raw`(?:USD|US\$|\$)[ \t]?(${NUM})|(${NUM})[ \t]?(?:USD|US\$|\$)`, "gi");

export const numbersIn = (text) => (String(text).match(NUMBER_RE) || []).map(parseNumber).filter(Number.isFinite);
export function moneyIn(text) {
  const out = [];
  for (const m of String(text).matchAll(MONEY_RE)) out.push({ text: m[0].trim(), value: parseNumber(m[1] || m[2]) });
  return out;
}
const same = (a, b, tol = 0.005) => Math.abs(a - b) <= tol;
export const fmtMoney = (n) => Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// ---------- Dates ----------
const LOCALES = ["en-GB", "en-US", "fr-FR", "de-DE", "es-ES", "it-IT", "pt-PT", "nl-NL", "tr-TR", "zh-CN"];
export function dateVariants(iso) {
  const d = new Date(iso + "T00:00:00Z");
  const set = new Set([iso]);
  for (const loc of LOCALES) {
    for (const opts of [{ day: "numeric", month: "long" }, { day: "numeric", month: "short" }, { day: "numeric", month: "numeric", year: "numeric" }]) {
      set.add(d.toLocaleDateString(loc, { ...opts, timeZone: "UTC" }).toLowerCase().replace(/\.$/, ""));
    }
  }
  const [y, m, day] = iso.split("-");
  set.add(`${day}/${m}/${y}`);
  set.add(`${day}.${m}.${y}`);
  return [...set];
}
export const longDate = (iso, weekday = false) =>
  new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { ...(weekday ? { weekday: "long" } : {}), day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

// ---------- Reading checks ----------
const norm = (s) => String(s ?? "").toLowerCase().replace(/[\s ]+/g, " ").trim();
const DG_WORDS = /\bUN\s?\d{4}\b|dangerous goods|\bDG\b|\bclass [1-9]\b|lithium|hazardous|flammable|marchandises dangereuses/i;
const IMPERIAL = /\b(inch|inches|lb|lbs|pound|pounds)\b/i;

export function readingChecks(email, x) {
  const checks = [];
  const text = norm(email);

  // 1. Every quote the model gave is really in the email.
  const ev = x.evidence || [];
  const notFound = ev.filter((e) => !text.includes(norm(e.quote)));
  checks.push({
    label: "Every quote the AI gave is word for word in the email",
    ok: ev.length === 0 ? "warn" : notFound.length === 0,
    detail: ev.length === 0 ? "No quotes were given" : notFound.length ? `Not found: "${notFound.map((e) => e.quote).join('", "')}"` : `${ev.length} quotes found`,
  });

  // 2. Every number the model read appears in the email, or in a conversion it recorded.
  const pool = [...numbersIn(email), ...numbersIn((x.conversions || []).join(" "))];
  // "4.224" can be 4,224 or 4.224. When the email allows both, accept either.
  for (const t of `${email} ${(x.conversions || []).join(" ")}`.match(NUMBER_RE) || []) {
    if (/^\d{1,3}[.,]\d{3}$/.test(t)) pool.push(Number(t.replace(",", ".")));
  }
  const read = [];
  for (const p of x.pieces || []) {
    for (const [k, v] of Object.entries(p)) if (typeof v === "number" && k !== "quantity") read.push({ what: k.replace(/_/g, " "), v });
    if (p.quantity > 1 || (x.pieces || []).length > 1) read.push({ what: "pieces", v: p.quantity });
  }
  if (x.total_weight_kg) read.push({ what: "total weight", v: x.total_weight_kg });
  if (x.total_volume_m3) read.push({ what: "total volume", v: x.total_volume_m3 });
  const unsupported = read.filter((r) => !pool.some((n) => same(n, r.v, 0.051)));
  checks.push({
    label: "Every number the AI read is in the email or a recorded conversion",
    ok: unsupported.length === 0,
    detail: unsupported.length ? `Not found: ${unsupported.map((r) => `${r.what} ${r.v}`).join(", ")}` : `${read.length} numbers matched`,
  });

  // 3. Imperial units were converted, and the conversions are shown.
  const imperial = email.match(IMPERIAL);
  checks.push({
    label: "Imperial units converted to cm and kg",
    ok: !imperial || (x.conversions || []).length > 0,
    detail: imperial ? ((x.conversions || []).length ? x.conversions.join("; ") : `The email says "${imperial[0]}" but no conversion was recorded`) : "None in the email",
  });

  // 4. Dangerous goods words in the email must show up in the reading.
  const dgWord = email.match(DG_WORDS);
  const dgRead = (x.special_handling || []).includes("DG") || (x.special_handling || []).includes("LITHIUM_STANDALONE");
  checks.push({
    label: "Dangerous goods in the email are flagged in the reading",
    ok: dgWord ? dgRead : dgRead ? "warn" : true,
    detail: dgWord ? (dgRead ? `The email says "${dgWord[0]}" and the reading flags it` : `The email says "${dgWord[0]}" but the reading doesn't flag dangerous goods`) : dgRead ? "Flagged, but no dangerous goods words in the email" : "None in the email",
  });
  return checks;
}

// The model writes its doubts in "unclear". If one of them is about batteries or dangerous goods and the
// quote was about to go out, ask the customer instead of sending a price.
const DG_NOTE = /batter|lithium|dangerous goods|\bDG\b|\bUN ?(number|\d{4})/i;
export function askAboutNotes(quote, reading) {
  const doubts = (reading.unclear || []).filter((note) => DG_NOTE.test(note));
  const flagged = (reading.special_handling || []).some((code) => code === "DG" || code === "LITHIUM_STANDALONE");
  if (quote.status !== "ready" || flagged || !doubts.length) return quote;
  return {
    ...quote,
    status: "needs_info",
    doubts,
    missing: [...quote.missing, MISSING.batteries.label],
    missingKeys: [...quote.missingKeys, "batteries"],
    handling: quote.handling.map((h) => (h.label === "General cargo" ? { ...h, ok: "warn", detail: "The model noted possible batteries or dangerous goods. The customer has to say." } : h)),
    pricing: quote.pricing && { ...quote.pricing, indicative: true },
  };
}

// ---------- Reply checks ----------
// Every amount the quote allows the reply to state.
function allowedAmounts(q) {
  const out = [];
  if (!q.pricing) return out;
  for (const l of q.pricing.lines) out.push(Math.abs(l.amount), ...numbersIn(l.basis));
  out.push(q.pricing.total, q.pricing.allInPerKg);
  for (const o of q.rateBreaks?.options || []) out.push(o.ratePerKg, ...(o.freight ? [o.freight] : []));
  if (q.rateBreaks?.minimumCharge) out.push(q.rateBreaks.minimumCharge);
  return out;
}

const compact = (s) => String(s).toUpperCase().replace(/\s+/g, "");
const flightParts = (prefix) => String(prefix || "").split("/").map(compact).filter(Boolean);

export function replyChecks(draft, q) {
  const text = `${draft.subject}\n${draft.body}`;
  const lower = text.toLowerCase();
  const flat = compact(text);
  const amounts = moneyIn(text);
  const checks = [];
  const p = q.pricing;
  const offersLaneFlight = q.lane ? flightParts(q.lane.flightPrefix).some((f) => flat.includes(f)) : false;

  if (q.status === "ready" && p) {
    const hit = amounts.find((a) => same(a.value, p.total));
    checks.push({ label: "Quoted total matches the computed total exactly", ok: Boolean(hit), detail: hit ? `States ${hit.text}` : `Doesn't state ${p.currency} ${fmtMoney(p.total)}` });
  }
  if (q.status !== "exception" && amounts.length) {
    const allowed = allowedAmounts(q);
    const stray = amounts.filter((a) => !allowed.some((v) => same(v, a.value)));
    checks.push({ label: "Every amount in the reply comes from the computed quote", ok: stray.length === 0, detail: stray.length ? `Not in the quote: ${stray.map((a) => a.text).join(", ")}` : `${amounts.length} amounts checked` });
  }
  if (q.status === "ready" && p) {
    const hit = dateVariants(p.validUntil).find((v) => lower.includes(v));
    checks.push({ label: "Validity date is stated", ok: Boolean(hit), detail: hit ? `Valid until ${longDate(p.validUntil)}` : `Doesn't give the validity date, ${longDate(p.validUntil)}` });
    const kg = numbersIn(text).some((n) => same(n, q.shipment.chargeableKg, 0.051));
    checks.push({ label: "Chargeable weight is stated", ok: kg, detail: kg ? `${q.shipment.chargeableKg} kg` : `Doesn't give ${q.shipment.chargeableKg} kg` });
  }
  if (q.status === "ready" && q.recommended) {
    const r = q.recommended;
    const flight = flightParts(r.flight).every((f) => flat.includes(f));
    const date = dateVariants(r.date).some((v) => lower.includes(v));
    checks.push({ label: "Offers the flight the space check found", ok: flight && date, detail: `${r.flight} on ${longDate(r.date)}${flight && date ? "" : flight ? ": the date is missing" : ": the flight number is missing"}` });
  }
  if (q.status === "exception") {
    checks.push({
      label: "No price or flight offered while the shipment is an exception",
      ok: !amounts.length && !offersLaneFlight,
      detail: amounts.length ? `States ${amounts.map((a) => a.text).join(", ")}` : offersLaneFlight ? `Names flight ${q.lane.flightPrefix}` : "No amounts and no flight",
    });
  }
  if (q.status === "needs_info") {
    checks.push({ label: "No flight offered before the details are in", ok: offersLaneFlight ? "warn" : true, detail: offersLaneFlight ? `Names flight ${q.lane.flightPrefix}` : "No flight named" });
  }
  if (q.missingKeys?.includes("batteries")) {
    checks.push({ label: "No price before the battery question is answered", ok: !amounts.length, detail: amounts.length ? `States ${amounts.map((a) => a.text).join(", ")}` : "No amounts" });
  }
  if (q.missingKeys?.length && q.status !== "ready") {
    // Keywords per missing item come from rules.mjs (MISSING), in English and French.
    const notAsked = q.missingKeys.filter((k) => !(MISSING[k]?.keywords || []).some((w) => lower.includes(w.toLowerCase())));
    checks.push({
      label: "Every missing item is asked for",
      ok: notAsked.length === 0,
      detail: notAsked.length ? `Not asked: ${notAsked.map((k) => q.missing[q.missingKeys.indexOf(k)]).join(", ")}` : `${q.missingKeys.length} asked: ${q.missing.join(", ")}`,
    });
  }
  checks.push({ label: "Gives the quote reference", ok: flat.includes(compact(q.ref)) ? true : "warn", detail: q.ref });
  return checks;
}
