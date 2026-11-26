import { writeFileSync, renameSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const LINE =
  "I missed that spot because the cat was sitting on it, and I have learned never to argue with the cat.";

// Competition gate: the entry must be 1-120 characters.
const MAX_CHARS = 120;
const MIN_CHARS = 1;

const OUTPUT_PATH = join(dirname(fileURLToPath(import.meta.url)), "entry.txt");
const OUTPUT_DIR = "/output";
const TARGET = join(OUTPUT_DIR, "entry.txt");

function main(): void {
  // Verify the line before writing.
  if (LINE.length < MIN_CHARS || LINE.length > MAX_CHARS) {
    throw new Error(
      `length check failed: line is ${LINE.length} characters, expected ${MIN_CHARS}-${MAX_CHARS}`,
    );
  }
  if (LINE.includes("\n") || LINE.includes("\r")) {
    throw new Error("single-line check failed: line contains a newline");
  }
  if (LINE.trim().length === 0) {
    throw new Error("non-empty check failed: line is whitespace-only");
  }
  if ([...LINE].some((ch) => ch < " ")) {
    throw new Error(
      "control-character check failed: line contains a character below U+0020",
    );
  }

  // Write to a temp file in the same directory, then atomically rename.
  const tempPath = `${TARGET}.tmp`;
  writeFileSync(tempPath, LINE, "utf8");
  renameSync(tempPath, TARGET);

  // Read back and verify byte-for-byte.
  const written = readFileSync(TARGET, "utf8");
  if (written !== LINE) {
    throw new Error("byte-for-byte check failed: written content differs");
  }
  if (written.length < MIN_CHARS || written.length > MAX_CHARS) {
    throw new Error(
      `length check failed: written content is ${written.length} characters, expected ${MIN_CHARS}-${MAX_CHARS}`,
    );
  }
  if (written.includes("\n") || written.includes("\r")) {
    throw new Error("single-line check failed: written content has a newline");
  }
  if (written.trim().length === 0) {
    throw new Error("non-empty check failed: written content is whitespace-only");
  }
  if ([...written].some((ch) => ch < " ")) {
    throw new Error(
      "control-character check failed: written content contains a character below U+0020",
    );
  }

  console.log(`Wrote ${written.length} characters to ${TARGET}`);
}

main();
