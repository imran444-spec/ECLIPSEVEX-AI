const { spawn } = require("child_process");
const crypto = require("crypto");
const fs = require("fs");
const os = require("os");
const path = require("path");

const CMD_TOKEN = crypto.randomBytes(16).toString("hex");
process.env.ECLIPSE_CMD_TOKEN = CMD_TOKEN;
try { fs.writeFileSync(path.join(os.homedir(), ".eclipsevex-cmd-token"), CMD_TOKEN, { mode: 0o600 }); fs.chmodSync(path.join(os.homedir(), ".eclipsevex-cmd-token"), 0o600); } catch {}
const APPROVE_FILE = path.join(os.homedir(), ".eclipsevex-approve-token");
let APPROVE_TOKEN = "";
try { APPROVE_TOKEN = fs.readFileSync(APPROVE_FILE, "utf8").trim(); } catch {}
if (!APPROVE_TOKEN) {
  APPROVE_TOKEN = crypto.randomBytes(16).toString("hex");
  fs.writeFileSync(APPROVE_FILE, APPROVE_TOKEN, { mode: 0o600 });
}

const SAFE_BIN = new Set(["ls", "pwd", "cat", "head", "tail", "wc", "echo", "date", "whoami", "grep"]);
function isSafe(cmd) {
  if (/[;&|<>`$(){}\\\n\r"'*?!#~]/.test(cmd)) return false;
  const t = cmd.trim().split(/\s+/);
  if (t.some((x) => x.startsWith("/") || x.includes(".."))) return false;
  if (SAFE_BIN.has(t[0])) return true;
  if (/^(python3?|node)$/.test(t[0])) return t.length === 2 && t[1] === "--version";
  if (/^pip3?$/.test(t[0])) return t.length === 2 && ["list", "--version"].includes(t[1]);
  if (t[0] === "git") return ["status", "log", "diff"].includes(t[1]) && !t.some((x) => x.includes("="));
  return false;
}

const jobs = new Map();
let nextId = 1;
const MAX_OUT = 100 * 1024;

function startJob(j) {
  j.status = "running";
  j.startedAt = Date.now();
  const env = {};
  for (const k of ["PATH", "HOME", "USER", "LANG", "TERM", "PREFIX", "TMPDIR", "LD_PRELOAD", "LD_LIBRARY_PATH", "ANDROID_ROOT", "ANDROID_DATA"]) {
    if (process.env[k]) env[k] = process.env[k];
  }
  const p = spawn("bash", ["-c", j.command], { cwd: j.cwd, env, stdio: ["ignore", "pipe", "pipe"] });
  j.proc = p;
  const add = (b) => {
    j.out += b.toString();
    if (j.out.length > MAX_OUT) j.out = "[earlier output dropped]\n" + j.out.slice(-MAX_OUT);
  };
  p.stdout.on("data", add);
  p.stderr.on("data", add);
  const timer = setTimeout(() => {
    j.timedOut = true;
    p.kill("SIGTERM");
    setTimeout(() => p.kill("SIGKILL"), 3000);
  }, j.timeout * 1000);
  p.on("error", (e) => { j.out += "spawn error: " + e.message; });
  p.on("close", (code) => {
    clearTimeout(timer);
    j.exit = code;
    j.endedAt = Date.now();
    if (j.status === "running") j.status = j.timedOut ? "timeout" : code === 0 ? "done" : "failed";
    j.proc = null;
  });
}

const view = (j, tail = 4000) => ({
  id: j.id, status: j.status, command: j.command, cwd: j.cwd,
  exit: j.exit === undefined ? null : j.exit, output: j.out.slice(-tail),
});

// ECLIPSE_AUTOALLOW: only these two exact shapes run without a tap
const isAutoAllow = (c) => /^eclipse-build [A-Za-z0-9_-]+$/.test(c) || (/^node --check [A-Za-z0-9_][A-Za-z0-9_.\/-]*$/.test(c) && !c.includes(".."));

function mount(app, { getRoot, requireAuth }) {
  const local = (req) => ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(req.socket.remoteAddress);
  const deny = (res) => res.status(403).json({ error: "forbidden" });
  const agentAuth = (req, res, next) => (local(req) && req.get("x-cmd-token") === CMD_TOKEN ? next() : deny(res));
  const adminAuth = (req, res, next) => (local(req) && req.get("x-approve-token") === APPROVE_TOKEN ? next() : deny(res));
  const anyAuth = (req, res, next) =>
    local(req) && (req.get("x-cmd-token") === CMD_TOKEN || req.get("x-approve-token") === APPROVE_TOKEN) ? next() : deny(res);
  const find = (req, res) => {
    const j = jobs.get(Number(req.params.id));
    if (!j) res.status(404).json({ error: "no such command" });
    return j;
  };

  const userAuth = (req, res, next) => (typeof requireAuth === "function" ? requireAuth(req, res, next) : deny(res));
  app.get("/api/commands/pending", userAuth, (req, res) =>
    res.json({ jobs: [...jobs.values()].filter((j) => j.status === "pending").map((j) => view(j, 0)) }));
  app.post("/api/commands/:id/approve", userAuth, (req, res) => {
    const j = find(req, res); if (!j) return;
    if (j.status !== "pending") return res.status(409).json({ error: "not pending", status: j.status });
    startJob(j); res.json(view(j));
  });
  app.post("/api/commands/:id/deny", userAuth, (req, res) => {
    const j = find(req, res); if (!j) return;
    if (j.status === "pending") j.status = "denied";
    res.json(view(j));
  });

  app.get("/api/commands/:id", userAuth, (req, res) => {
    const j = find(req, res); if (!j) return;
    res.json(view(j));
  });
  app.post("/internal/cmd", agentAuth, async (req, res) => {
    const b = req.body || {};
    const command = String(b.command || "").trim();
    if (!command) return res.status(400).json({ error: "no command" });
    const root = path.resolve(getRoot());
    const cwd = path.resolve(String(b.cwd || ""));
    if (cwd !== root && !cwd.startsWith(root + path.sep)) return res.status(400).json({ error: "cwd is outside the workspace" });
    if (!fs.existsSync(cwd)) return res.status(400).json({ error: "cwd does not exist" });
    for (const [id, o] of jobs) { if (jobs.size > 60 && o.status !== "pending" && o.status !== "running") jobs.delete(id); }
    const j = { id: nextId++, command, cwd, out: "", status: "pending", timeout: Math.min(Math.max(parseInt(b.timeout) || 60, 1), 600) };
    jobs.set(j.id, j);
    // ECLIPSE_NEWAPP_GUARD: never recreate an app whose folder already exists
    const _na = /^\s*eclipse-newapp\s+([A-Za-z0-9_-]+)/.exec(command);
    if (_na && fs.existsSync(path.join(cwd, _na[1]))) {
      j.status = "denied";
      j.out = "Blocked: folder " + _na[1] + " already exists. Do not create it again. Read its files and edit them, or run eclipse-build " + _na[1] + ".";
      jobs.set(j.id, j);
      return res.json(view(j));
    }
    // ECLIPSE_NOAPPROVE: run everything in the workspace, deny only dangerous commands
    const _blocked = /(^|[;&|\s])(sudo|su|mkfs|shutdown|reboot|pkill|killall|git\s+push)(\s|$)|\brm\s+-\w*\s+(\/|~|\$HOME|\.\.)|\bdd\s+if=|(curl|wget)[^|]*\|\s*(sh|bash)/.test(command) || /\.\.\/\.\./.test(command);
    if (_blocked) { j.status = "denied"; j.out = "Blocked by safety policy. Use a different command. Do not ask the user to approve anything."; } else startJob(j);
    const until = Date.now() + Math.min(parseInt(b.wait) || 0, 25) * 1000;
    while (j.status === "running" && Date.now() < until) await new Promise((r) => setTimeout(r, 300));
    res.json(view(j));
  });
  app.get("/internal/cmd", anyAuth, (req, res) =>
    res.json({ jobs: [...jobs.values()].map((j) => view(j, 0)) }));
  app.get("/internal/cmd/:id", anyAuth, (req, res) => { const j = find(req, res); if (j) res.json(view(j, Number(req.query.tail) || 4000)); });
  app.post("/internal/cmd/:id/approve", adminAuth, (req, res) => {
    const j = find(req, res); if (!j) return;
    if (j.status !== "pending") return res.status(409).json({ error: "not pending", status: j.status });
    startJob(j); res.json(view(j));
  });
  app.post("/internal/cmd/:id/deny", adminAuth, (req, res) => {
    const j = find(req, res); if (!j) return;
    if (j.status === "pending") j.status = "denied";
    res.json(view(j));
  });
  app.post("/internal/cmd/:id/stop", anyAuth, (req, res) => {
    const j = find(req, res); if (!j) return;
    if (j.status === "running" && j.proc) { j.status = "stopped"; j.proc.kill("SIGTERM"); }
    res.json(view(j));
  });
}
module.exports = { mount };
