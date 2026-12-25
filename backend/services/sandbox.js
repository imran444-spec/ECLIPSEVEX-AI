"use strict";
// ECLIPSE_SANDBOX_V1: owner-only, approval-gated command runner.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { spawn } = require("child_process");

let WORKSPACE_ROOT = "";
try { WORKSPACE_ROOT = require("./workspace").WORKSPACE_ROOT || ""; } catch (e) { WORKSPACE_ROOT = ""; }
if (typeof WORKSPACE_ROOT !== "string" || !WORKSPACE_ROOT) {
  WORKSPACE_ROOT = path.join(process.env.HOME || ".", "eclipsevex-workspace");
}
const SANDBOX_ROOT = path.join(WORKSPACE_ROOT, "sandbox");

const ALLOWED = new Set([
  "ls", "pwd", "cat", "head", "tail", "wc", "grep", "find", "echo", "mkdir", "touch", "cp", "mv",
  "node", "npm", "npx", "python", "python3", "pip", "git", "tsc", "eclipse-newapp", "eclipse-build"
]);
const MAX_OUTPUT = 200000;
const TAIL = 60000;
const DEFAULT_TIMEOUT = 120;
const MAX_TIMEOUT = 600;
const MAX_JOBS = 30;
const MAX_PENDING = 5;
const jobs = new Map();

function tokenize(line) {
  const out = [];
  let cur = "";
  let quote = null;
  let had = false;
  for (const ch of line) {
    if (quote) {
      if (ch === quote) quote = null; else cur += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch; had = true;
    } else if (/\s/.test(ch)) {
      if (cur || had) { out.push(cur); cur = ""; had = false; }
    } else {
      cur += ch;
    }
  }
  if (quote) throw new Error("Unclosed quote in command");
  if (cur || had) out.push(cur);
  return out;
}

