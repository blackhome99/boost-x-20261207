import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const postsPath = join(here, "POSTS.json");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const raw = readFileSync(postsPath);
let data: unknown;
try {
  data = JSON.parse(raw.toString("utf-8"));
} catch {
  console.error("POSTS.json is not valid JSON");
  process.exit(1);
}
if (
  typeof data !== "object" ||
  data === null ||
  !Array.isArray((data as { posts?: unknown }).posts)
) {
  console.error("POSTS.json must be an object with a posts array");
  process.exit(1);
}
const posts = (data as { posts: unknown[] }).posts;
if (posts.length < 1 || posts.length > 4) {
  console.error("posts must contain 1 to 4 entries");
  process.exit(1);
}
for (const post of posts) {
  if (typeof post !== "string" || post.length === 0) {
    console.error("every post must be a non-empty string URL");
    process.exit(1);
  }
}
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), raw);
const back = readFileSync(join(outDir, "POSTS.json"));
if (!back.equals(raw)) {
  console.error("verification failed: output differs from POSTS.json");
  process.exit(1);
}
console.log(`Wrote ${posts.length} post(s) to ${join(outDir, "POSTS.json")}`);
