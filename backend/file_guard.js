"use strict";
// ECLIPSEVEX file guard: a written file must hold real content, never a chat status line.
const path = require("path");

const EXT = "txt|md|csv|json|html?|css|m?js|py|xml|log|ya?ml|sh|kt|sql|zip";
const NAME_RE = new RegExp("[\\w.\\-]+\\.(?:" + EXT + ")\\b", "i");

const HINT = {
  txt: "plain text", md: "Markdown", csv: "CSV with a header row", json: "valid JSON only",
  html: "one complete HTML document", htm: "one complete HTML document", css: "CSS", js: "JavaScript",
  mjs: "JavaScript", py: "Python", xml: "well-formed XML", log: "log lines", yaml: "YAML", yml: "YAML",
  sh: "shell script", kt: "Kotlin", sql: "SQL"
};

function fileNameFrom(text) {
  const m = String(text || "").match(NAME_RE);
  return m ? m[0] : null;
}

function plain(t) {
  return String(t || "").replace(/\*\*|__|`/g, "").replace(/^[\s#>*_"'\-\u2013\u2022]+/, "").replace(/\s+/g, " ").trim();
}

function looksLikeStatus(text, name) {
  const raw = String(text || "").trim();
  const t = plain(raw);
  if (!t) return true;
  if (raw.split("\n").filter(Boolean).length > 3 || t.length > 240) return false;
  const verbs = /\b(saved|sent|created|updated|written|wrote|generated|ready|attached|stored)\b/i;
  const opener = /^(i have|i've|i had|i will|i'll|here is|here's|sure|done|okay|ok|your file|the file|file )/i;
  const named = name && t.toLowerCase().includes(String(name).toLowerCase());
  return (opener.test(t) && verbs.test(t)) || (named && verbs.test(t));
}

function clean(raw) {
  let t = String(raw || "").replace(/\r\n/g, "\n").trim();
  const f = t.match(/^```[\w+-]*\n([\s\S]*?)\n```$/);
  if (f) t = f[1];
  return t.replace(/^here(?:'s| is)[^\n]*:\n+/i, "").trim();
}

function validate(content, name) {
  const ext = path.extname(name).slice(1).toLowerCase();
  const t = String(content || "").trim();
  if (!t) return { ok: false, reason: "empty" };
  if (looksLikeStatus(t, name)) return { ok: false, reason: "status-message" };
  if (ext === "json") { try { JSON.parse(t); } catch { return { ok: false, reason: "invalid-json" }; } }
  else if (ext === "csv" && !/[,;\t]/.test(t.split("\n")[0])) return { ok: false, reason: "csv-no-delimiter" };
  else if (/^html?$/.test(ext) && !/<\w+/.test(t)) return { ok: false, reason: "html-no-tags" };
  else if (ext === "xml" && !/^<[\s\S]*>$/.test(t)) return { ok: false, reason: "xml-invalid" };
  return { ok: true };
}

function buildMessages(name, request, source, attempt) {
  const ext = path.extname(name).slice(1).toLowerCase();
  const system =
    'You write files. Reply with ONLY the complete raw content of the file "' + name + '" (' + (HINT[ext] || "text") + "). " +
    "No greeting, no explanation, no code fences, and never a sentence about saving or sending. " +
    "The first character of your reply is the first character of the file." +
    (attempt > 0 ? " Your previous reply was rejected because it was a status message, not file content." : "");
  const user = (source ? "Source material:\n" + source + "\n\n" : "") + "Request: " + request + "\nFile: " + name;
  return [{ role: "system", content: system }, { role: "user", content: user }];
}

// generate(messages) -> Promise<string>: inject your existing model call.
async function ensureRealContent({ absPath, request, source, generate, fs }) {
  fs = fs || require("fs");
  const name = path.basename(absPath);
  let current = "";
  try { current = fs.readFileSync(absPath, "utf8"); } catch {}
  if (validate(clean(current), name).ok) return { ok: true, regenerated: false };
  for (let attempt = 0; attempt < 2; attempt++) {
    const out = clean(await generate(buildMessages(name, request, source, attempt)));
    if (validate(out, name).ok) { fs.writeFileSync(absPath, out + "\n", "utf8"); return { ok: true, regenerated: true }; }
  }
  return { ok: false, regenerated: false };
}

module.exports = { fileNameFrom, looksLikeStatus, clean, validate, buildMessages, ensureRealContent };
