// Usage: node apply_html_live.js [path/to/server.js]
// Makes a single generated .html file open in the existing Live preview panel.
const fs = require("fs");
const file = process.argv[2] || "server.js";
let s = fs.readFileSync(file, "utf8");
if (s.includes("eclipseEmitHtmlArtifact")) { console.log("already applied"); process.exit(0); }

const FN = `// ECLIPSEVEX HTML LIVE: a single generated web page opens in the existing Live preview panel.
function eclipseEmitHtmlArtifact(written, generatedArtifacts, sendEvent) {
  try {
    if (!/\\.html?$/i.test(written)) return null;
    const fs = require("fs");
    const crypto = require("crypto");
    const dir = path.dirname(written);
    // Projects with an index.html are bundled by the project preview code instead.
    if (path.basename(written).toLowerCase() === "index.html" || fs.existsSync(path.join(dir, "index.html"))) return null;
    const html = eclipseGuardHtml(fs.readFileSync(written, "utf8"));
    if (Buffer.byteLength(html, "utf8") > 200000) return null;
    const tm = html.match(/<title>([^<]*)<\\/title>/i);
    const artifact = {
      id: crypto.createHash("md5").update(written).digest("hex"),
      title: ((tm && tm[1].trim()) || path.basename(written)).slice(0, 160),
      kind: "html",
      html,
      mimeType: "text/html"
    };
    const i = generatedArtifacts.findIndex((item) => item.id === artifact.id);
    if (i >= 0) generatedArtifacts[i] = artifact; else generatedArtifacts.push(artifact);
    sendEvent({ type: "artifact", ...artifact });
    console.log("[HTML_LIVE]", path.basename(written), Buffer.byteLength(html, "utf8"), "bytes");
    return artifact.id;
  } catch (err) { console.log("[HTML_LIVE] error:", err && err.message); return null; }
}
`;

const steps = [
  [/const send = \(relPath\) => \{/g, () => "let liveId = eclipseEmitHtmlArtifact(written, generatedArtifacts, sendEvent);\n    const send = (relPath) => {"],
  [/mimeType: mimeOf\(relPath\) \}\);/g, () => "mimeType: mimeOf(relPath), artifactId: relPath === rel ? liveId : null });"],
  [/\/\/ ECLIPSEVEX FILE CARDS:/g, (m) => FN + "\n" + m]
];
for (const [re, fn] of steps) {
  const n = (s.match(re) || []).length;
  if (n !== 1) { console.log("anchor found " + n + " times, expected 1:", String(re)); process.exit(1); }
  s = s.replace(re, fn);
}
fs.copyFileSync(file, file + ".bak-htmllive");
fs.writeFileSync(file, s);
const r = require("child_process").spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
if (r.status !== 0) { fs.copyFileSync(file + ".bak-htmllive", file); console.log("syntax error, backup restored\n" + r.stderr); process.exit(1); }
console.log("patched OK. Restart the backend.");
