// Twelve mistakes a developer could really make, one line each. break-it.mjs makes them one at a time.
// "from" must be in the file exactly once.
export const BREAKS = [
  {
    what: "Charge on the scale weight only, forget the volume",
    file: "rules.mjs",
    from: "roundUpHalf(Math.max(actualKg, c.volumetricKg))",
    to: "roundUpHalf(actualKg)",
  },
  {
    what: "Volume divisor typed as 5000 instead of 6000",
    file: "data.mjs",
    from: "VOLUME_DIVISOR = 6000",
    to: "VOLUME_DIVISOR = 5000",
  },
  {
    what: "Lose the cheaper next weight band",
    file: "rules.mjs",
    from: "if (freight < best.freight) best =",
    to: "if (false) best =",
  },
  {
    what: "Round the weight to the nearest half kilo instead of up",
    file: "rules.mjs",
    from: "Math.ceil(n * 2) / 2",
    to: "Math.round(n * 2) / 2",
  },
  {
    what: "Drop the minimum charge",
    file: "rules.mjs",
    from: "best.freight = Math.max(lane.min, best.rate * best.chargedKg);",
    to: "best.freight = best.rate * best.chargedKg;",
  },
  {
    what: "Fuel price updated with a slipped decimal, 0.80 to 0.08",
    file: "data.mjs",
    from: "fuelPerKg: 0.8,",
    to: "fuelPerKg: 0.08,",
  },
  {
    what: "Battery rule trusts the AI's flag and ignores the UN number",
    file: "rules.mjs",
    from: 'if (un === "3480" || un === "3090") sh.add("LITHIUM_STANDALONE");',
    to: "",
  },
  {
    what: "Drop the height limit for the aircraft",
    file: "rules.mjs",
    from: "const heightOk = p.height_cm <= L.maxHeightCm;",
    to: "const heightOk = true;",
  },
  {
    what: "Accept explosives and radioactive goods",
    file: "data.mjs",
    from: 'refusedClasses: ["1", "7"]',
    to: "refusedClasses: []",
  },
  {
    what: "Stop asking for the temperature range on medicines",
    file: "rules.mjs",
    from: 'c.ask("temp");',
    to: "",
  },
  {
    what: "Stop asking what the goods are",
    file: "rules.mjs",
    from: 'if (!req.commodity) c.ask("commodity");',
    to: "",
  },
  {
    what: "A failed check becomes a warning again",
    file: "agent.mjs",
    from: 'if (failed.length) return { status: "held"',
    to: 'if (false) return { status: "held"',
  },
];

// Four more, for the three rules added later. They have their own emails in later-cases.mjs.
export const LATER_BREAKS = [
  {
    what: "Only ask about vague goods when the model has a doubt",
    file: "checks.mjs",
    from: "if (vagueGoods) doubts.push(",
    to: "if (false) doubts.push(",
  },
  {
    what: "Offer a flight without a ready date",
    file: "rules.mjs",
    from: "c.exceptions.length || c.waitForDate ? null",
    to: "c.exceptions.length ? null",
  },
  {
    what: "Forget that cargo can be ready now",
    file: "rules.mjs",
    from: "waitForDate: !readyNow && !req.ready_date",
    to: "waitForDate: !req.ready_date",
  },
  {
    what: "Let a reply state any rate on the rate sheet",
    file: "checks.mjs",
    from: "if (q.rateBreaks?.chosen) out.push(q.rateBreaks.chosen.ratePerKg, q.rateBreaks.chosen.freight);",
    to: "for (const o of q.rateBreaks?.options || []) out.push(o.ratePerKg);",
  },
];
