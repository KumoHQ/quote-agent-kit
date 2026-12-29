// Run it with: node test.mjs
// No model, no key and no network. It checks the rules, the battery cases and the hard stop.
import assert from "node:assert/strict";
import { EMAILS, ANSWERS } from "./emails.mjs";
import { BATTERY_EMAILS } from "./battery-emails.mjs";
import { CASES, CASE_ANSWERS, VOLUME_CASE, VOLUME_ANSWER } from "./cases.mjs";
import { decide } from "./agent.mjs";
import { moneyIn } from "./checks.mjs";
import { priceRequest } from "./rules.mjs";
import { quoteForReply } from "./reply.mjs";

const today = new Date("2026-12-29T00:00:00Z");
let passed = 0;
const test = (name, fn) => {
  try {
    fn();
    passed++;
    console.log(`ok    ${name}`);
  } catch (e) {
    console.log(`FAIL  ${name}\n      ${e.message}`);
    process.exitCode = 1;
  }
};

const answers = { ...ANSWERS, ...CASE_ANSWERS, [VOLUME_CASE.id]: VOLUME_ANSWER };
for (const s of [...EMAILS, ...CASES, VOLUME_CASE]) {
  test(`${s.id}: the reading gives the answer written down`, () => {
    const d = decide(s.email, s.expected, today);
    const want = answers[s.id];
    assert.equal(d.status, want.status);
    if (want.total) assert.equal(d.quote.pricing.total, want.total);
    if (want.ask) assert.deepEqual(d.quote.missingKeys, want.ask);
    for (const e of s.expected.evidence) assert.ok(s.email.includes(e.quote), `not in the email: ${e.quote}`);
  });
}

// Break the battery reading by hand, the way a model might.
const battery = EMAILS.find((s) => s.id === "dxb-run-lithium");
const missed = (change) => ({ ...battery.expected, ...change });

test("batteries, read correctly: refused", () => assert.equal(priceRequest(battery.expected, today).status, "exception"));
test("batteries, flag missed but UN number kept: still refused", () => {
  assert.equal(priceRequest(missed({ special_handling: [] }), today).status, "exception");
});
test("batteries, both missed: the rules alone would price it, so rules are not enough", () => {
  const q = priceRequest(missed({ special_handling: [], dg_un_number: null }), today);
  assert.equal(q.status, "ready");
  assert.equal(q.pricing.total, 1330);
});
test("batteries, both missed: the check on the email holds it for a person", () => {
  const d = decide(battery.email, missed({ special_handling: [], dg_un_number: null }), today);
  assert.equal(d.status, "held");
  assert.match(d.why.join(" "), /lithium/);
});
test("a number that is not in the email holds the quote", () => {
  const s = EMAILS.find((x) => x.id === "dxb-cdg");
  assert.equal(decide(s.email, { ...s.expected, total_weight_kg: 480 }, today).status, "held");
});
test("a volume that is not in the email still holds the quote", () => {
  assert.equal(decide(VOLUME_CASE.email, { ...VOLUME_CASE.expected, total_volume_m3: 5.224 }, today).status, "held");
});
test("the reply is never given the desk's cost or margin, or a price on a refusal", () => {
  const ready = EMAILS.find((x) => x.id === "dxb-cdg");
  const text = JSON.stringify(quoteForReply(priceRequest(ready.expected, today), ready.expected));
  assert.ok(!/margin|"cost"/i.test(text));
  assert.equal(quoteForReply(priceRequest(battery.expected, today), battery.expected).total_text, undefined);
});

// Ten battery emails that never say "battery" or "lithium", and three harmless ones. The readings are from a real run.
for (const s of BATTERY_EMAILS) {
  test(`${s.how}: ${s.status === "ready" ? "gets a price" : s.battery ? "gets no price" : "is held, a known false alarm"}`, () => {
    const d = decide(s.email, s.reading, today);
    assert.equal(d.status, s.status);
    if (s.battery) assert.ok(!/battery|batteries|lithium/i.test(s.email), "the email must not use the word");
    if (d.quote.doubts) {
      assert.deepEqual(d.quote.missingKeys, ["batteries"]);
      assert.equal(moneyIn(JSON.stringify(quoteForReply(d.quote, s.reading))).length, 0, "the model must not get a price to give away");
    }
  });
}
test("without the model's notes, five of the ten would get a price", () => {
  const n = BATTERY_EMAILS.filter((s) => s.battery && decide(s.email, { ...s.reading, unclear: [] }, today).status === "ready").length;
  assert.equal(n, 5);
});

console.log(`\n${passed} passed`);
