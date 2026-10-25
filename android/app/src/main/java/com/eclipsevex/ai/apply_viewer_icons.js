// Usage: node apply_viewer_icons.js [path/to/MainActivity.kt]
// File viewer dialog: icon-only header and the typed viewer (asset eclipse_file_viewer.html).
const fs = require("fs");
const file = process.argv[2] || "MainActivity.kt";
let s = fs.readFileSync(file, "utf8");
const fail = (m) => { console.log(m); process.exit(1); };
if (s.includes("eclipseTypedViewerHtml")) { console.log("already applied"); process.exit(0); }
if (!s.includes("fun eclipseTypeColor")) fail("Run apply_card_icons.js first.");
const bal = (t, a, b) => t.split(a).length - t.split(b).length;
const before = [bal(s, "{", "}"), bal(s, "(", ")")];

const d = s.indexOf("private fun EclipseFileViewerDialog(");
if (d < 0 || s.indexOf("private fun EclipseFileViewerDialog(", d + 1) >= 0) fail("EclipseFileViewerDialog not found exactly once");
let win = s.slice(d, d + 8000);
const one = (re, rep, what) => {
  const n = (win.match(new RegExp(re.source, "g")) || []).length;
  if (n !== 1) fail(what + " found " + n + " times in the dialog, expected 1");
  win = win.replace(re, rep);
};
one(/val html = remember\(text, ext\) \{\s*eclipseFileViewerHtml\(ext, text\)\s*\}/,
    "val html = remember(text, ext, name) { eclipseTypedViewerHtml(context, name, ext, text) }", "html line");
one(/val label = when \(ext\) \{[^}]*\}/, "val label = eclipseTypeLabel(ext)", "label block");
one(/(text = ext\.take\(4\)\.uppercase\(\),\s*color = )EclipsePink/, "$1eclipseTypeColor(ext)", "badge color");
one(/\{\s*Text\(text = "Copy", fontSize = 12\.sp\)\s*\}/, '{ EclipseGlyph("copy", EclipseText, 20.dp) }', "Copy button");
one(/\{\s*Text\(text = "Share", fontSize = 12\.sp\)\s*\}/, '{ EclipseGlyph("share", EclipseText, 20.dp) }', "Share button");
one(/\{\s*Text\(text = "Close", fontSize = 12\.sp\)\s*\}/, '{ EclipseGlyph("minimize", EclipseText, 22.dp) }', "Close button");
s = s.slice(0, d) + win + s.slice(d + 8000);

const HELPER = [
  "private fun eclipseTypedViewerHtml(context: android.content.Context, name: String, ext: String, text: String): String {",
  "    return try {",
  '        val tpl = context.assets.open("eclipse_file_viewer.html").bufferedReader().use { it.readText() }',
  "        val data = org.json.JSONObject()",
  '            .put("name", name)',
  '            .put("ext", ext)',
  '            .put("text", text)',
  "            .toString()",
  '            .replace("</", "<\\\\/")',
  '        tpl.replace("__ECLIPSE_FILE_JSON__", data)',
  "    } catch (_: Exception) {",
  "        eclipseFileViewerHtml(ext, text)",
  "    }",
  "}", "", ""].join("\n");
let at = s.indexOf("private fun EclipseFileViewerDialog(");
const head = s.slice(0, at).replace(/\s+$/, "");
if (head.endsWith("@Composable")) at = head.length - "@Composable".length;
s = s.slice(0, at) + HELPER + s.slice(at);

const after = [bal(s, "{", "}"), bal(s, "(", ")")];
if (after[0] !== before[0] || after[1] !== before[1]) fail("bracket balance changed, nothing written");
fs.copyFileSync(file, file + ".bak-viewer");
fs.writeFileSync(file, s);
console.log("patched OK. Backup: " + file + ".bak-viewer. Rebuild the app.");
