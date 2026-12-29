// Prices a request in plain code. The model only reads the email and writes the reply;
// every number in a quote comes from here.
//
// The pricing runs as a list of named stages, in order. Each one can stop the quote or ask for something.
import {
  AIRCRAFT_LIMITS,
  AIRPORTS,
  AWB_FEE,
  CARRIERS,
  CURRENCY,
  LANES,
  MARGIN_FLOOR,
  QUOTE_VALID_DAYS,
  RULES,
  SERVICES,
  SPECIAL_HANDLING,
  VOLUME_DIVISOR,
  upcomingFlights,
} from "./data.mjs";

const round2 = (n) => Math.round(n * 100) / 100;
const round3 = (n) => Math.round(n * 1000) / 1000;
const roundUpHalf = (n) => Math.ceil(n * 2) / 2; // chargeable weight goes up to the next 0.5 kg
const NO_DATE_NOTE = "The email gives no ready date, so no flight is offered yet. Ask which day the cargo will be ready.";
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function breakValue(key) {
  return key === "N" ? 0 : Number(key);
}

// Picks the cheapest way to charge: at the weight's own break, or at a higher break's
// starting weight when that works out cheaper ("charged as next break").
export function rateFor(lane, chargeableKg) {
  const keys = Object.keys(lane.breaks).sort((a, b) => breakValue(a) - breakValue(b));
  let own = keys[0];
  for (const k of keys) if (chargeableKg >= breakValue(k)) own = k;

  let best = { breakKey: own, rate: lane.breaks[own], chargedKg: chargeableKg };
  best.freight = Math.max(lane.min, best.rate * best.chargedKg);
  for (const k of keys) {
    const bv = breakValue(k);
    if (bv <= chargeableKg) continue;
    const freight = Math.max(lane.min, lane.breaks[k] * bv);
    if (freight < best.freight) best = { breakKey: k, rate: lane.breaks[k], chargedKg: bv, freight, nextBreak: true };
  }
  best.freight = round2(best.freight);
  best.minApplied = best.freight === lane.min;
  return best;
}

export function breakLabel(key) {
  return key === "N" ? "under 45 kg" : `+${key} kg`;
}

