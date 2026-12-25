// Usage: node apply_code_colors.js [MainActivity.kt] [EclipseCodeColors.kt.txt]
// Replaces the one-colour code stub with a real syntax highlighter and passes the language to it.
const fs = require("fs");
const file = process.argv[2] || "MainActivity.kt";
const snipFile = process.argv[3] || "EclipseCodeColors.kt.txt";
let s = fs.readFileSync(file, "utf8");
const snip = fs.readFileSync(snipFile, "utf8").replace(/\s+$/, "") + "\n";
const fail = (m) => { console.log(m); process.exit(1); };
if (s.includes("ECLIPSE_CODE_COLORS")) { console.log("already applied"); process.exit(0); }
if (/\b(EclipseCode(Plain|Keyword|String|Comment|Number|Function|Type|Constant|Variable|Keywords|Constants|Types)|EclipseSqlKeywords|EclipseHashLangs|EclipsePlainLangs|EclipseSpan|eclipseAtCommandStart)\b/.test(s)) fail("name clash: one of the new names already exists in the file");
const strip = (t) => t
  .replace(/'(?:\\.|[^'\\\n])'/g, "")
  .replace(/"(?:\\.|[^"\\\n])*"/g, "");
const bal = (t, a, b) => t.split(a).length - t.split(b).length;
const flat = (t) => { const u = strip(t); return [bal(u, "{", "}"), bal(u, "(", ")")]; };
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
const sig = "private fun eclipseHighlightedCode(";
const a = s.indexOf(sig);
if (a < 0 || s.indexOf(sig, a + 1) >= 0) fail("eclipseHighlightedCode not found exactly once");
const pe = matchClose(s, s.indexOf("(", a), "(", ")");
const bo = pe < 0 ? -1 : s.indexOf("{", pe);
const be = bo < 0 ? -1 : matchClose(s, bo, "{", "}");
if (be < 0) fail("could not find the end of eclipseHighlightedCode");
const oldFn = s.slice(a, be + 1);
if (oldFn.length > 1500) fail("old function looks too long (" + oldFn.length + " chars), not replacing");
const fo = flat(oldFn), fn2 = flat(snip);
if (fo[0] !== 0 || fo[1] !== 0) fail("old function is not balanced: " + fo);
if (fn2[0] !== 0 || fn2[1] !== 0) fail("new code is not balanced: " + fn2);
s = s.slice(0, a) + snip.trimEnd() + s.slice(be + 1);

const call = "text = eclipseHighlightedCode(code),";
const cnt = s.split(call).length - 1;
if (cnt !== 1) fail("call site found " + cnt + " times, expected 1");
const ci = s.indexOf(call);
const lv = s.lastIndexOf("val language =", ci);
if (lv < 0 || ci - lv > 8000) fail("variable 'language' not found before the call");
s = s.replace(call, () => "text = eclipseHighlightedCode(code, language),");

const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
fs.copyFileSync(file, file + ".bak-colors-" + stamp);
fs.writeFileSync(file, s);
console.log("patched OK. Backup: " + file + ".bak-colors-" + stamp);
