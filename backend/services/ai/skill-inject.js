const fs = require("fs");
const path = require("path");
const os = require("os");

const ROOTS = [
  path.join(__dirname, "..", "..", ".openjarvis-workers"),
  path.join(os.homedir(), ".openjarvis", "skills"),
];
let cache = { at: 0, skills: new Map() };

function walk(dir, depth, out) {
  if (depth > 5) return;
  let ents;
  try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const e of ents) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name !== "node_modules" && e.name !== ".git") walk(full, depth + 1, out);
    } else if (e.name === "SKILL.md" && full.includes(path.sep + "skills" + path.sep)) {
      out.push(full);
    }
  }
}

function loadIndex() {
  if (Date.now() - cache.at < 60000) return cache.skills;
  const files = [];
  for (const r of ROOTS) walk(r, 0, files);
  const m = new Map();
  for (const f of files) {
    try {
      const raw = fs.readFileSync(f, "utf8");
      const fm = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
      const nm = fm && fm[1].match(/^name:\s*["']?([^"'\r\n]+?)["']?\s*$/m);
      const name = (nm ? nm[1] : path.basename(path.dirname(f))).trim().toLowerCase();
      if (!m.has(name)) m.set(name, { file: f, body: fm ? raw.slice(fm[0].length) : raw });
    } catch {}
  }
  cache = { at: Date.now(), skills: m };
  return m;
}

const sticky = new Map();
function injectSkill(message, convId) {
  try {
    if (typeof message !== "string") return message;
    if (message.includes("[SKILL INSTRUCTIONS")) return message;
    if (/\b(stop|exit|cancel)\s+(the\s+)?skill\b/i.test(message)) {
      if (convId) sticky.delete(convId);
      return message;
    }
    const idx = loadIndex();
    const lower = message.toLowerCase();
    let hit = null;
    if (/skill/i.test(message)) {
      for (const [name] of idx) {
        const esc = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        if (new RegExp("(^|[^a-z0-9-])" + esc + "($|[^a-z0-9-])").test(lower)) { hit = name; break; }
      }
    }
    if (!hit && convId) {
      const st = sticky.get(convId);
      if (st && Date.now() - st.at < 20 * 60 * 1000 && idx.has(st.name)) hit = st.name;
    }
    if (!hit) return message;
    if (convId) sticky.set(convId, { name: hit, at: Date.now() });
    console.log("[SKILL_INJECT]", hit, convId ? "(conv)" : "");
    return (
      "[SKILL INSTRUCTIONS: " + hit + "]\n" +
      idx.get(hit).body.slice(0, 12000) +
      "\n[END SKILL]\nFollow the skill instructions above to fulfil the user's request. " +
      "Do not call skill_manage for this skill.\n\nUser request: " + message
    );
  } catch (e) {
    console.log("[SKILL_INJECT] error:", e.message);
  }
  return message;
}
module.exports = { injectSkill };
