// What the reply is written from. The model gets only what it may say for the quote's status:
// no price or flight on a refusal, and never the desk's cost or margin.
import { fmtMoney, longDate } from "./checks.mjs";
import { DESK } from "./data.mjs";

const money = (q, n) => `${q.pricing.currency} ${fmtMoney(n)}`;
const route = (s) => `${s.origin || "?"}${s.originName ? ` (${s.originName})` : ""} to ${s.destination || "?"}${s.destinationName ? ` (${s.destinationName})` : ""}`;
const days = (n) => `${n} day${n === 1 ? "" : "s"}`;

export function quoteForReply(q, x, desk = DESK) {
  const s = q.shipment;
  const data = {
    desk,
    quote_ref: q.ref,
    status: q.status,
    customer: { name: x.customer_name || null, company: x.customer_company || null },
    language: x.language || "English",
    service: q.service.label,
    shipment: {
      route: route(s),
      pieces: s.pieces,
      actual_weight_kg: s.actualKg,
      volume_m3: s.volumeM3,
      volumetric_weight_kg: s.volumetricKg,
      chargeable_weight_kg: s.chargeableKg,
      charged_on: s.chargedOn === "volume" ? "volumetric weight (it is higher than the actual weight)" : s.chargedOn === "actual" ? "actual weight" : null,
      commodity: s.commodity,
      special_handling: s.specialHandling,
      temperature: s.temperature,
    },
    lane: q.lane ? { airline: q.lane.carrier, routing: q.lane.routing, aircraft: q.lane.aircraft, transit: days(q.lane.transitDays) } : null,
    notes: q.notes,
  };
  if (q.status === "ready" && q.pricing) {
    data.charges = q.pricing.lines.map((l) => ({ label: l.label, basis: l.basis, text: money(q, l.amount) }));
    data.total_text = money(q, q.pricing.total);
    data.per_kg_text = `${money(q, q.pricing.allInPerKg)} per kg`;
    data.valid_until = q.pricing.validUntil;
    data.valid_until_text = longDate(q.pricing.validUntil);
    if (q.recommended) {
      const f = q.recommended;
      data.flight = { number: f.flight, date: f.date, date_text: longDate(f.date, true), departs: f.departs, arrives_text: longDate(f.arrives, true) };
    } else data.flight = null;
  }
  if (q.status === "needs_info") {
    data.ask = q.missing;
    // With the battery question open, no price goes out, not even an indicative one.
    if (q.pricing && !q.missingKeys.includes("batteries")) data.indicative = { total_text: money(q, q.pricing.total), why: "Priced on what the email gives. It can change once the missing items are in." };
  }
  if (q.status === "exception") data.problems = q.exceptions;
  return data;
}