function parseCommand(line) {
  const raw = String(line || "").trim();
  if (!raw) throw new Error("Command is empty");
  if (raw.length > 2000) throw new Error("Command is too long");
  if (/[|&;<>`$()\r\n]/.test(raw)) {
    throw new Error("Shell operators and multi-line scripts are not supported. Run one simple command at a time.");
  }
  const tokens = tokenize(raw);
  const bin = tokens[0];
  if (!ALLOWED.has(bin)) {
    throw new Error("Command not allowed: " + bin + ". Allowed: " + Array.from(ALLOWED).join(", "));
  }
  for (const arg of tokens.slice(1)) {
    if (arg.startsWith("/") || arg.startsWith("~") || arg.includes("=/") || arg.split(/[\\/]/).includes("..")) {
      throw new Error("Paths must stay inside the project folder: " + arg);
    }
  }
  return { bin, args: tokens.slice(1) };
}

function cleanEnv() {
  const keep = ["PATH", "HOME", "PREFIX", "TMPDIR", "LANG", "TERM", "JAVA_HOME", "ANDROID_HOME",
    "ANDROID_SDK_ROOT", "GRADLE_USER_HOME", "GRADLE_OPTS", "ANDROID_USER_HOME", "NODE_PATH",
    "LD_PRELOAD", "LD_LIBRARY_PATH", "ANDROID_ROOT", "ANDROID_DATA", "TERMUX_VERSION"];
  const env = {};
  for (const k of keep) if (process.env[k]) env[k] = process.env[k];
  env.CI = "1";
  // ECLIPSE_SANDBOX_ENV
  if (!env.ANDROID_HOME && !env.ANDROID_SDK_ROOT) {
    const sdk = path.join(process.env.HOME || "", "android-sdk");
    if (fs.existsSync(sdk)) { env.ANDROID_HOME = sdk; env.ANDROID_SDK_ROOT = sdk; }
  }
  return env;
}

function who(req) {
  const owner = String(process.env.ECLIPSE_SANDBOX_OWNER || "").trim().toLowerCase();
  const u = req.user || {};
  const ids = [u.id, u.email].filter(Boolean).map((v) => String(v).toLowerCase());
  return {
    enabled: !!owner,
    isOwner: !!owner && ids.includes(owner),
    you: { id: u.id == null ? null : String(u.id), email: u.email || null }
  };
}

function youText(you) {
  return "You are logged in as " + (you.email || "id " + you.id) + " (id " + you.id + ").";
}

function publicJob(job) {
  const out = job.output.length > TAIL ? job.output.slice(-TAIL) : job.output;
  return {
    id: job.id, command: job.command, project: job.project, cwd: job.label || ("sandbox/" + job.project),
    status: job.status, exitCode: job.exitCode, signal: job.signal, output: out,
    truncated: job.output.length > TAIL, timeoutSec: job.timeoutSec,
    createdAt: job.createdAt, startedAt: job.startedAt, finishedAt: job.finishedAt
  };
}

function prune() {
  if (jobs.size <= MAX_JOBS) return;
  for (const [id, job] of jobs) {
    if (jobs.size <= MAX_JOBS) break;
    if (job.status !== "running" && job.status !== "pending") jobs.delete(id);
  }
}

function killJob(job) {
  const child = job.child;
  if (!child || child.exitCode !== null) return;
  try { process.kill(-child.pid, "SIGTERM"); } catch (e) { try { child.kill("SIGTERM"); } catch (e2) {} }
  const t = setTimeout(() => {
    try { process.kill(-child.pid, "SIGKILL"); } catch (e) { try { child.kill("SIGKILL"); } catch (e2) {} }
  }, 3000);
  if (t.unref) t.unref();
}

// ECLIPSE_STARTER_GATE
function eclipseStarterUnchanged(dir) {
  const stack = [path.join(dir, "app", "src", "main", "java")];
  let any = false;
  let starter = false;
  while (stack.length) {
    const d = stack.pop();
    let entries;
    try { entries = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { continue; }
    for (const en of entries) {
      const full = path.join(d, en.name);
      if (en.isDirectory()) stack.push(full);
      else if (en.name.endsWith(".kt")) {
        any = true;
        try { if (fs.readFileSync(full, "utf8").includes("Hello from ECLIPSEVEX")) starter = true; } catch (e) {}
      }
    }
  }
  return starter || !any;
}

function startJob(job) {
  if (job.bin === "eclipse-build" && job.args[0] && /^[A-Za-z0-9_-]+$/.test(job.args[0]) &&
      eclipseStarterUnchanged(path.join(job.cwd, job.args[0]))) {
    job.status = "failed";
    job.exitCode = 2;
    job.startedAt = Date.now();
    job.finishedAt = Date.now();
    job.output = "NOT BUILT: the starter app has not been replaced yet. No app Kotlin files were written under " + job.args[0] +
      "/app/src/main/java. Write the real app with file_write first, then run eclipse-build again.\n";
    return;
  }
  job.status = "running";
  job.startedAt = Date.now();
  let child;
  try {
    child = spawn(job.bin, job.args, {
      cwd: job.cwd, env: cleanEnv(), detached: true, stdio: ["ignore", "pipe", "pipe"]
    });
  } catch (e) {
    job.output += "Could not start: " + e.message + "\n";
    job.status = "failed";
    job.finishedAt = Date.now();
    return;
  }
  job.child = child;
  const onData = (buf) => {
    if (job.output.length >= MAX_OUTPUT) return;
    job.output += buf.toString("utf8");
    if (job.output.length > MAX_OUTPUT) job.output = job.output.slice(0, MAX_OUTPUT) + "\n[output limit reached]\n";
  };
  child.stdout.on("data", onData);
  child.stderr.on("data", onData);
  child.on("error", (e) => {
    job.output += (e.code === "ENOENT" ? "Command not found: " + job.bin : e.message) + "\n";
    job.status = "failed";
    job.finishedAt = Date.now();
    clearTimeout(job.timer);
  });
  child.on("close", (code, signal) => {
    clearTimeout(job.timer);
    job.exitCode = code;
    job.signal = signal || null;
    if (job.status === "running") {
      job.status = job.stopped ? "stopped" : job.timedOut ? "timeout" : code === 0 ? "done" : "failed";
    }
    job.finishedAt = Date.now();
  });
  job.timer = setTimeout(() => { job.timedOut = true; killJob(job); }, job.timeoutSec * 1000);
}

module.exports = function mountSandbox(app, requireAuth) {
  if (typeof requireAuth !== "function") throw new Error("sandbox: requireAuth is not a function in server.js scope");

  const guard = (req, res, next) => {
    const st = who(req);
    if (!st.enabled) {
      return res.status(403).json({ success: false, error: "Sandbox is off. Set ECLIPSE_SANDBOX_OWNER to your login email or id and restart the backend. " + youText(st.you) });
    }
    if (!st.isOwner) {
      return res.status(403).json({ success: false, error: "This account is not the sandbox owner. " + youText(st.you) });
    }
    next();
  };

  const own = (req, res) => {
    const job = jobs.get(String(req.params.id));
    if (!job || job.userId !== String(req.user.id)) {
      res.status(404).json({ success: false, error: "Command not found" });
      return null;
    }
    return job;
  };

  app.get("/api/sandbox/status", requireAuth, (req, res) => {
    const st = who(req);
    res.json({ success: true, enabled: st.enabled, owner: st.isOwner, you: st.you });
  });

  app.post("/api/sandbox/commands", requireAuth, guard, (req, res) => {
    try {
      const body = req.body || {};
      const parsed = parseCommand(body.command);
      const project = String(body.project || "default");
      if (!/^[A-Za-z0-9_-]{1,64}$/.test(project)) throw new Error("Project name may use letters, digits, - and _ only");
      let pending = 0;
      for (const j of jobs.values()) if (j.status === "pending") pending++;
      if (pending >= MAX_PENDING) {
        return res.status(429).json({ success: false, error: "Too many commands waiting for approval" });
      }
      // ECLIPSE_SANDBOX_SCOPE
      const scope = String(body.scope || "sandbox");
      let cwd;
      let label;
      if (scope === "general") {
        const hash = crypto.createHash("sha256").update(String(req.user.id)).digest("hex");
        cwd = path.join(WORKSPACE_ROOT, "general", hash);
        label = "general";
        fs.mkdirSync(cwd, { recursive: true });
      } else if (scope === "project") {
        const pid = String(body.projectId || "");
        if (!/^[A-Za-z0-9-]{8,64}$/.test(pid)) throw new Error("Invalid project id");
        cwd = path.join(WORKSPACE_ROOT, "projects", pid);
        if (!fs.existsSync(cwd) || !fs.statSync(cwd).isDirectory()) {
          throw new Error("Project folder does not exist yet. Ask the AI to create a file in it first.");
        }
        label = "projects/" + pid.slice(0, 8);
      } else {
        cwd = path.join(SANDBOX_ROOT, project);
        label = "sandbox/" + project;
        fs.mkdirSync(cwd, { recursive: true });
      }
      const realRoot = fs.realpathSync(WORKSPACE_ROOT);
      const realCwd = fs.realpathSync(cwd);
      if (realCwd !== realRoot && realCwd.indexOf(realRoot + path.sep) !== 0) throw new Error("Invalid project folder");
      // ECLIPSE_SANDBOX_TIMEOUT
      const defaultTimeout = parsed.bin === "eclipse-build" ? 600 : ["npm", "npx", "pip"].includes(parsed.bin) ? 300 : DEFAULT_TIMEOUT;
      const timeoutSec = Math.min(MAX_TIMEOUT, Math.max(5, Number(body.timeoutSec) || defaultTimeout));
      const job = {
        id: crypto.randomBytes(8).toString("hex"), userId: String(req.user.id),
        command: String(body.command).trim(), bin: parsed.bin, args: parsed.args,
        project, cwd, label, timeoutSec, status: "pending", output: "", exitCode: null, signal: null,
        createdAt: Date.now(), startedAt: null, finishedAt: null, child: null, timer: null,
        stopped: false, timedOut: false
      };
      jobs.set(job.id, job);
      prune();
      res.status(201).json({ success: true, job: publicJob(job) });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  });

  app.get("/api/sandbox/commands/:id", requireAuth, guard, (req, res) => {
    const job = own(req, res);
    if (job) res.json({ success: true, job: publicJob(job) });
  });

  app.post("/api/sandbox/commands/:id/approve", requireAuth, guard, (req, res) => {
    const job = own(req, res);
    if (!job) return;
    if (job.status !== "pending") return res.status(409).json({ success: false, error: "Command is " + job.status });
    startJob(job);
    res.json({ success: true, job: publicJob(job) });
  });

  app.post("/api/sandbox/commands/:id/deny", requireAuth, guard, (req, res) => {
    const job = own(req, res);
    if (!job) return;
    if (job.status !== "pending") return res.status(409).json({ success: false, error: "Command is " + job.status });
    job.status = "denied";
    job.finishedAt = Date.now();
    res.json({ success: true, job: publicJob(job) });
  });

  app.post("/api/sandbox/commands/:id/stop", requireAuth, guard, (req, res) => {
    const job = own(req, res);
    if (!job) return;
    if (job.status === "running") {
      job.stopped = true;
      killJob(job);
    } else if (job.status === "pending") {
      job.status = "denied";
      job.finishedAt = Date.now();
    }
    res.json({ success: true, job: publicJob(job) });
  });

  // ECLIPSE_SANDBOX_PREVIEW: bundle a project's html, css, js and small images into one page.
  app.get("/api/sandbox/preview", requireAuth, guard, (req, res) => {
    try {
      const scope = String(req.query.scope || "general");
      let dir;
      if (scope === "project") {
        const pid = String(req.query.projectId || "");
        if (!/^[A-Za-z0-9-]{8,64}$/.test(pid)) throw new Error("Invalid project id");
        dir = path.join(WORKSPACE_ROOT, "projects", pid);
      } else {
        const hash = crypto.createHash("sha256").update(String(req.user.id)).digest("hex");
        dir = path.join(WORKSPACE_ROOT, "general", hash);
      }
      if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
        throw new Error("Nothing to preview yet. Ask the AI to write an index.html first.");
      }
      const rootBase = fs.realpathSync(WORKSPACE_ROOT);
      const root = fs.realpathSync(dir);
      if (root.indexOf(rootBase + path.sep) !== 0) throw new Error("Invalid folder");
      const names = fs.readdirSync(root).filter((n) => /^[A-Za-z0-9_.-]+\.html?$/i.test(n));
      if (!names.length) throw new Error("No .html file in this folder yet. Ask the AI to write an index.html first.");
      const wanted = String(req.query.file || "");
      const entry = names.includes(wanted) ? wanted : names.includes("index.html") ? "index.html" : names.sort()[0];
      let html = fs.readFileSync(path.join(root, entry), "utf8");
      if (html.length > 2000000) throw new Error("HTML file is too large to preview");
      const missing = [];
      const local = (ref) => {
        let clean = String(ref).split("?")[0].split("#")[0].replace(/^\.\//, "");
        if (!clean || /^([a-z][a-z0-9+.-]*:)?\/\//i.test(clean) || /^(data|blob|mailto|tel|javascript):/i.test(clean)) return undefined;
        if (clean.startsWith("/")) clean = clean.replace(/^\/+/, "");
        if (!clean || clean.split("/").includes("..")) { missing.push(ref); return null; }
        try {
          const real = fs.realpathSync(path.join(root, clean));
          if (real.indexOf(root + path.sep) !== 0) { missing.push(ref); return null; }
          const st = fs.statSync(real);
          if (!st.isFile() || st.size > 1500000) { missing.push(ref); return null; }
          return fs.readFileSync(real);
        } catch (e) { missing.push(ref); return null; }
      };
      html = html.replace(/<link\b[^>]*>/gi, (tag) => {
        if (!/rel\s*=\s*["']?stylesheet/i.test(tag)) return tag;
        const m = tag.match(/href\s*=\s*["']([^"']+)["']/i);
        if (!m) return tag;
        const buf = local(m[1]);
        if (!buf) return tag;
        return "<style>\n" + buf.toString("utf8").replace(/<\/style/gi, "<\\/style") + "\n</style>";
      });
      html = html.replace(/<script\b([^>]*)>\s*<\/script>/gi, (tag, attrs) => {
        const m = attrs.match(/\bsrc\s*=\s*["']([^"']+)["']/i);
        if (!m) return tag;
        const buf = local(m[1]);
        if (!buf) return tag;
        const rest = attrs.replace(/\bsrc\s*=\s*["'][^"']+["']/i, "").replace(/\bdefer\b|\basync\b/gi, "");
        let js = buf.toString("utf8").replace(/<\/script/gi, "<\\/script");
        if (/\bdefer\b/i.test(attrs) && !/type\s*=\s*["']?module/i.test(attrs)) {
          js = 'document.addEventListener("DOMContentLoaded", function () {\n' + js + "\n});";
        }
        return "<script" + rest + ">\n" + js + "\n</script>";
      });
      const mimes = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", svg: "image/svg+xml", webp: "image/webp" };
      html = html.replace(/(<img\b[^>]*?\bsrc\s*=\s*["'])([^"']+)(["'])/gi, (all, a, src, c) => {
        const ext = (src.split("?")[0].split(".").pop() || "").toLowerCase();
        if (!mimes[ext]) return all;
        const buf = local(src);
        if (!buf || buf.length > 600000) return all;
        return a + "data:" + mimes[ext] + ";base64," + buf.toString("base64") + c;
      });
      res.json({ success: true, entry, html, bytes: html.length, missing: Array.from(new Set(missing)).slice(0, 10) });
    } catch (error) {
      res.status(400).json({ success: false, error: error.message });
    }
  });
};
