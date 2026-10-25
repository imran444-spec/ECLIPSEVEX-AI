// Usage: node apply_card_icons.js [path/to/MainActivity.kt]
// File cards: typed colored badge, type label, icon-only buttons (maximize, share, download).
const fs = require("fs");
const file = process.argv[2] || "MainActivity.kt";
let s = fs.readFileSync(file, "utf8");
if (s.includes("eclipseTypeColor")) { console.log("already applied"); process.exit(0); }
const bal = (t, a, b) => t.split(a).length - t.split(b).length;
const before = [bal(s, "{", "}"), bal(s, "(", ")")];
const fail = (m) => { console.log(m); process.exit(1); };
const count = (re) => (s.match(new RegExp(re.source, "g")) || []).length;

// 1) maximize / minimize glyphs, inserted inside EclipseGlyph only
const gf = s.indexOf("private fun EclipseGlyph(");
if (gf < 0) fail("EclipseGlyph not found");
const cm = /"close" -> \{\s*seg\(6f, 6f, 18f, 18f\)/.exec(s.slice(gf));
if (!cm) fail("'close' case not found inside EclipseGlyph");
const at = gf + cm.index;
s = s.slice(0, at) + [
  '"maximize" -> {',
  '    seg(15f, 3f, 21f, 3f); seg(21f, 3f, 21f, 9f); seg(21f, 3f, 14f, 10f)',
  '    seg(9f, 21f, 3f, 21f); seg(3f, 21f, 3f, 15f); seg(3f, 21f, 10f, 14f)',
  '}',
  '"minimize" -> {',
  '    seg(4f, 14f, 10f, 14f); seg(10f, 14f, 10f, 20f); seg(10f, 14f, 3f, 21f)',
  '    seg(20f, 10f, 14f, 10f); seg(14f, 10f, 14f, 4f); seg(14f, 10f, 21f, 3f)',
  '}',
  ''].join("\n") + s.slice(at);

// 2) type color + label helpers
const glyphRe = /@Composable\s*\n\s*private fun EclipseGlyph\(/;
if (count(glyphRe) !== 1) fail("EclipseGlyph declaration found " + count(glyphRe) + " times, expected 1");
const HELPERS = [
  'private fun eclipseTypeColor(ext: String): Color = when (ext.lowercase()) {',
  '    "md", "markdown" -> Color(0xFF2563EB)',
  '    "csv" -> Color(0xFF16A34A)',
  '    "json" -> Color(0xFFD97706)',
  '    "html", "htm" -> Color(0xFFEA580C)',
  '    "py" -> Color(0xFF0891B2)',
  '    "js", "mjs" -> Color(0xFFCA8A04)',
  '    "css" -> Color(0xFF0284C7)',
  '    "xml" -> Color(0xFFBE185D)',
  '    "zip" -> Color(0xFF0F766E)',
  '    "log" -> Color(0xFF64748B)',
  '    else -> Color(0xFF7C3AED)',
  '}',
  '',
  'private fun eclipseTypeLabel(ext: String): String = when (ext.lowercase()) {',
  '    "txt", "text" -> "Plain text"',
  '    "md", "markdown" -> "Markdown document"',
  '    "csv" -> "Spreadsheet data"',
  '    "json" -> "JSON data"',
  '    "html", "htm" -> "Web page"',
  '    "py" -> "Python code"',
  '    "js", "mjs" -> "JavaScript code"',
  '    "css" -> "Stylesheet"',
  '    "xml" -> "XML data"',
  '    "zip" -> "Archive"',
  '    "log" -> "Log file"',
  '    else -> "Generated file"',
  '}',
  '', ''].join("\n");
s = s.replace(glyphRe, (m) => HELPERS + m);

// 3) Open button: text -> maximize icon
const openTxt = /Text\(\s*text = "Open",\s*color = EclipseText,\s*fontSize = 12\.sp\s*\)/;
if (count(openTxt) !== 1) fail("Open button text found " + count(openTxt) + " times, expected 1");
s = s.replace(openTxt, 'EclipseGlyph("maximize", EclipseText, 22.dp)');

// 4) the file card itself
const call = "EclipseOpenButton(uri = uri, name = name, mimeType = mimeType)";
if (s.split(call).length !== 2) fail("file card call found " + (s.split(call).length - 1) + " times, expected 1");
const idx = s.indexOf(call), a = Math.max(0, idx - 3500), z = idx + 9000;
let pre = s.slice(a, idx), post = s.slice(idx, z);
const warn = (m) => console.log("warning: " + m);
const c1 = /(text = extension\.take\(4\),\s*color = )EclipsePink/;
c1.test(pre) ? (pre = pre.replace(c1, "$1eclipseTypeColor(extension)")) : warn("badge color not changed");
const c2 = /text = "Generated file"/;
c2.test(pre) ? (pre = pre.replace(c2, "text = eclipseTypeLabel(extension)")) : warn("type label not changed");
const sh = /Text\(\s*text = "Share",\s*color = EclipsePink,\s*fontSize = 12\.sp\s*\)/;
sh.test(post) ? (post = post.replace(sh, 'EclipseGlyph("share", EclipsePink, 20.dp)')) : warn("Share text not changed");
const sv = /Text\(\s*text = "Save",[^)]*\)/;
sv.test(post) ? (post = post.replace(sv, 'EclipseGlyph("download", EclipsePink, 20.dp)')) : warn("Save text not changed");
s = s.slice(0, a) + pre + post + s.slice(z);

const after = [bal(s, "{", "}"), bal(s, "(", ")")];
if (after[0] !== before[0] || after[1] !== before[1]) fail("bracket balance changed, nothing written");
fs.copyFileSync(file, file + ".bak-icons");
fs.writeFileSync(file, s);
console.log("patched OK. Backup: " + file + ".bak-icons. Rebuild the app.");
