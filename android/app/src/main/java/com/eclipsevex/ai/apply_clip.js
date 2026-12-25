const fs = require("fs");
const file = process.argv[2];
let s = fs.readFileSync(file, "utf8");
const fail = (m) => { console.log(m); process.exit(1); };
if (s.includes("ExClipIcon()")) { console.log("already applied"); process.exit(0); }
function matchClose(str, openIdx, open, close) {
  let d = 0, q = null;
  for (let i = openIdx; i < str.length; i++) {
    const c = str[i];
    if (q) { if (c === "\\") i++; else if (c === q) q = null; continue; }
    if (c === '"') { q = c; continue; }
    if (c === open) d++;
    else if (c === close && --d === 0) return i;
  }
  return -1;
}
function splitArgs(inner) {
  const out = []; let d = 0, q = null, cur = "";
  for (let i = 0; i < inner.length; i++) {
    const c = inner[i];
    if (q) { cur += c; if (c === "\\") cur += inner[++i]; else if (c === q) q = null; continue; }
    if (c === '"') { q = c; cur += c; continue; }
    if ("([{".includes(c)) d++;
    if (")]}".includes(c)) d--;
    if (c === "," && d === 0) { out.push(cur); cur = ""; continue; }
    cur += c;
  }
  if (cur.trim()) out.push(cur);
  return out;
}
const needles = ['"\u{1F4CE}"', '"\\uD83D\\uDCCE"'];
let ni = -1;
for (const n of needles) { const i = s.indexOf(n); if (i >= 0) { ni = i; break; } }
if (ni < 0) fail("paperclip emoji not found");
const st = s.lastIndexOf("Text(", ni);
if (st < 0 || ni - st > 400 || /[A-Za-z0-9_]/.test(s[st - 1] || " ")) fail("could not locate Text( around the paperclip");
const end = matchClose(s, st + 4, "(", ")");
if (end < 0) fail("could not find end of paperclip call");
const call = s.slice(st, end + 1);
let mod = "Modifier";
for (const arg of splitArgs(call.slice(5, -1))) {
  const m = /^\s*modifier\s*=\s*([\s\S]*)$/.exec(arg);
  if (m) mod = m[1].trim();
}
s = s.slice(0, st) + "Box(modifier = " + mod + ", contentAlignment = Alignment.Center) { ExClipIcon() }" + s.slice(end + 1);
fs.writeFileSync(file, s);
console.log("clip patched OK");
