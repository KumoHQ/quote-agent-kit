// The whole agent: read, prove, price, refuse, ask, write and check, then stop for a person.
import { readRequest, writeReply } from "./form.mjs";
import { askAboutNotes, readingChecks, replyChecks, saysReadyNow } from "./checks.mjs";
import { priceRequest } from "./rules.mjs";
import { quoteForReply } from "./reply.mjs";

// Prove, price, refuse, ask. No model in here, so it can be tested without one.
// Two lines matter most. A failed check on the reading is a stop, not a warning. And the model's own
// doubts are read, so a note about batteries becomes a question instead of being ignored.
export function decide(email, reading, today = new Date()) {
  const checks = readingChecks(email, reading);
  const failed = checks.filter((c) => c.ok === false);
  const priced = priceRequest(reading, today, { readyNow: saysReadyNow(email) });
  if (failed.length) return { status: "held", why: failed.map((c) => c.detail), checks, quote: priced };
  const quote = askAboutNotes(priced, reading);
  return { status: quote.status, why: quote.doubts || quote.exceptions, checks, quote };
}

// Runs one email up to the point where a person has to look at it. Nothing here sends anything.
export async function runAgent(callModel, email, today = new Date()) {
  const reading = await readRequest(callModel, email, today.toISOString().slice(0, 10));
  const decision = decide(email, reading, today);
  if (decision.status === "held") return { ...decision, reading, reply: null, next: "A person reads the email. The model's reading can't be trusted here." };

  const data = quoteForReply(decision.quote, reading);
  let reply = await writeReply(callModel, email, data);
  let problems = bad(reply, decision.quote);
  if (problems.length) {
    reply = await writeReply(callModel, email, data, { previous: reply, problems });
    problems = bad(reply, decision.quote);
  }
  return { ...decision, reading, reply, problems, next: problems.length ? "A person fixes the reply." : "A person reads the reply and approves it." };
}

const bad = (reply, quote) => replyChecks(reply, quote).filter((c) => c.ok === false).map((c) => `${c.label}: ${c.detail}`);