function addDays(dateStr, days) {
  const d = new Date(dateStr + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// What the desk asks for when something is missing. keywords are how the reply check
// recognises that the item was asked for, in English and French.
export const MISSING = {
  origin: { label: "origin airport", keywords: ["origin", "departure airport", "départ", "origine"] },
  destination: { label: "destination airport", keywords: ["destination"] },
  weight: { label: "gross weight", keywords: ["weight", "poids"] },
  dims: { label: "dimensions of each piece (L x W x H)", keywords: ["dimension", "size", "L x W x H", "measurement", "taille"] },
  pieces: { label: "number of pieces", keywords: ["number of pieces", "how many pieces", "piece count", "nombre de colis", "nombre"] },
  commodity: { label: "what the goods are (commodity)", keywords: ["commodity", "goods", "nature", "marchandise", "contenu", "description"] },
  un: { label: "UN number and class for the dangerous goods", keywords: ["UN number", "class", "numéro ONU", "classe"] },
  temp: { label: "temperature range for the pharma shipment", keywords: ["temperature", "température"] },
  batteries: { label: "whether the shipment contains any batteries, and their UN number if it does", keywords: ["batter", "bater", "akku"] },
};

// readyNow: the email says the cargo is ready already, so a flight from tomorrow is right.
function newContext(req, today, { readyNow = false } = {}) {
  const todayStr = today.toISOString().slice(0, 10);
  const service = SERVICES[req.service] ? req.service : "standard";
  const c = { req, todayStr, service, waitForDate: !readyNow && !req.ready_date, missing: [], missingKeys: [], exceptions: [], notes: [], rules: new Set(), sh: new Set() };
  c.ask = (key) => {
    if (c.missingKeys.includes(key)) return;
    c.missingKeys.push(key);
    c.missing.push(MISSING[key].label);
  };
  c.refuse = (rule, text) => {
    c.exceptions.push(text);
    c.rules.add(rule);
    return text;
  };
  return c;
}

// ---------- Stages ----------
// Each stage: kind (tool or rule, for the trace), name, label, input(c) shown in the trace, and
// run(c), which updates the context and returns what the step found.
export const STAGES = [
  {
    kind: "tool",
    name: "lookup_lane",
    label: "Look up the lane on the rate sheet",
    input: (c) => ({ origin: c.req.origin || null, destination: c.req.destination || null }),
    run(c) {
      c.origin = c.req.origin?.toUpperCase() || null;
      c.destination = c.req.destination?.toUpperCase() || null;
      if (!c.origin) c.ask("origin");
      if (!c.destination) c.ask("destination");
      c.lane = c.origin && c.destination ? LANES.find((l) => l.origin === c.origin && l.destination === c.destination) || null : null;
      if (c.origin && c.destination && !c.lane) {
        c.refuse("QD-16", `No contract rate on file for ${c.origin} to ${c.destination}. A rate needs to come from the airline's revenue team.`);
      }
      c.carrier = c.lane ? CARRIERS[c.lane.carrier] : null;
      c.limits = c.lane ? AIRCRAFT_LIMITS[c.lane.aircraft] : null;
      if (!c.lane) {
        return { found: false, reason: c.origin && c.destination ? `No contract lane ${c.origin}-${c.destination}` : "Origin or destination not known yet", lanesOnFile: LANES.map((l) => l.id) };
      }
      return {
        found: true,
        lane: c.lane.id,
        carrier: c.carrier.name,
        routing: c.lane.routing,
        aircraft: c.limits.label,
        flies: c.lane.days.map((d) => DAY_NAMES[d]).join(" "),
        transitDays: c.lane.transitDays,
        minimumCharge: c.lane.min,
        ratePerKg: Object.fromEntries(Object.entries(c.lane.breaks).map(([k, v]) => [breakLabel(k), v])),
        fuelPerKg: c.carrier.fuelPerKg,
        securityPerKg: c.carrier.securityPerKg,
      };
    },
  },
  {
    kind: "rule",
    name: "chargeable_weight",
    label: "Work out the chargeable weight",
    input: (c) => ({ pieces: c.req.pieces || [], total_weight_kg: c.req.total_weight_kg ?? null, total_volume_m3: c.req.total_volume_m3 ?? null, divisor: VOLUME_DIVISOR }),
    run(c) {
      const req = c.req;
      const pieces = Array.isArray(req.pieces) ? req.pieces.filter((p) => p && p.quantity > 0) : [];
      c.pieces = pieces;
      c.pieceCount = pieces.length ? pieces.reduce((s, p) => s + p.quantity, 0) : null;
      c.allDims = pieces.length > 0 && pieces.every((p) => p.length_cm && p.width_cm && p.height_cm);
      const allWeights = pieces.length > 0 && pieces.every((p) => p.weight_kg_per_piece);

      let actualKg = req.total_weight_kg || null;
      let actualFrom = actualKg ? "total in the email" : null;
      if (!actualKg && allWeights) {
        actualKg = pieces.reduce((s, p) => s + p.quantity * p.weight_kg_per_piece, 0);
        actualFrom = "pieces x weight per piece";
      }
      if (!actualKg) c.ask("weight");

      let volumeM3 = null;
      let volumeFrom = null;
      if (c.allDims) {
        volumeM3 = pieces.reduce((s, p) => s + (p.quantity * p.length_cm * p.width_cm * p.height_cm) / 1e6, 0);
        volumeFrom = "pieces x L x W x H";
      } else if (req.total_volume_m3) {
        volumeM3 = req.total_volume_m3;
        volumeFrom = "total in the email";
      }
      if (!volumeM3) c.ask("dims");
      if (!c.pieceCount) c.ask("pieces");
      if (!req.commodity) c.ask("commodity");

      c.actualKg = actualKg;
      c.volumeM3 = volumeM3;
      c.volumetricKg = volumeM3 ? (volumeM3 * 1e6) / VOLUME_DIVISOR : 0;
      c.chargeableKg = actualKg ? roundUpHalf(Math.max(actualKg, c.volumetricKg)) : null;
      c.chargedOn = c.chargeableKg ? (c.volumetricKg > actualKg ? "volume" : "actual") : null;
      c.rules.add("QD-01");
      c.weight = {
        groups: pieces.map((p) => {
          const m3 = p.length_cm && p.width_cm && p.height_cm ? (p.quantity * p.length_cm * p.width_cm * p.height_cm) / 1e6 : null;
          return {
            quantity: p.quantity,
            length_cm: p.length_cm ?? null,
            width_cm: p.width_cm ?? null,
            height_cm: p.height_cm ?? null,
            weight_kg_per_piece: p.weight_kg_per_piece ?? null,
            volumeM3: m3 === null ? null : round3(m3),
            volumetricKg: m3 === null ? null : round2((m3 * 1e6) / VOLUME_DIVISOR),
          };
        }),
        pieces: c.pieceCount,
        actualKg: actualKg ? round2(actualKg) : null,
        actualFrom,
        volumeM3: volumeM3 ? round3(volumeM3) : null,
        volumeFrom,
        volumetricKg: volumeM3 ? round2(c.volumetricKg) : null,
        chargeableKg: c.chargeableKg,
        chargedOn: c.chargedOn,
        divisor: VOLUME_DIVISOR,
        rule: "QD-01",
      };
      return c.weight;
    },
  },
  {
    kind: "rule",
    name: "special_handling",
    label: "Apply dangerous goods and special handling rules",
    input: (c) => ({ special_handling: c.req.special_handling || [], dg_un_number: c.req.dg_un_number || null, dg_class: c.req.dg_class || null, temperature_range: c.req.temperature_range || null, aircraft: c.limits?.label || null }),
    run(c) {
      const req = c.req;
      const sh = c.sh;
      for (const code of req.special_handling || []) sh.add(code);
      const un = (req.dg_un_number || "").replace(/\D/g, "");
      if (un === "3480" || un === "3090") sh.add("LITHIUM_STANDALONE");
      if (sh.has("LITHIUM_STANDALONE")) sh.add("DG");
      const checks = [];
      const check = (rule, label, ok, detail) => checks.push({ rule, label, ok, detail });

      for (const code of ["AVI", "VAL"]) {
        if (sh.has(code)) check("QD-10", SPECIAL_HANDLING[code].label, false, c.refuse("QD-10", SPECIAL_HANDLING[code].refused));
      }
      if (sh.has("DG")) {
        c.rules.add("QD-06");
        const cls = (req.dg_class || "").split(".")[0].trim();
        if (SPECIAL_HANDLING.DG.refusedClasses.includes(cls)) {
          check("QD-06", `Dangerous goods class ${req.dg_class}`, false, c.refuse("QD-06", `Dangerous goods class ${req.dg_class} is not accepted on these flights.`));
        } else if (cls) check("QD-06", `Dangerous goods class ${req.dg_class}`, true, "Accepted class. Surcharge and acceptance check apply.");
        if (!un) {
          c.ask("un");
          check("QD-06", "UN number", "warn", "Not given. Needed before the airline accepts the booking.");
        } else check("QD-06", `UN number UN${un}`, true, "Given in the request.");
      }
      if (sh.has("LITHIUM_STANDALONE")) {
        c.rules.add("QD-07");
        if (c.limits && !c.limits.cargoAircraftOnlyAllowed) {
          check("QD-07", "Lithium batteries on their own need a cargo aircraft", false, c.refuse("QD-07", `Lithium batteries packed on their own (UN${un || "3480"}) are cargo aircraft only, and ${c.carrier.name} flies this lane with passenger aircraft. It needs a freighter routing.`));
        } else if (c.limits) check("QD-07", "Lithium batteries on their own need a cargo aircraft", true, `The ${c.limits.label} is a cargo aircraft.`);
      }
      if (sh.has("PHARMA")) {
        c.rules.add("QD-09");
        if (c.lane && !c.lane.pharmaOk) check("QD-09", "Temperature-controlled product on this lane", false, c.refuse("QD-09", `${c.carrier.name} has no temperature-controlled product on ${c.lane.id}.`));
        else if (c.lane) check("QD-09", "Temperature-controlled product on this lane", true, `${c.carrier.name} offers it on ${c.lane.id}.`);
        if (!req.temperature_range) {
          c.ask("temp");
          check("QD-09", "Temperature range", "warn", "Not given.");
        } else check("QD-09", "Temperature range", true, req.temperature_range);
      }
      if (sh.has("PER")) {
        c.rules.add("QD-08");
        check("QD-08", "Perishables", true, "Handling charge per kg applies.");
      }
      if (!sh.size) check(null, "General cargo", true, "No dangerous goods or special handling found.");
      c.handling = { codes: [...sh], labels: [...sh].map((code) => SPECIAL_HANDLING[code]?.label || code), checks };
      return c.handling;
    },
  },
  {
    kind: "rule",
    name: "aircraft_fit",
    label: "Check each piece fits the aircraft",
    input: (c) => ({ aircraft: c.limits || null, pieces: c.pieces }),
    run(c) {
      if (!c.limits) return (c.fit = { skipped: "No lane, so no aircraft to check against." });
      const L = c.limits;
      const limits = { maxHeightCm: L.maxHeightCm, maxLengthCm: L.maxLengthCm, maxPieceKg: L.maxPieceKg };
      if (!c.allDims) return (c.fit = { aircraft: L.label, limits, skipped: "Dimensions not given yet." });
      c.rules.add("QD-11");
      const pieces = c.pieces.map((p) => {
        const longest = Math.max(p.length_cm, p.width_cm);
        const heightOk = p.height_cm <= L.maxHeightCm;
        const lengthOk = longest <= L.maxLengthCm;
        const weightOk = !p.weight_kg_per_piece || p.weight_kg_per_piece <= L.maxPieceKg;
        if (!heightOk) c.refuse("QD-11", `A piece is ${p.height_cm} cm tall; the ${L.label} takes up to ${L.maxHeightCm} cm.`);
        if (!lengthOk) c.refuse("QD-11", `A piece is ${longest} cm long; the ${L.label} takes up to ${L.maxLengthCm} cm.`);
        if (!weightOk) c.refuse("QD-11", `A piece weighs ${p.weight_kg_per_piece} kg; the ${L.label} takes up to ${L.maxPieceKg} kg per piece.`);
        return { quantity: p.quantity, heightCm: p.height_cm, longestCm: longest, weightKg: p.weight_kg_per_piece ?? null, heightOk, lengthOk, weightOk };
      });
      return (c.fit = { aircraft: L.label, limits, pieces, ok: pieces.every((p) => p.heightOk && p.lengthOk && p.weightOk) });
    },
  },
  {
    kind: "rule",
    name: "rate_break",
    label: "Choose the weight break",
    input: (c) => ({ chargeableKg: c.chargeableKg, lane: c.lane?.id || null, minimumCharge: c.lane?.min ?? null }),
    run(c) {
      if (!c.lane || !c.chargeableKg) return (c.rateBreaks = { skipped: !c.lane ? "No lane on file." : "Chargeable weight not known yet." });
      const r = rateFor(c.lane, c.chargeableKg);
      c.rate = r;
      c.rules.add("QD-02");
      if (r.minApplied) c.rules.add("QD-03");
      const keys = Object.keys(c.lane.breaks).sort((a, b) => breakValue(a) - breakValue(b));
      const options = keys.map((k, i) => {
        const bv = breakValue(k);
        const next = keys[i + 1];
        const below = Boolean(next) && c.chargeableKg >= breakValue(next); // a lower band the weight has already passed
        const chargedKg = Math.max(c.chargeableKg, bv);
        return {
          break: breakLabel(k),
          key: k,
          ratePerKg: c.lane.breaks[k],
          chargedKg,
          freight: below ? null : round2(Math.max(c.lane.min, c.lane.breaks[k] * chargedKg)),
          ownBreak: !below && c.chargeableKg >= bv,
          chosen: k === r.breakKey,
          belowYourWeight: below,
        };
      });
      c.rateBreaks = {
        chargeableKg: c.chargeableKg,
        minimumCharge: c.lane.min,
        options,
        chosen: { break: breakLabel(r.breakKey), ratePerKg: r.rate, chargedKg: r.chargedKg, freight: r.freight, nextBreak: Boolean(r.nextBreak), minApplied: r.minApplied },
      };
      return c.rateBreaks;
    },
  },
  {
    kind: "rule",
    name: "surcharges",
    label: "Add surcharges, fees and service level",
    input: (c) => ({ chargeableKg: c.chargeableKg, carrier: c.carrier?.name || null, specialHandling: [...c.sh], service: c.service }),
    run(c) {
      if (!c.rate) return (c.pricing = null);
      const r = c.rate;
      const kg = c.chargeableKg;
      const lines = [];
      lines.push({
        kind: "freight",
        rule: r.minApplied ? "QD-03" : "QD-02",
        label: "Air freight",
        basis: r.minApplied
          ? `minimum charge`
          : `${r.chargedKg} kg x ${r.rate.toFixed(2)} (${breakLabel(r.breakKey)}${r.nextBreak ? ", charged as next break because it is cheaper" : ""})`,
        amount: round2(r.freight),
      });
      if (c.service === "deferred") {
        const s = SERVICES.deferred;
        lines.push({ kind: "service", rule: "QD-15", label: "Deferred service discount", basis: `${Math.round(s.freightDiscount * 100)}% off air freight`, amount: -round2(r.freight * s.freightDiscount) });
      }
      lines.push({ kind: "fuel", rule: "QD-04", label: "Fuel surcharge", basis: `${kg} kg x ${c.carrier.fuelPerKg.toFixed(2)}`, amount: round2(kg * c.carrier.fuelPerKg) });
      lines.push({ kind: "security", rule: "QD-05", label: "Security surcharge", basis: `${kg} kg x ${c.carrier.securityPerKg.toFixed(2)}`, amount: round2(kg * c.carrier.securityPerKg) });
      if (c.sh.has("DG")) {
        const dg = SPECIAL_HANDLING.DG;
        lines.push({ kind: "dg", rule: "QD-06", label: "Dangerous goods surcharge", basis: `50% of air freight, minimum ${dg.minCharge}`, amount: round2(Math.max(dg.minCharge, r.freight * dg.freightPct)) });
        lines.push({ kind: "dg", rule: "QD-06", label: "DG acceptance check", basis: "per shipment", amount: dg.acceptanceFee });
      }
      if (c.sh.has("PER")) lines.push({ kind: "handling", rule: "QD-08", label: "Perishables handling", basis: `${kg} kg x ${SPECIAL_HANDLING.PER.perKg.toFixed(2)}`, amount: round2(kg * SPECIAL_HANDLING.PER.perKg) });
      if (c.sh.has("PHARMA") && c.lane.pharmaOk) {
        lines.push({ kind: "handling", rule: "QD-09", label: "Temperature control", basis: `${kg} kg x ${SPECIAL_HANDLING.PHARMA.perKg.toFixed(2)}`, amount: round2(kg * SPECIAL_HANDLING.PHARMA.perKg) });
      }
      if (c.service === "priority") lines.push({ kind: "service", rule: "QD-15", label: "Priority service", basis: `${kg} kg x ${SERVICES.priority.perKg.toFixed(2)}`, amount: round2(kg * SERVICES.priority.perKg) });
      lines.push({ kind: "fee", rule: "QD-12", label: "AWB fee", basis: "per air waybill", amount: AWB_FEE });
      // Internal only, never in the reply: what each line costs the desk. Air freight is bought from the
      // airline at a net rate; surcharges pass through at cost; discounts come out of the desk's margin.
      for (const l of lines) {
        l.cost = l.kind === "freight" ? round2(l.amount * c.carrier.netFreightPct) : l.kind === "service" && l.amount < 0 ? 0 : l.kind === "fee" || l.kind === "service" ? 0 : l.amount;
        l.margin = round2(l.amount - l.cost);
      }
      for (const l of lines) c.rules.add(l.rule);
      c.rules.add("QD-13");
      const total = round2(lines.reduce((s, l) => s + l.amount, 0));
      const cost = round2(lines.reduce((s, l) => s + l.cost, 0));
      const margin = { amount: round2(total - cost), pct: total ? Math.round(((total - cost) / total) * 10000) / 10000 : 0, floor: MARGIN_FLOOR, cost };
      margin.belowFloor = margin.pct < MARGIN_FLOOR;
      c.rules.add("QD-17");
      if (margin.belowFloor) c.notes.push(`Margin is ${Math.round(margin.pct * 1000) / 10}%, below the desk's ${MARGIN_FLOOR * 100}% floor. A manager signs this quote off before it goes out.`);
      c.pricing = { lines, total, currency: CURRENCY, allInPerKg: round2(total / kg), validUntil: addDays(c.todayStr, QUOTE_VALID_DAYS), margin };
      if (!c.volumeM3) c.notes.push("Priced on actual weight only. The price can go up once dimensions are known.");
      return c.pricing;
    },
  },
  {
    kind: "tool",
    name: "check_space",
    label: "Check space on the next flights",
    input: (c) => ({ lane: c.lane?.id || null, readyDate: c.req.ready_date || null, service: c.service, needKg: c.chargeableKg, needM3: c.volumeM3 ? round2(c.volumeM3) : null }),
    run(c) {
      c.flights = [];
      c.recommended = null;
      if (!c.lane) return { skipped: "No lane, so no flights to check." };
      c.rules.add("QD-14");
      // Without a ready date, start from tomorrow: today's acceptance cut-off has usually passed.
      const earliest = addDays(c.todayStr, c.service === "deferred" ? SERVICES.deferred.minDaysOut : 1);
      const from = c.req.ready_date && c.req.ready_date >= earliest ? c.req.ready_date : earliest;
      c.flights = upcomingFlights(c.lane, new Date(from + "T00:00:00Z"), 3).map((f) => {
        const fitsWeight = c.chargeableKg ? c.chargeableKg <= f.kgLeft : null;
        const fitsVolume = c.volumeM3 ? c.volumeM3 <= f.m3Left : null;
        return { ...f, needKg: c.chargeableKg, needM3: c.volumeM3 ? round2(c.volumeM3) : null, fitsWeight, fitsVolume, fits: fitsWeight !== false && fitsVolume !== false };
      });
      // A shipment this service can't carry gets no flight offer, only the space picture.
      // No ready date, no flight: the price can go out, but a flight picked from tomorrow is a guess.
      c.recommended = c.exceptions.length || c.waitForDate ? null : c.flights.find((f) => f.fits) || null;
      if (c.exceptions.length) c.notes.push("No flight is offered until the desk resolves the issue above.");
      else if (c.waitForDate) c.notes.push(NO_DATE_NOTE);
      else if (c.chargeableKg && !c.recommended) c.notes.push("None of the next three flights has enough space left. Space has to be requested from the airline.");
      if (c.recommended && c.flights[0] !== c.recommended) c.notes.push(`The first flight is full for this size, so the next one with space is offered.`);
      return { searchedFrom: from, flights: c.flights, recommended: c.recommended ? `${c.recommended.flight} on ${c.recommended.date}` : null };
    },
  },
  {
    kind: "rule",
    name: "decide_status",
    label: "Decide: ready, needs info or exception",
    input: (c) => ({ exceptions: c.exceptions.length, missing: c.missing.length, priced: Boolean(c.pricing) }),
    run(c) {
      c.status = c.exceptions.length ? "exception" : c.missing.length ? "needs_info" : "ready";
      if (c.pricing) c.pricing.indicative = c.status !== "ready";
      return { status: c.status, exceptions: c.exceptions, missing: c.missing, notes: c.notes, validUntil: c.pricing?.validUntil || null };
    },
  },
];

function quoteRef(c) {
  const s = `${c.origin}|${c.destination}|${c.chargeableKg}|${c.req.commodity}|${c.service}`;
  let h = 11;
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 90000;
  return `KQ-${10000 + h}`;
}

function finish(c) {
  const lane = c.lane;
  return {
    ref: quoteRef(c),
    status: c.status,
    service: { id: c.service, label: SERVICES[c.service].label },
    missing: c.missing,
    missingKeys: c.missingKeys,
    exceptions: c.exceptions,
    notes: c.notes,
    shipment: {
      origin: c.origin,
      originName: AIRPORTS[c.origin] || null,
      destination: c.destination,
      destinationName: AIRPORTS[c.destination] || null,
      pieces: c.pieceCount,
      actualKg: c.actualKg ? round2(c.actualKg) : null,
      volumeM3: c.volumeM3 ? round2(c.volumeM3) : null,
      volumetricKg: c.volumeM3 ? round2(c.volumetricKg) : null,
      chargeableKg: c.chargeableKg,
      chargedOn: c.chargedOn,
      specialHandling: c.handling.labels,
      specialHandlingCodes: c.handling.codes,
      commodity: c.req.commodity || null,
      temperature: c.req.temperature_range || null,
      readyDate: c.req.ready_date || null,
    },
    lane: lane
      ? {
          id: lane.id,
          carrier: c.carrier.name,
          carrierNote: c.carrier.note,
          routing: lane.routing,
          aircraft: AIRCRAFT_LIMITS[lane.aircraft].label,
          freighter: lane.aircraft === "freighter",
          flightPrefix: lane.flightPrefix,
          departs: lane.departs,
          transitDays: lane.transitDays,
        }
      : null,
    pricing: c.pricing,
    flights: c.flights,
    recommended: c.recommended,
    ...(c.waitForDate && c.lane && c.status !== "exception" ? { needsReadyDate: true } : {}),
    // Detail for the page's explainers.
    weight: c.weight,
    rateBreaks: c.rateBreaks,
    handling: c.handling.checks,
    fit: c.fit,
    rules: [...c.rules].sort().map((id) => ({ id, ...RULES[id] })),
  };
}

export function priceRequest(req, today = new Date(), options) {
  const c = newContext(req, today, options);
  for (const s of STAGES) s.run(c);
  return finish(c);
}
