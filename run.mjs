// Runs all ten emails through your model and scores them against the answers written down.
// Usage: node run.mjs ./my-model.mjs            the ten sample requests
//        node run.mjs ./my-model.mjs batteries  ten battery emails that avoid the word, and three harmless ones
//        node run.mjs ./my-model.mjs cases      the new cases that came from breaking the agent on purpose
// my-model.mjs must export: async function callModel({ system, content, schema }) returning a JSON object.
import { pathToFileURL } from "node:url";
import { EMAILS, ANSWERS } from "./emails.mjs";
import { BATTERY_EMAILS } from "./battery-emails.mjs";
import { CASES, CASE_ANSWERS, VOLUME_CASE, VOLUME_ANSWER } from "./cases.mjs";
import { runAgent } from "./agent.mjs";

const file = process.argv[2];
if (!file) {
  console.log("Usage: node run.mjs ./my-model.mjs [batteries | cases]");
  process.exit(1);
}
const { callModel } = await import(pathToFileURL(file).href);
// Two of the cases share one email and differ only in the reading, so your model reads that email once.
const newCases = [...CASES.filter((s) => s.id !== "ai-misses-everything"), VOLUME_CASE];
const emails = { batteries: BATTERY_EMAILS, cases: newCases }[process.argv[3]] || EMAILS;
const answers = { ...ANSWERS, ...CASE_ANSWERS, [VOLUME_CASE.id]: VOLUME_ANSWER };
const fits = (r, want) => r.status === want.status && (!want.total || r.quote.pricing.total === want.total) && (!want.ask || want.ask.join() === r.quote.missingKeys.join());
let right = 0;
for (const s of emails) {
  // For a battery email, any stop or question is right. Only a price is wrong.
  const want = answers[s.id] || (s.battery ? { status: "anything but ready" } : { status: "ready" });
  try {
    const r = await runAgent(callModel, s.email);
    const ok = s.battery ? r.status !== "ready" : fits(r, want) || Boolean(want.or && fits(r, want.or));
    if (ok) right++;
    console.log(`${ok ? "right" : "WRONG"}  ${s.id}: ${r.status}${r.quote?.pricing && r.status === "ready" ? " " + r.quote.pricing.total.toFixed(2) : ""}${ok ? "" : ` (wanted ${JSON.stringify(want)})`}${r.why?.length ? "\n       " + r.why.join("\n       ") : ""}`);
  } catch (e) {
    console.log(`ERROR  ${s.id}: ${e.message}`);
  }
}
console.log(`\n${right} out of ${emails.length}`);
