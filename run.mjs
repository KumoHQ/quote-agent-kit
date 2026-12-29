// Runs all ten emails through your model and scores them against the answers written down.
// Usage: node run.mjs ./my-model.mjs
// my-model.mjs must export: async function callModel({ system, content, schema }) returning a JSON object.
import { pathToFileURL } from "node:url";
import { EMAILS, ANSWERS } from "./emails.mjs";
import { runAgent } from "./agent.mjs";

const file = process.argv[2];
if (!file) {
  console.log("Usage: node run.mjs ./my-model.mjs");
  process.exit(1);
}
const { callModel } = await import(pathToFileURL(file).href);
let right = 0;
for (const s of EMAILS) {
  const want = ANSWERS[s.id];
  try {
    const r = await runAgent(callModel, s.email);
    const ok = r.status === want.status && (!want.total || r.quote.pricing.total === want.total) && (!want.ask || want.ask.join() === r.quote.missingKeys.join());
    if (ok) right++;
    console.log(`${ok ? "right" : "WRONG"}  ${s.id}: ${r.status}${r.quote?.pricing && r.status === "ready" ? " " + r.quote.pricing.total.toFixed(2) : ""}${ok ? "" : ` (wanted ${JSON.stringify(want)})`}${r.why?.length ? "\n       " + r.why.join("\n       ") : ""}`);
  } catch (e) {
    console.log(`ERROR  ${s.id}: ${e.message}`);
  }
}
console.log(`\n${right} out of ${EMAILS.length}`);
