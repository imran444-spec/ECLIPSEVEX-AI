// Usage: node apply_dots_only.js [path/to/MainActivity.kt]
// The "thinking" row shows only the orbiting dots: no label, no timer.
const fs = require("fs");
const file = process.argv[2] || "MainActivity.kt";
let s = fs.readFileSync(file, "utf8");
const fail = (m) => { console.log(m); process.exit(1); };
if (s.includes("ECLIPSE_DOTS_ONLY")) { console.log("already applied"); process.exit(0); }
const bal = (t, a, b) => t.split(a).length - t.split(b).length;
const before = [bal(s, "{", "}"), bal(s, "(", ")")];
const count = (re) => (s.match(new RegExp(re.source, "g")) || []).length;

const r1 = /!realTool -> message\.text\.ifBlank \{ "Working\u2026" \}/;
const r2 = /val timeText: String\? = when \{\s*running ->/;
if (count(r1) !== 1) fail("label line found " + count(r1) + " times, expected 1");
if (count(r2) !== 1) fail("timeText line found " + count(r2) + " times, expected 1");

s = s.replace(r1, () =>
  '!realTool -> if (running && message.processId == "thinking") "" else message.text.ifBlank { "Working\u2026" } // ECLIPSE_DOTS_ONLY');
s = s.replace(r2, () =>
  'val timeText: String? = when {\n        !realTool && running && message.processId == "thinking" -> null\n        running ->');

const after = [bal(s, "{", "}"), bal(s, "(", ")")];
if (after[0] !== before[0] || after[1] !== before[1]) fail("bracket balance changed, nothing written");
const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
fs.copyFileSync(file, file + ".bak-dots-" + stamp);
fs.writeFileSync(file, s);
console.log("patched OK. Backup: " + file + ".bak-dots-" + stamp);
