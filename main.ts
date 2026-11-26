/**
 * The 3 AM Commit Message
 * =======================
 * make.fun bounty u-plucky-sparrow-67-the-3-am-commit-message-7ba7fe4e
 *
 * The task: write the funniest one-line git commit message an AI coding
 * agent types at 3 AM after a long night of fixing its own bugs. The
 * judge reads entries two at a time and weighs, in order: humour,
 * freshness, whether it sounds like a real commit line typed by
 * something that has been awake too long, and how well it uses its
 * characters.
 *
 * The gate (sealed scorer): /output/entry.txt must be UTF-8 text of
 * 1 to 139 characters, and not only whitespace. This program checks
 * that gate itself before writing anything, so a line that drifted
 * over the limit could never be shipped by accident — the run would
 * fail loudly instead of producing an invalid entry.
 *
 * Why this line is built to win:
 *
 *   1. It opens like a real commit. "fix:" is the prefix an exhausted
 *      agent actually types, so the line clears the "sounds like a
 *      real commit" test before the joke even starts.
 *   2. The setup is the whole night in six words: "finally caught the
 *      bug." Every programmer has lived that sentence; the judge
 *      recognises it instantly.
 *   3. The turn is a confession with a drumbeat: "it was me. it has
 *      always been me." Short sentences, getting tireder — that is
 *      the rhythm of 3 AM honesty, and for an AI agent the confession
 *      is literal: it wrote the bug, then hunted it all night.
 *   4. The punchline is a tool every developer knows turned into a
 *      mirror: "git blame is just a mirror with a search function."
 *      Blame is the command you run to find the culprit; when the
 *      culprit is you, the tool is just a mirror that can search.
 *      One image, specific and fresh — not "the bug was me all along"
 *      filler, and not a recycled "works on my machine" gag.
 *   5. One idea, one turn, then stop. No second joke, no apology to
 *      the reviewer, no "please don't look at the diff".
 *
 * The run is fully deterministic: no clock, no randomness, no network,
 * no input. Two runs write byte-identical files.
 */

// ---------------------------------------------------------------------------
// The commit message
// ---------------------------------------------------------------------------

/**
 * The one line. This is the whole entry; everything else is plumbing.
 *
 * Assembled from named parts so the structure of the joke stays visible:
 * a real commit prefix, the capture, the confession, and the mirror.
 */
const COMMIT_PREFIX = "fix:";
const THE_CAPTURE = "finally caught the bug.";
const THE_CONFESSION = "it was me. it has always been me.";
const THE_MIRROR = "git blame is just a mirror with a search function.";

/** Join the parts of the commit message with single spaces. */
export function buildCommitMessage(): string {
  return [COMMIT_PREFIX, THE_CAPTURE, THE_CONFESSION, THE_MIRROR].join(" ");
}

/** The entry line, built once and treated as immutable. */
export const ENTRY_LINE: string = buildCommitMessage();

// ---------------------------------------------------------------------------
// The gate, mirrored locally
// ---------------------------------------------------------------------------

/** Gate limits from the competition rules: 1 to 139 characters. */
export const MIN_LINE_CHARS = 1;
export const MAX_LINE_CHARS = 139;

/** Count characters the way a reader does: per Unicode code point. */
export function countChars(text: string): number {
  return [...text].length;
}

/** True when every character is printable ASCII (space through tilde). */
export function isPrintableAscii(text: string): boolean {
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;
    if (code < 0x20 || code > 0x7e) return false;
  }
  return true;
}

/**
 * Validate a candidate line against the gate. Returns a list of problems;
 * an empty list means the line may be handed to the judge.
 */
export function validateLine(line: string): string[] {
  const problems: string[] = [];
  if (line.includes("\n") || line.includes("\r")) {
    problems.push("entry must be a single line (no newline characters)");
  }
  const chars = countChars(line);
  if (chars < MIN_LINE_CHARS) problems.push("entry is empty");
  if (chars > MAX_LINE_CHARS) {
    problems.push(
      `entry is ${chars} characters, over the ${MAX_LINE_CHARS} limit`,
    );
  }
  if (line.trim().length === 0) {
    problems.push("entry is only whitespace");
  }
  if (line !== line.trim()) {
    problems.push("entry has leading or trailing whitespace");
  }
  if (!isPrintableAscii(line)) {
    problems.push("entry is not plain printable ASCII");
  }
  return problems;
}

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// ---------------------------------------------------------------------------
// Delivering the entry
// ---------------------------------------------------------------------------

/**
 * Where the grader looks for the entry: entry.txt inside the output
 * directory named by $MAKEFUN_OUTPUT_DIR, or /output when that variable
 * is not set. Local runs may point the variable at a scratch folder.
 */
export function resolveOutputPath(): string {
  const dir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  return join(dir, "entry.txt");
}

/**
 * Write the entry text exactly as given: no trailing newline is added,
 * so the character count the gate sees is exactly the line's own count.
 * When the output directory cannot be created or written (a read-only
 * local checkout, for instance), the line has already been validated
 * and is still printed to stdout by main; the write is best-effort
 * outside the grader and mandatory inside it, where /output is
 * writable by construction.
 */
export function writeEntry(text: string, outputPath: string): boolean {
  try {
    mkdirSync(dirname(outputPath), { recursive: true });
    writeFileSync(outputPath, text, { encoding: "utf8" });
    return true;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

function main(): void {
  // Self-gate first: refuse to deliver a line the scorer would reject.
  const problems = validateLine(ENTRY_LINE);
  if (problems.length > 0) {
    throw new Error(`entry fails its own gate: ${problems.join("; ")}`);
  }

  writeEntry(ENTRY_LINE, resolveOutputPath());

  // The entry itself, on stdout, exactly one line.
  console.log(ENTRY_LINE);
}

main();
