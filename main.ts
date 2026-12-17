// JSON Cleanup Sprint: entry.txt holds the solution program itself.
// First record per id wins (Map.has before set), ids sort numerically
// (direct < comparison, safe for negative and large safe integers),
// every field preserved because records pass through untouched.
// Empty input yields "[]"; later duplicates with different data are dropped.
import { existsSync, mkdirSync, writeFileSync, accessSync, constants } from "node:fs";
import { join } from "node:path";

const program = `const fs = require("node:fs");

const records = JSON.parse(fs.readFileSync(0, "utf8"));
const firstById = new Map();
for (const record of records) {
  if (!firstById.has(record.id)) firstById.set(record.id, record);
}
const cleaned = [...firstById.values()].sort((a, b) => (a.id < b.id ? -1 : 1));
process.stdout.write(JSON.stringify(cleaned));
`;

if (program.length < 1 || program.length > 1000) {
  throw new Error(`entry program must be 1-1000 chars, got ${program.length}`);
}

function resolveOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv) return fromEnv;
  if (existsSync("/output")) {
    try {
      accessSync("/output", constants.W_OK);
      return "/output";
    } catch {
      // fall through to local output
    }
  }
  return join(process.cwd(), "output");
}

const outDir = resolveOutputDir();
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), program, "utf8");
console.log(`wrote ${program.length}-char program to ${join(outDir, "entry.txt")}`);
