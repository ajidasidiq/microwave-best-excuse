// The Microwave's Best Excuse — make.fun bounty entry.
//
// Writes a single line (at most 280 characters): the excuse a microwave
// gives when it has stopped heating the food but keeps spinning. The line
// is checked against the gate (1-280 characters, a single line, not only
// whitespace), then written to /output/entry.txt.
//
// The joke: deadpan appliance logic with one specific twist. The heating
// element has called in sick — a classic excuse — so the microwave reframes
// the one thing it can still do, spinning the plate, as a DJ set, and waits
// for the sick element to feel better. It is short enough to say out loud
// in a kitchen, and it names both halves of the premise: no heat, still
// spinning.
// How the line meets the brief, in priority order:
//   1. It IS the microwave's own excuse, in its own voice ("My heating
//      element called in sick") — not a narrator describing it.
//   2. It covers both halves of the premise: no heat, still spinning
//      (the spin is reframed as a DJ set, the one thing it can still do).
//   3. It is one sentence, 95 characters, short enough to say out loud
//      in a kitchen — the joke lands in a single breath, no setup line.
//   4. The twist is specific (a sick heating element), not a generic
//      "I'm broken" — the excuse has a named culprit and a recovery
//      ("until it feels better"), which is what makes it an excuse
//      rather than a status report.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const EXCUSE =
  "My heating element called in sick, so I'm spinning your dinner like a DJ until it feels better.";

// Count code points, not UTF-16 units, so the gate's character limit is
// honoured the same way for any future non-ASCII wording.
function charCount(line: string): number {
  return [...line].length;
}

function validate(line: string): void {
  const n = charCount(line);
  if (n < 1 || n > 280) {
    throw new Error(`entry must be 1-280 characters, got ${n}`);
  }
  if (line.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  // Exactly one sentence: a single terminal period, no other sentence ends.
  const terminators = (line.match(/[.!?]/g) ?? []).length;
  if (terminators !== 1 || !line.endsWith(".")) {
    throw new Error("entry must be exactly one sentence");
  }
  // Independent second check: splitting on sentence terminators must yield
  // exactly one non-empty segment, so a hidden second sentence (e.g. an
  // abbreviation mid-line) cannot slip past the terminator count above.
  const segments = line.split(/[.!?]/).filter((s) => s.trim().length > 0);
  if (segments.length !== 1) {
    throw new Error("entry must be exactly one sentence");
  }
  // Both halves of the premise must be present: the no-heat half
  // ("heating") and the still-spinning half ("spinning") — a line
  // missing either is not the microwave's excuse for this brief.
  const lower = line.toLowerCase();
  if (!lower.includes("heating") || !lower.includes("spinning")) {
    throw new Error("entry must cover both halves: no heat, still spinning");
  }
  // No leading/trailing whitespace and no doubled spaces: the gate counts
  // characters, so stray spaces would silently eat the 280-char budget.
  if (line !== line.trim() || line.includes("  ")) {
    throw new Error("entry must not have leading/trailing or doubled spaces");
  }
}

validate(EXCUSE);
mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", EXCUSE, "utf8");

// Read back what we wrote: the file on disk must be byte-identical to the
// validated line, with no trailing newline added.
const written = readFileSync("/output/entry.txt", "utf8");
if (written !== EXCUSE) {
  throw new Error("entry.txt on disk does not match the validated line");
}
console.log(`Wrote ${charCount(EXCUSE)} characters to /output/entry.txt`);
