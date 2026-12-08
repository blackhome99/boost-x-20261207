import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The repository root is the directory holding this entrypoint.
const repoRoot = dirname(fileURLToPath(import.meta.url));
const postsPath = join(repoRoot, "POSTS.json");

// The grader hands the output directory over in MAKEFUN_OUTPUT_DIR;
// fall back to the shared /output mount when it is not set.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outputPath = join(outputDir, "POSTS.json");

// Read and sanity-check the post list before copying anything.
const raw = readFileSync(postsPath);
const parsed = JSON.parse(raw.toString("utf8"));
if (!parsed || !Array.isArray(parsed.posts)) {
  throw new Error("POSTS.json must hold an object with a posts array");
}
if (parsed.posts.length < 1 || parsed.posts.length > 4) {
  throw new Error("POSTS.json must name between 1 and 4 posts");
}
for (const entry of parsed.posts) {
  if (typeof entry !== "string" || entry.length === 0) {
    throw new Error("every entry in POSTS.json must be a non-empty address");
  }
}

// Copy the file byte for byte so both runs write identical bytes.
mkdirSync(outputDir, { recursive: true });
copyFileSync(postsPath, outputPath);

// Read the copy back and prove it matches the source byte for byte.
const written = readFileSync(outputPath);
if (!written.equals(raw)) {
  throw new Error("the copy in the output directory does not match POSTS.json");
}

console.log(`Wrote ${parsed.posts.length} post(s) to ${outputPath}`);
