#!/usr/bin/env node
/* Update task checkboxes in shabbat-clock-tasks.md.
 *
 *   node scripts/tasks.js M3.1.1=x M3.1.4=~ M3.2.1=" "
 *
 * x = done, ~ = in progress, space = not started. Only the checkbox changes.
 */
const fs = require("fs");
const path = require("path");

const file = path.join(__dirname, "..", "..", "shabbat-clock-tasks.md");
const wanted = new Map();
for (const arg of process.argv.slice(2)) {
  const [id, mark] = arg.split("=");
  if (!id || mark === undefined || !["x", "~", " "].includes(mark)) {
    console.error(`Bad argument: ${arg} (use ID=x, ID=~ or ID=" ")`);
    process.exit(1);
  }
  wanted.set(id, mark);
}

const lines = fs.readFileSync(file, "utf8").split("\n");
const seen = new Set();
const out = lines.map((line) => {
  const m = /^- \[([ x~])\] (M[0-9א-ת]+(?:\.[0-9א-ת]+)+) /.exec(line);
  if (m && wanted.has(m[2])) {
    seen.add(m[2]);
    return line.replace(/^- \[[ x~]\]/, `- [${wanted.get(m[2])}]`);
  }
  return line;
});
for (const id of wanted.keys()) {
  if (!seen.has(id)) console.warn(`Not found: ${id}`);
}
fs.writeFileSync(file, out.join("\n"));
console.log(`Updated ${seen.size} task(s).`);
