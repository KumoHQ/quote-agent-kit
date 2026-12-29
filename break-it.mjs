// Breaks the agent on purpose and counts who notices: node break-it.mjs
// For each mistake in breaks.mjs it copies the kit to a temporary folder, changes that one line in the copy, and
// runs the emails again on readings that are already written down. No model, no key and no network, and your own
// files are never changed.
import { copyFileSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { EMAILS, ANSWERS } from "./emails.mjs";
import { CASES, CASE_ANSWERS } from "./cases.mjs";
import { BREAKS } from "./breaks.mjs";

const kit = fileURLToPath(new URL(".", import.meta.url));
const today = new Date("2026-12-29T00:00:00Z");
const answers = { ...ANSWERS, ...CASE_ANSWERS };

// Runs every email through the copy of the agent in a folder and lists the ones that no longer fit their answer.
async function wrongIn(dir, emails) {
  const { decide } = await import(pathToFileURL(join(dir, "agent.mjs")).href);
  return emails.filter((s) => {
    const want = answers[s.id];
    const d = decide(s.email, s.expected, today);
    return d.status !== want.status || (want.total && d.quote.pricing.total !== want.total) || (want.ask && want.ask.join() !== d.quote.missingKeys.join());
  });
}

async function breakItAll(name, emails) {
  console.log(`\n${name}`);
  const already = await wrongIn(kit, emails);
  console.log(`  nothing broken: ${emails.length - already.length} out of ${emails.length} right${already.length ? `, wrong: ${already.map((s) => s.id).join(", ")}` : ""}`);
  let caught = 0;
  for (const b of BREAKS) {
    const dir = mkdtempSync(join(tmpdir(), "quote-agent-"));
    try {
      for (const f of readdirSync(kit)) if (/\.mjs$|^package\.json$/.test(f)) copyFileSync(join(kit, f), join(dir, f));
      const source = readFileSync(join(dir, b.file), "utf8");
      if (source.split(b.from).length !== 2) throw new Error(`"${b.from}" should be in ${b.file} exactly once. Update breaks.mjs.`);
      writeFileSync(join(dir, b.file), source.replace(b.from, () => b.to));
      const wrong = await wrongIn(dir, emails);
      if (wrong.length) caught++;
      console.log(`  ${wrong.length ? "caught" : "MISSED"}  ${b.what}${wrong.length ? `: ${wrong.map((s) => s.id).join(", ")}` : ""}`);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }
  console.log(`  ${caught} out of ${BREAKS.length} caught`);
  return caught === BREAKS.length && !already.length;
}

await breakItAll("The ten emails", EMAILS);
const all = await breakItAll("The ten emails and the seven new cases", [...EMAILS, ...CASES]);
if (!all) process.exitCode = 1;
