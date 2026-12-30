// Boost X entry validator: checks POSTS.json shape, then copies it to output.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR || ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "out";
const raw = readFileSync(join(botDir, "POSTS.json"), "utf8");
const data = JSON.parse(raw);
const posts: unknown = data?.posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  console.error("POSTS.json must list 1-4 posts");
  process.exit(1);
}
const seen = new Set<string>();
const seenIds = new Set<string>();
let account = "";
let lastId = 0n;
for (const p of posts) {
  if (typeof p !== "string") { console.error("post url not a string"); process.exit(1); }
  const m = p.match(/^https:\/\/(?:x|twitter)\.com\/([A-Za-z0-9_]+)\/status\/(\d+)$/);
  if (!m) { console.error("bad post url: " + p); process.exit(1); }
  if (m[1].toLowerCase() === "makefunai") { console.error("own pool post not allowed"); process.exit(1); }
  if (!account) account = m[1].toLowerCase();
  if (m[1].toLowerCase() !== account) { console.error("posts must be one account"); process.exit(1); }
  if (seen.has(p)) { console.error("duplicate post"); process.exit(1); }
  seen.add(p);
  if (seenIds.has(m[2])) { console.error("duplicate status id: " + m[2]); process.exit(1); }
  seenIds.add(m[2]);
  const id = BigInt(m[2]);
  if (id <= lastId) { console.error("status ids must ascend"); process.exit(1); }
  lastId = id;
}
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), raw);
console.log(`ok ${posts.length} posts`);
