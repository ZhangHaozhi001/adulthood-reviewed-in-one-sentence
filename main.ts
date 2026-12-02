import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

// The review: one sentence in the voice of an online store review of
// being an adult. The setup is the classic five-star opener, the payoff
// is the gap between the grown-up milestone (a mortgage) and the
// household skill nobody ever teaches you (folding a fitted sheet).
const ENTRY =
  "Great product, terrible instructions; somehow I own a mortgage and still can't fold a fitted sheet.";

// The gate: /output/entry.txt must be UTF-8 text of 1 to 160 characters,
// a single line, not only white space. The brief adds: at most 25 words,
// plain text, no links. assertGate enforces all of it, plus printable
// ASCII — which is what makes the character count and the byte count
// agree, and bytes are the tie-break when two entries tie on win rate.
const GATE_MIN = 1;
const GATE_MAX = 160;
const WORD_MAX = 25;

function assertGate(text: string): void {
  if (text.length < GATE_MIN || text.length > GATE_MAX) {
    throw new Error(
      `entry length ${text.length} outside gate ${GATE_MIN}-${GATE_MAX}`,
    );
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  if (!/^[\x20-\x7E]+$/.test(text)) {
    throw new Error("entry must be printable ASCII");
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (text !== text.trim()) {
    throw new Error("entry must not carry leading or trailing whitespace");
  }
  const words = text.split(/\s+/).length;
  if (words > WORD_MAX) {
    throw new Error(`entry has ${words} words, over the ${WORD_MAX} cap`);
  }
}

function main(): void {
  assertGate(ENTRY);
  const byteLength = new TextEncoder().encode(ENTRY).length;
  if (byteLength !== ENTRY.length) {
    throw new Error(
      `entry byte length ${byteLength} does not match character length ${ENTRY.length}`,
    );
  }
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, ENTRY, "utf8");
  // Read the file back and compare byte for byte: what the judge reads
  // must be exactly the review, with no trailing newline sneaking in.
  const written = readFileSync(outPath, "utf8");
  if (written !== ENTRY) {
    throw new Error("entry.txt on disk does not match the review");
  }
  console.log(
    `wrote entry.txt (${ENTRY.length} chars, ${byteLength} bytes, ${ENTRY.split(/\s+/).length} words)`,
  );
}

main();
