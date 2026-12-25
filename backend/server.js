const path = require("path");
const fs = require("fs");
const freellmapiProvider = require("./services/ai/freellmapi");
const { classifyIntent } = require("./services/intent");
const { classifyFast } = require("./services/intent/fast");
const slashCommands = require("./services/ai/slash-commands");

async function classifyIntentFastFirst(message, files = []) {
  const startedAt = Date.now();
  const fastIntent = classifyFast(message, files);

  if (fastIntent !== null) {
    console.log("[INTENT_TIMING]", {
      source: "fast",
      elapsedMs: Date.now() - startedAt
    });

    return {
      success: true,
      intent: fastIntent,
      source: "fast"
    };
  }

  try {
    const result = await classifyIntent(message);

    console.log("[INTENT_TIMING]", {
      source: "haystack",
      elapsedMs: Date.now() - startedAt
    });

    return {
      ...result,
      source: "haystack"
    };
  } catch (error) {
    console.log("[INTENT_TIMING]", {
      source: "haystack",
      elapsedMs: Date.now() - startedAt,
      failed: true
    });
    console.log("[INTENT_FALLBACK] using general_chat:", error && error.message);
    return { success: true, intent: "general_chat", source: "fallback" };
  }
}


const SIMPLE_FAST_EXCLUDED_PATTERNS = [
  /\b(create|write|make|build|generate|modify|edit|update)\b.*\b(file|html|css|javascript|js|json|csv|txt|document|website|project|app|apk|code)\b/i,
  /\b(file|document|website|project|repository|repo|codebase|folder|directory)\b.*\b(create|write|modify|edit|update|read|open|analy[sz]e)\b/i,
  /\b(read|open|inspect|edit|modify|update|delete|rename)\b.*\b(file|folder|directory|project|code)\b/i,
  /\b(run|execute|test|debug|compile|build|deploy)\b/i,
  /\b(use|call|run).*tool\b/i,
  /\b(search|browse|research)\b.*\b(web|internet|online)\b/i,
];

function shouldUseOpenJarvis({ message = "", files = [], projectId = "" } = {}) {
  if (files.length > 0) return true;
  if (projectId) return true;

  const text = String(message || "").trim();
  if (!text) return false;

  return SIMPLE_FAST_EXCLUDED_PATTERNS.some((pattern) => pattern.test(text));
}

const pollinationsProvider = require("./services/ai/pollinations");
const { searchHistoricalImages } = require("./services/ai/historical-images");
const {
  createProject,
  listProjects,
  getProject,
  deleteProject
} = require("./services/dashboard/projects");
const {
  addImage,
  listImages,
  deleteImage
} = require("./services/dashboard/images");
const {
  createResearch,
  listResearch
} = require("./services/dashboard/research");
const {
  register,
  login,
  googleLogin,
  logout,
  requireAuth
} = require("./services/auth/auth");


require("dotenv").config();
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const { generateResponse, streamResponse, getProviderStatus } = require("./services/ai");
const { safePath,
  WORKSPACE_ROOT,
  listFiles,
  readFile,
  writeFile: writeWorkspaceFile
} = require("./services/workspace");
// ECLIPSE_HIST_3
function eclipseClip(t, n) {
  const x = String(t == null ? "" : t).replace(/\s+/g, " ").trim();
  return x.length > n ? x.slice(0, n - 1) + "…" : x;
}
function eclipseCompactArgs(raw) {
  let o = raw;
  if (typeof raw === "string") {
    try { o = JSON.parse(raw); } catch { return eclipseClip(raw, 200); }
  }
  if (!o || typeof o !== "object") return null;
  const out = {};
  for (const k of Object.keys(o)) {
    if (/^(content|contents|data|html|patch|diff)$/i.test(k)) continue;
    if (typeof o[k] === "string") out[k] = o[k].slice(0, 200);
    else if (typeof o[k] === "number" || typeof o[k] === "boolean") out[k] = o[k];
  }
  return Object.keys(out).length ? JSON.stringify(out) : null;
}
function eclipseResLine(res, ok) {
  if (res == null || res === "") return "";
  let o = res;
  if (typeof res === "string") { try { o = JSON.parse(res); } catch { o = null; } }
  const pick = (t, first) => {
    const ls = String(t).split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
    if (!ls.length) return "";
    return eclipseClip(first ? ls[0] : ls[ls.length - 1], 140);
  };
  if (o && typeof o === "object") {
    if (Array.isArray(o)) return o.length + " result" + (o.length === 1 ? "" : "s");
    if (!ok && (o.error || o.message)) return eclipseClip(o.error || o.message, 140);
    if (Array.isArray(o.results)) return o.results.length + " result" + (o.results.length === 1 ? "" : "s");
    if (typeof o.output === "string" && o.output.trim()) return pick(o.output, !ok);
    if (typeof o.stdout === "string" && o.stdout.trim()) return pick(o.stdout, !ok);
    if (typeof o.message === "string" && o.message.trim()) return eclipseClip(o.message, 140);
  }
  return pick(typeof res === "string" ? res : JSON.stringify(res), !ok);
}
function eclipseCollectAct(req, ev) {
  if (!ev || !req || !req.user) return;
  const box = global.__eclipseActs && global.__eclipseActs[req.user.id];
  if (!box || box.list.length >= 60) return;
  const now = Date.now();
  const list = box.list;
  if (ev.type === "activity") {
    const ph = String(ev.phase || "");
    if (ph === "planning" || ph === "thinking" || ev.tool === "retry") return;
    if (!ev.tool && ph !== "tool") return;
    const prev = list[list.length - 1];
    if (prev && prev.phase === ph && prev.status === ev.status && prev.tool === (ev.tool || null)) return;
    list.push({ id: now + "-" + list.length, phase: ph, status: eclipseClip(ev.status, 120), tool: ev.tool || null, arguments: eclipseCompactArgs(ev.arguments), timestamp: now });
  } else if (ev.type === "tool_result") {
    const ok = ev.success !== false;
    list.push({ id: now + "-" + list.length, phase: ok ? "completed" : "error", status: eclipseClip(ev.status || (ok ? "✓ Completed" : "✕ Failed"), 120), tool: ev.tool || null, arguments: eclipseCompactArgs(ev.arguments), result: eclipseResLine(ev.result, ok), timestamp: now });
  }
}
const conversations = require("./services/conversations");

const {
  createProjectAgentSession
} = require("./services/agent");

const {
  runAgentWorkflow
} = require("./services/agent/runner");

const {
  applyOpenJarvisRepair
} = require("./services/agent/repair");

const {
  createAgentOrchestrator
} = require("./services/agent/orchestrator");

const {
  createProjectImplementation,
  applyProjectImplementation
} = require("./services/agent/implement");

const {
  createProductionJob,
  getProductionJob,
  inspectRuntime,
  inspectPipeline,
  initializeJob,
  getJobCheckpoint,
  generateVideo,
  getGeneratedVideo
} = require("./services/production");

const {
  ensureFiles,
  recordError,
  recordLearning,
  recordFeatureRequest,
  getLearnings,
  getErrors,
  getFeatureRequests
} = require("./services/self-improvement");


const app = express();
app.use((req, res, next) => {
  if (req.path.includes("/artifacts/download") || req.path.includes("/file/download")) {
    res.on("finish", () => console.log("[ARTDL]", req.method, req.path, "->", res.statusCode, String(req.query.path || "").slice(-60)));
    console.log("[ARTDL] request:", req.path);
  }
  next();
});
const PORT = process.env.PORT || 3000;

ensureFiles();

app.use(cors());
app.use(express.json({ limit: "10mb" }));
require("./services/commands").mount(app, { getRoot: () => WORKSPACE_ROOT, requireAuth: (req, res, next) => requireAuth(req, res, next) });
app.use((req, res, next) => eclipseReqStore.run({ body: req.body }, next));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 11
  }
});

// ECLIPSE_FIX15_BACKEND
const ECLIPSE_TEXT_EXT = /\.(txt|md|markdown|csv|tsv|json|jsonl|js|jsx|ts|tsx|mjs|cjs|py|java|c|cpp|h|hpp|cs|go|rs|rb|php|sh|bash|sql|html|htm|css|scss|xml|yml|yaml|toml|ini|env|log|kt|swift)$/i;
const ECLIPSE_MAX_FILE_CHARS = 30000;
const ECLIPSE_MAX_TOTAL_CHARS = 80000;

function eclipseAttachmentContents(files) {
  let total = 0;
  const blocks = [];
  const skipped = [];
  for (const item of files || []) {
    const name = item.originalname || "file";
    const type = item.mimetype || "";
    const isText =
      type.startsWith("text/") ||
      type === "application/json" ||
      type === "application/xml" ||
      type === "application/javascript" ||
      ECLIPSE_TEXT_EXT.test(name);
    if (!isText || !Buffer.isBuffer(item.buffer)) {
      skipped.push(`${name} (${type || "unknown type"})`);
      continue;
    }
    let text = item.buffer.toString("utf8");
    if (text.includes("\u0000")) {
      skipped.push(`${name} (binary content)`);
      continue;
    }
    const room = ECLIPSE_MAX_TOTAL_CHARS - total;
    if (room <= 0) {
      skipped.push(`${name} (over the combined size limit)`);
      continue;
    }
    const limit = Math.min(ECLIPSE_MAX_FILE_CHARS, room);
    let cut = false;
    if (text.length > limit) {
      text = text.slice(0, limit);
      cut = true;
    }
    total += text.length;
    blocks.push(`=== File: ${name} ===\n${text}${cut ? "\n[... truncated ...]" : ""}\n=== End of ${name} ===`);
  }
  let out = "";
  if (blocks.length) {
    out += "\n\nContents of the attached files:\n\n" + blocks.join("\n\n");
  }
  if (skipped.length) {
    out += "\n\nThese attached files could not be read by the server (images, PDFs and Word files are not supported yet): " + skipped.join(", ") + ".";
  }
  return out;
}



// Authentication
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const user = await register({
      name,
      email,
      password
    });

    res.status(201).json({
      success: true,
      user
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const result = await login({
      email,
      password
    });

    res.json({
      success: true,
      token: result.token,
      expiresAt: result.expiresAt,
      user: result.user
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      error: error.message
    });
  }
});

app.post("/api/auth/google", async (req, res) => {
  try {
    const { idToken } = req.body;

    const result = await googleLogin({ idToken });

    res.json({
      success: true,
      token: result.token,
      expiresAt: result.expiresAt,
      user: result.user
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      error: error.message
    });
  }
});

app.post("/api/auth/logout", (req, res) => {
  try {
    const token =
      req.headers.authorization?.startsWith("Bearer ")
        ? req.headers.authorization.slice(7).trim()
        : null;

    logout(token);

    res.json({
      success: true
    });
  } catch {
    res.status(500).json({
      success: false,
      error: "Logout failed"
    });
  }
});

app.get("/api/auth/me", requireAuth, (req, res) => {
  res.json({
    success: true,
    user: req.user
  });
});

// Controlled ECLIPSEVEX workspace
app.get("/api/workspace/files", requireAuth, async (req, res) => {
  try {
    const files = await listFiles(req.query.path || "");

    res.json({
      success: true,
      files
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});


// Authenticated binary download for files in the controlled workspace.
app.get("/api/workspace/file/download", requireAuth, async (req, res) => {
  try {
    const filePath =
      typeof req.query.path === "string" ? req.query.path : "";

    if (!filePath || filePath.includes("\0")) {
      return res.status(400).json({
        success: false,
        error: "A valid file path is required."
      });
    }

    const fs = require("fs");
    const target = safePath(filePath);
    const stat = await fs.promises.stat(target);

    if (!stat.isFile()) {
      return res.status(400).json({
        success: false,
        error: "The requested path is not a regular file."
      });
    }

    const MAX_DOWNLOAD_BYTES = 50 * 1024 * 1024;
    if (stat.size > MAX_DOWNLOAD_BYTES) {
      return res.status(413).json({
        success: false,
        error: "File exceeds the 50 MB download limit."
      });
    }

    const basename = path.basename(target).replace(/[\r\n"]/g, "_");
    res.setHeader("Content-Type", "application/octet-stream");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="' + basename + '"'
    );
    res.setHeader("Content-Length", String(stat.size));

    const stream = fs.createReadStream(target);
    stream.on("error", (error) => {
      console.error("[WORKSPACE_DOWNLOAD]", error.message);
      if (!res.headersSent) {
        res.status(500).end("Could not read workspace file.");
      } else {
        res.destroy(error);
      }
    });
    stream.pipe(res);
  } catch (error) {
    res.status(error.code === "ENOENT" ? 404 : 400).json({
      success: false,
      error: error.code === "ENOENT"
        ? "File not found."
        : error.message || "Could not download workspace file."
    });
  }
});

app.get("/api/workspace/file", requireAuth, async (req, res) => {
  try {
    const filePath = typeof req.query.path === "string"
      ? req.query.path
      : "";

    if (!filePath) {
      return res.status(400).json({
        success: false,
        error: "File path is required"
      });
    }

    const content = await readFile(filePath);

    res.json({
      success: true,
      path: filePath,
      content
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Controlled workspace file write

const PICOCLAW_WORKSPACE_ROOT = path.resolve(
  process.env.PICOCLAW_WORKSPACE ||
  path.join(process.env.HOME || "", ".picoclaw", "workspace")
);

async function resolvePicoClawEntry(relativePath) {
  if (typeof relativePath !== "string" || relativePath.includes("\0")) {
    const error = new Error("A valid relative path is required.");
    error.status = 400;
    throw error;
  }

  const normalized = relativePath.replace(/\\/g, "/");

  if (
    path.posix.isAbsolute(normalized) ||
    normalized.split("/").some(part => part === "..")
  ) {
    const error = new Error("Path is outside the PicoClaw workspace.");
    error.status = 400;
    throw error;
  }

  const rootStat = await fs.promises.lstat(PICOCLAW_WORKSPACE_ROOT);
  if (rootStat.isSymbolicLink() || !rootStat.isDirectory()) {
    const error = new Error("PicoClaw workspace is not a safe directory.");
    error.status = 500;
    throw error;
  }

  let target = PICOCLAW_WORKSPACE_ROOT;

  for (const part of normalized.split("/").filter(Boolean)) {
    target = path.join(target, part);

    const stat = await fs.promises.lstat(target);
    if (stat.isSymbolicLink()) {
      const error = new Error("Symbolic links are not allowed.");
      error.status = 400;
      throw error;
    }
  }

  const resolved = path.resolve(target);
  const relative = path.relative(PICOCLAW_WORKSPACE_ROOT, resolved);

  if (relative === ".." || relative.startsWith(".." + path.sep) || path.isAbsolute(relative)) {
    const error = new Error("Path is outside the PicoClaw workspace.");
    error.status = 400;
    throw error;
  }

  return { target: resolved, relativePath: normalized.replace(/^\/+|\/+$/g, "") };
}

app.get("/api/picoclaw/files", requireAuth, async (req, res) => {
  try {
    const { target, relativePath } = await resolvePicoClawEntry(
      req.query.path || ""
    );

    const targetStat = await fs.promises.lstat(target);
    if (!targetStat.isDirectory()) {
      return res.status(400).json({
        success: false,
        error: "The requested path is not a directory."
      });
    }

    const entries = await fs.promises.readdir(target, { withFileTypes: true });
    const files = [];

    for (const entry of entries) {
      if (entry.name.startsWith(".")) {
        // Hidden workspace files remain available when their exact path is requested,
        // but are not displayed in the general listing.
      }

      const entryPath = path.join(target, entry.name);
      const stat = await fs.promises.lstat(entryPath);

      if (stat.isSymbolicLink()) continue;
      if (!stat.isDirectory() && !stat.isFile()) continue;

      files.push({
        name: entry.name,
        type: stat.isDirectory() ? "directory" : "file",
        path: relativePath ? relativePath + "/" + entry.name : entry.name,
        size: stat.isFile() ? stat.size : 0,
        modifiedAt: stat.mtime.toISOString()
      });
    }

    files.sort((a, b) => {
      if (a.type !== b.type) return a.type === "directory" ? -1 : 1;
      return a.name.localeCompare(b.name);
    });

    return res.json({
      success: true,
      source: "picoclaw",
      path: relativePath,
      files
    });
  } catch (error) {
    return res.status(error.status || (error.code === "ENOENT" ? 404 : 500)).json({
      success: false,
      error: error.status ? error.message :
        error.code === "ENOENT" ? "Path not found." : "Could not list PicoClaw files."
    });
  }
});

app.get("/api/picoclaw/file", requireAuth, async (req, res) => {
  try {
    if (typeof req.query.path !== "string" || !req.query.path) {
      return res.status(400).json({
        success: false,
        error: "A file path is required."
      });
    }

    const { target, relativePath } = await resolvePicoClawEntry(req.query.path);
    const stat = await fs.promises.lstat(target);

    if (!stat.isFile()) {
      return res.status(400).json({
        success: false,
        error: "The requested path is not a regular file."
      });
    }

    const MAX_PREVIEW_BYTES = 1024 * 1024;
    if (stat.size > MAX_PREVIEW_BYTES) {
      return res.status(413).json({
        success: false,
        error: "File is too large to preview. Download it instead."
      });
    }

    const buffer = await fs.promises.readFile(target);
    if (buffer.includes(0)) {
      return res.status(415).json({
        success: false,
        error: "Binary files cannot be previewed as text."
      });
    }

    return res.json({
      success: true,
      source: "picoclaw",
      path: relativePath,
      content: buffer.toString("utf8"),
      size: stat.size
    });
  } catch (error) {
    return res.status(error.status || (error.code === "ENOENT" ? 404 : 500)).json({
      success: false,
      error: error.status ? error.message :
        error.code === "ENOENT" ? "File not found." : "Could not preview PicoClaw file."
    });
  }
});

app.get("/api/picoclaw/file/download", requireAuth, async (req, res) => {
  try {
    if (typeof req.query.path !== "string" || !req.query.path) {
      return res.status(400).json({
        success: false,
        error: "A file path is required."
      });
    }

    const { target } = await resolvePicoClawEntry(req.query.path);
    const stat = await fs.promises.lstat(target);

    if (!stat.isFile()) {
      return res.status(400).json({
        success: false,
        error: "The requested path is not a regular file."
      });
    }

    const MAX_DOWNLOAD_BYTES = 50 * 1024 * 1024;
    if (stat.size > MAX_DOWNLOAD_BYTES) {
      return res.status(413).json({
        success: false,
        error: "File exceeds the 50 MB download limit."
      });
    }

    const basename = path.basename(target).replace(/[\r\n"]/g, "_");
    res.setHeader("Content-Type", "application/octet-stream");
    res.setHeader("Content-Disposition", 'attachment; filename="' + basename + '"');
    res.setHeader("Content-Length", String(stat.size));
    res.setHeader("X-Content-Type-Options", "nosniff");

    const stream = fs.createReadStream(target);
    stream.on("error", error => {
      console.error("PicoClaw download stream error:", error.message);
      if (!res.headersSent) res.status(500).json({ success: false, error: "Download failed." });
      else res.destroy(error);
    });
    stream.pipe(res);
  } catch (error) {
    return res.status(error.status || (error.code === "ENOENT" ? 404 : 500)).json({
      success: false,
      error: error.status ? error.message :
        error.code === "ENOENT" ? "File not found." : "Could not download PicoClaw file."
    });
  }
});


app.post("/api/workspace/file", requireAuth, async (req, res) => {
  try {
    const filePath =
      typeof req.body.path === "string"
        ? req.body.path
        : "";

    const content =
      typeof req.body.content === "string"
        ? req.body.content
        : null;

    if (!filePath) {
      return res.status(400).json({
        success: false,
        error: "File path is required"
      });
    }

    if (content === null) {
      return res.status(400).json({
        success: false,
        error: "File content is required"
      });
    }

    try {
      const result = await writeWorkspaceFile(filePath, content);

      res.json({
        success: true,
        ...result
      });
    } catch (error) {
      if (error.message === "File content exceeds 1 MB limit") {
        return res.status(413).json({
          success: false,
          error: error.message
        });
      }

      throw error;
    }
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Health check

// ==================== DASHBOARD APIs ====================

// Projects
// ECLIPSE_FB_PROXY: login-protected bridge to the standalone Facebook agent (fb-agent)
const _fbFs = require("fs");
const _fbPath = require("path");
function eclipseFbKey() {
  try {
    const t = _fbFs.readFileSync(_fbPath.join(__dirname, "..", "fb-agent", ".env"), "utf8");
    const m = t.match(/^\s*FB_AGENT_KEY\s*=\s*(.+?)\s*$/m);
    return m ? m[1].replace(/^["']|["']$/g, "") : "";
  } catch { return ""; }
}
async function eclipseFbCall(method, p, body) {
  const key = eclipseFbKey();
  if (!key) throw new Error("fb-agent/.env has no FB_AGENT_KEY");
  const r = await fetch("http://127.0.0.1:" + (process.env.FB_AGENT_PORT || 3100) + p, {
    method,
    headers: { "x-agent-key": key, "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(35000),
  });
  const j = await r.json().catch(() => ({}));
  return { status: r.status, json: j };
}
function eclipseFbRoute(method, route, build) {
  app[method](route, requireAuth, async (req, res) => {
    try {
      const { p, body } = build(req);
      const r = await eclipseFbCall(method.toUpperCase(), p, body);
      res.status(r.status).json({ success: r.status < 400, data: r.json });
    } catch (e) {
      res.status(502).json({ success: false, error: "Facebook agent not reachable: " + (e && e.message) });
    }
  });
}
const _fbQ = (req) => { const i = req.url.indexOf("?"); return i >= 0 ? req.url.slice(i) : ""; };
eclipseFbRoute("get", "/api/fb/status", () => ({ p: "/status" }));
eclipseFbRoute("get", "/api/fb/items", (req) => ({ p: "/items" + _fbQ(req) }));
eclipseFbRoute("get", "/api/fb/log", () => ({ p: "/log" }));
eclipseFbRoute("get", "/api/fb/posts", () => ({ p: "/fb/posts" }));
eclipseFbRoute("get", "/api/fb/scheduled", () => ({ p: "/fb/scheduled" }));
eclipseFbRoute("get", "/api/fb/comments/:id", (req) => ({ p: "/fb/comments/" + encodeURIComponent(req.params.id) }));
eclipseFbRoute("post", "/api/fb/draft", (req) => ({ p: "/draft", body: req.body || {} }));
eclipseFbRoute("post", "/api/fb/approve/:id", (req) => ({ p: "/approve/" + encodeURIComponent(req.params.id) }));
eclipseFbRoute("post", "/api/fb/reject/:id", (req) => ({ p: "/reject/" + encodeURIComponent(req.params.id) }));
eclipseFbRoute("post", "/api/fb/retry/:id", (req) => ({ p: "/retry/" + encodeURIComponent(req.params.id) }));
eclipseFbRoute("post", "/api/fb/pause", () => ({ p: "/pause" }));
eclipseFbRoute("post", "/api/fb/resume", () => ({ p: "/resume" }));

app.get("/api/projects", requireAuth, (req, res) => {
  try {
    res.json({
      success: true,
      projects: listProjects(req.user.id)
    });
  } catch (error) {
    console.error("List projects error:", error);
    res.status(500).json({ success: false, error: "Failed to load projects" });
  }
});

app.post("/api/projects", requireAuth, (req, res) => {
  try {
    const name = String(req.body?.name || "").trim();
    const description = String(req.body?.description || "").trim();

    if (!name) {
      return res.status(400).json({
        success: false,
        error: "Project name is required"
      });
    }

    const project = createProject(req.user.id, name, description);

    res.status(201).json({
      success: true,
      project
    });
  } catch (error) {
    console.error("Create project error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to create project"
    });
  }
});

app.get(
  "/api/projects/:id/artifacts/download",
  requireAuth,
  async (req, res) => {
    try {
      const project = getProject(req.params.id, req.user.id);

      if (!project) {
        return res.status(404).json({
          success: false,
          error: "Project not found"
        });
      }

      const requestedPath =
        typeof req.query.path === "string" ? req.query.path : "";

      if (
        !requestedPath ||
        requestedPath.includes("\0") ||
        requestedPath.includes("\\")
      ) {
        return res.status(400).json({
          success: false,
          error: "A valid project-relative file path is required."
        });
      }

      const fsPromises = require("fs/promises");
      const projectRoot = path.resolve(
        WORKSPACE_ROOT,
        "projects",
        project.id
      );

      const rootReal = await fsPromises.realpath(projectRoot);
      const candidate = path.isAbsolute(requestedPath)
        ? path.resolve(requestedPath)
        : path.resolve(projectRoot, requestedPath);

      const candidateRelative = path.relative(projectRoot, candidate);

      if (
        candidate === projectRoot ||
        candidateRelative === ".." ||
        candidateRelative.startsWith(".." + path.sep) ||
        path.isAbsolute(candidateRelative)
      ) {
        return res.status(400).json({
          success: false,
          error: "Path is outside the project workspace."
        });
      }

      const targetReal = await fsPromises.realpath(candidate);
      const realRelative = path.relative(rootReal, targetReal);

      if (
        targetReal === rootReal ||
        realRelative === ".." ||
        realRelative.startsWith(".." + path.sep) ||
        path.isAbsolute(realRelative)
      ) {
        return res.status(403).json({
          success: false,
          error: "Access outside the project workspace is forbidden."
        });
      }

      const stat = await fsPromises.stat(targetReal);

      if (!stat.isFile()) {
        return res.status(400).json({
          success: false,
          error: "The requested path is not a regular file."
        });
      }

      const MAX_DOWNLOAD_BYTES = 50 * 1024 * 1024;

      if (stat.size > MAX_DOWNLOAD_BYTES) {
        return res.status(413).json({
          success: false,
          error: "File exceeds the 50 MB download limit."
        });
      }

      const basename = path.basename(targetReal).replace(/[\r\n"]/g, "_");

      res.setHeader("Content-Type", "application/octet-stream");
      res.setHeader(
        "Content-Disposition",
        'attachment; filename="' + basename + '"'
      );
      res.setHeader("Content-Length", String(stat.size));

      const stream = require("fs").createReadStream(targetReal);

      stream.on("error", (error) => {
        console.error("[PROJECT_ARTIFACT_DOWNLOAD]", error.message);

        if (!res.headersSent) {
          res.status(500).end("Could not read project artifact.");
        } else {
          res.destroy(error);
        }
      });

      stream.pipe(res);
    } catch (error) {
      const status =
        error.code === "ENOENT" ? 404 :
        error.code === "EACCES" ? 403 : 400;

      if (!res.headersSent) {
        res.status(status).json({
          success: false,
          error: status === 404
            ? "Project artifact not found."
            : status === 403
              ? "Access denied."
              : "Could not download project artifact."
        });
      }
    }
  }
);



// Download an artifact from the authenticated user's general workspace.
// The user ID is taken from the verified session, never from request parameters.
app.get(
  "/api/workspace/general/artifacts/download",
  requireAuth,
  async (req, res) => {
    try {
      const fsPromises = require("fs/promises");
      const crypto = require("crypto");

      const requestedPath =
        typeof req.query.path === "string" ? req.query.path : "";

      if (!requestedPath || requestedPath.includes("\0")) {
        return res.status(400).json({
          success: false,
          error: "A valid artifact path is required."
        });
      }

      const userWorkspace = path.resolve(
        WORKSPACE_ROOT,
        "general",
        crypto.createHash("sha256")
          .update(String(req.user.id))
          .digest("hex")
      );

      // Resolve the workspace and requested file to prevent traversal and
      // symlink escapes. Absolute tool-result paths are accepted only when
      // they point inside this authenticated user's workspace.
      const rootReal = await fsPromises.realpath(userWorkspace);
      const candidate = path.isAbsolute(requestedPath)
        ? path.resolve(requestedPath)
        : path.resolve(rootReal, requestedPath);

      const relative = path.relative(rootReal, candidate);

      if (
        !relative ||
        relative === ".." ||
        relative.startsWith(".." + path.sep) ||
        path.isAbsolute(relative)
      ) {
        return res.status(403).json({
          success: false,
          error: "Access outside your general workspace is forbidden."
        });
      }

      const targetReal = await fsPromises.realpath(candidate);
      const realRelative = path.relative(rootReal, targetReal);

      if (
        !realRelative ||
        realRelative === ".." ||
        realRelative.startsWith(".." + path.sep) ||
        path.isAbsolute(realRelative)
      ) {
        return res.status(403).json({
          success: false,
          error: "Access outside your general workspace is forbidden."
        });
      }

      const stat = await fsPromises.stat(targetReal);

      if (!stat.isFile()) {
        return res.status(400).json({
          success: false,
          error: "The requested artifact is not a regular file."
        });
      }

      const MAX_DOWNLOAD_BYTES = 50 * 1024 * 1024;

      if (stat.size > MAX_DOWNLOAD_BYTES) {
        return res.status(413).json({
          success: false,
          error: "File exceeds the 50 MB download limit."
        });
      }

      const basename = path.basename(targetReal).replace(/[\r\n"]/g, "_");

      res.setHeader("Content-Type", "application/octet-stream");
      res.setHeader(
        "Content-Disposition",
        'attachment; filename="' + basename + '"'
      );
      res.setHeader("Content-Length", String(stat.size));

      const stream = fs.createReadStream(targetReal);

      stream.on("error", (error) => {
        console.error("[GENERAL_ARTIFACT_DOWNLOAD]", error.message);

        if (!res.headersSent) {
          res.status(500).end("Could not read general workspace artifact.");
        } else {
          res.destroy(error);
        }
      });

      stream.pipe(res);
    } catch (error) {
      const status =
        error.code === "ENOENT" ? 404 :
        error.code === "EACCES" ? 403 : 400;

      if (!res.headersSent) {
        res.status(status).json({
          success: false,
          error: status === 404
            ? "General workspace artifact not found."
            : status === 403
              ? "Access denied."
              : "Could not download general workspace artifact."
        });
      }
    }
  }
);

// Authenticated file APIs scoped to the selected project.
function validateProjectFilePath(value, allowEmpty = false) {
  if (typeof value !== "string" || value.includes("\0")) {
    throw new Error("Invalid file path");
  }

  const filePath = value.trim().replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");

  if (!filePath) {
    if (allowEmpty) return "";
    throw new Error("File path is required");
  }

  if (
    filePath.split("/").some(part => !part || part === "." || part === "..") ||
    /^[A-Za-z]:/.test(filePath)
  ) {
    throw new Error("Invalid project-relative file path");
  }

  return filePath;
}

app.get("/api/projects/:id/files", requireAuth, async (req, res) => {
  try {
    const projectId = req.params.id;
    if (!getProject(projectId, req.user.id)) {
      return res.status(404).json({ success: false, error: "Project not found" });
    }

    const relativePath = validateProjectFilePath(req.query.path ?? "", true);
    const agent = createProjectAgentSession({ userId: req.user.id, projectId });
    await agent.ensureProject();

    const files = await agent.listProjectFiles(relativePath);
    res.json({ success: true, files });
  } catch (error) {
    const status = error.message === "Project not found" ? 404 : 400;
    res.status(status).json({ success: false, error: error.message || "Could not list project files" });
  }
});

app.get("/api/projects/:id/file", requireAuth, async (req, res) => {
  try {
    const projectId = req.params.id;
    if (!getProject(projectId, req.user.id)) {
      return res.status(404).json({ success: false, error: "Project not found" });
    }

    const filePath = validateProjectFilePath(req.query.path);
    const agent = createProjectAgentSession({ userId: req.user.id, projectId });
    const content = await agent.readProjectFile(filePath);

    res.json({ success: true, path: filePath, content });
  } catch (error) {
    const status = error.message === "Project not found" ? 404 : 400;
    res.status(status).json({ success: false, error: error.message || "Could not read project file" });
  }
});

app.post("/api/projects/:id/file", requireAuth, async (req, res) => {
  try {
    const projectId = req.params.id;
    if (!getProject(projectId, req.user.id)) {
      return res.status(404).json({ success: false, error: "Project not found" });
    }

    const filePath = validateProjectFilePath(req.body?.path);
    const content = typeof req.body?.content === "string" ? req.body.content : null;

    if (content === null) {
      return res.status(400).json({ success: false, error: "File content is required" });
    }

    const agent = createProjectAgentSession({ userId: req.user.id, projectId });
    await agent.writeProjectFile(filePath, content);

    const savedContent = await agent.readProjectFile(filePath);
    if (savedContent !== content) {
      return res.status(500).json({ success: false, error: "Saved file verification failed" });
    }

    res.json({
      success: true,
      path: filePath,
      verified: true,
      bytes: Buffer.byteLength(savedContent, "utf8")
    });
  } catch (error) {
    const status = error.message === "Project not found" ? 404
      : error.message === "File content exceeds 1 MB limit" ? 413
      : 400;

    res.status(status).json({ success: false, error: error.message || "Could not save project file" });
  }
});

app.get("/api/projects/:id", requireAuth, (req, res) => {
  try {
    const project = getProject(req.params.id, req.user.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        error: "Project not found"
      });
    }

    res.json({
      success: true,
      project
    });
  } catch (error) {
    console.error("Get project error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to load project"
    });
  }
});

app.delete("/api/projects/:id", requireAuth, (req, res) => {
  try {
    const deleted = deleteProject(req.user.id, req.params.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: "Project not found"
      });
    }

    res.json({
      success: true
    });
  } catch (error) {
    console.error("Delete project error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to delete project"
    });
  }
});

// Generated images/history
app.get("/api/images", requireAuth, (req, res) => {
  try {
    res.json({
      success: true,
      images: listImages(req.user.id)
    });
  } catch (error) {
    console.error("List images error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to load images"
    });
  }
});

app.post("/api/images", requireAuth, (req, res) => {
  try {
    const image = addImage(req.user.id, {
      name: String(req.body?.name || "Generated Image"),
      path: String(req.body?.path || ""),
      url: String(req.body?.url || ""),
      prompt: String(req.body?.prompt || ""),
      model: String(req.body?.model || "")
    });

    res.status(201).json({
      success: true,
      image
    });
  } catch (error) {
    console.error("Add image error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to save image"
    });
  }
});

app.delete("/api/images/:id", requireAuth, (req, res) => {
  try {
    const deleted = deleteImage(req.user.id, req.params.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: "Image not found"
      });
    }

    res.json({
      success: true
    });
  } catch (error) {
    console.error("Delete image error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to delete image"
    });
  }
});

// Research
app.get("/api/research", requireAuth, (req, res) => {
  try {
    res.json({
      success: true,
      research: listResearch(req.user.id)
    });
  } catch (error) {
    console.error("List research error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to load research"
    });
  }
});

app.post("/api/research", requireAuth, (req, res) => {
  try {
    const query = String(req.body?.query || "").trim();

    if (!query) {
      return res.status(400).json({
        success: false,
        error: "Research query is required"
      });
    }

    const research = createResearch(req.user.id, {
      query
    });

    res.status(201).json({
      success: true,
      research
    });
  } catch (error) {
    console.error("Create research error:", error);
    res.status(500).json({
      success: false,
      error: "Failed to create research"
    });
  }
});


// Search public historical images without requiring a paid image API key.
app.post("/api/research/images", requireAuth, async (req, res) => {
  try {
    const query = String(req.body?.query || "").trim();

    if (!query) {
      return res.status(400).json({
        success: false,
        error: "Image search query is required"
      });
    }

    if (query.length > 300) {
      return res.status(400).json({
        success: false,
        error: "Image search query must be 300 characters or fewer"
      });
    }

    const requestedLimit = Number(req.body?.limit) || 6;
    const limit = Math.min(Math.max(requestedLimit, 1), 10);

    const result = await searchHistoricalImages(query, limit);

    return res.json({
      success: true,
      ...result
    });
  } catch (error) {
    console.error(
      "Historical image search error:",
      error?.message || "Unknown error"
    );

    return res.status(502).json({
      success: false,
      error: "Historical image search is temporarily unavailable"
    });
  }
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    app: "ECLIPSEVEX AI",
    version: "1.0.0",
    ai: {
      provider: process.env.AI_PROVIDER || "mock",
      statusEndpoint: "/api/ai/status"
    }
  });
});

// Conversation History API

app.get("/api/conversations", requireAuth, (req, res) => {
  try {
    const history =
      conversations.listConversations(req.user.id);

    res.json({
      success: true,
      conversations: history
    });
  } catch (error) {
    console.error(
      "Conversation history error:",
      error?.stack || error
    );

    res.status(500).json({
      success: false,
      error: "Failed to load conversation history"
    });
  }
});

app.get("/api/conversations/:id", requireAuth, (req, res) => {
  try {
    const conversation =
      conversations.getConversation(
        req.params.id,
        req.user.id
      );

    if (!conversation) {
      return res.status(404).json({
        success: false,
        error: "Conversation not found"
      });
    }

    res.json({
      success: true,
      conversation
    });
  } catch (error) {
    console.error(
      "Conversation load error:",
      error?.stack || error
    );

    res.status(500).json({
      success: false,
      error: "Failed to load conversation"
    });
  }
});

app.delete("/api/conversations/:id", requireAuth, (req, res) => {
  try {
    const deleted =
      conversations.deleteConversation(
        req.params.id,
        req.user.id
      );

    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: "Conversation not found"
      });
    }

    res.json({
      success: true,
      conversationId: req.params.id
    });
  } catch (error) {
    console.error(
      "Conversation delete error:",
      error?.stack || error
    );

    res.status(500).json({
      success: false,
      error: "Failed to delete conversation"
    });
  }
});

// Pollinations image generation
app.post("/api/images/generate", requireAuth, async (req, res) => {
  try {
    const prompt =
      typeof req.body?.prompt === "string"
        ? req.body.prompt.trim()
        : "";

    const model =
      typeof req.body?.model === "string" && req.body.model.trim()
        ? req.body.model.trim()
        : "flux";

    const width = Number(req.body?.width) || 1024;
    const height = Number(req.body?.height) || 1024;

    const topText =
      typeof req.body?.topText === "string"
        ? req.body.topText.trim().slice(0, 500)
        : "";

    const bottomText =
      typeof req.body?.bottomText === "string"
        ? req.body.bottomText.trim().slice(0, 500)
        : "";

    if (!prompt) {
      return res.status(400).json({
        success: false,
        error: "Image prompt is required"
      });
    }

    if (
      !Number.isInteger(width) ||
      !Number.isInteger(height) ||
      width < 256 ||
      width > 2048 ||
      height < 256 ||
      height > 2048
    ) {
      return res.status(400).json({
        success: false,
        error: "Image dimensions must be whole numbers between 256 and 2048"
      });
    }

    let promptForGeneration = prompt;
    let promptEnhancement = {
      enabled: false,
      enhanced: false,
      category: "general"
    };

    try {
      const { enhancePrompt } = require("./services/ai/prompt-enhancer");
      const enhancement = enhancePrompt(prompt);

      promptForGeneration = enhancement.enhancedPrompt;
      promptEnhancement = {
        enabled: true,
        enhanced: enhancement.enhanced,
        category: enhancement.category
      };
    } catch (enhancementError) {
      console.warn(
        "Image prompt enhancement failed; using original prompt:",
        enhancementError?.message || enhancementError
      );
    }

    const result = await pollinationsProvider.generateImage({
      prompt: promptForGeneration,
      model,
      width,
      height
    });

    const generated = result?.data?.[0];

    if (!generated) {
      throw new Error("Pollinations returned no image");
    }

    const { processGeneratedImage } =
      require("./services/ai/image-pipeline");

    const processed = await processGeneratedImage({
      generated,
      prompt,
      width,
      height,
      topText,
      bottomText
    });

    const imageDataUrl = processed.dataUrl;

    const image = addImage(req.user.id, {
      name: "ECLIPSEVEX Generated Image",
      path: "",
      url: imageDataUrl,
      prompt,
      model,
      mimeType: processed.mimeType
    });

    return res.json({
      success: true,
      image: {
        id: image.id,
        name: image.name,
        url: imageDataUrl,
        prompt,
        model,
        promptEnhancement
      }
    });
  } catch (error) {
    console.error(
      "Pollinations image generation error:",
      error?.stack || error
    );

    return res.status(500).json({
      success: false,
      error:
        error?.response?.data?.error?.message ||
        error?.message ||
        "Image generation failed"
    });
  }
});


/**
 * Edit an uploaded image with Pollinations.
 * Separate from /api/images/generate to preserve existing behavior.
 */
app.post(
  "/api/images/edit",
  requireAuth,
  (req, res, next) => {
    upload.single("image")(req, res, (error) => {
      if (error) {
        if (error.code === "LIMIT_FILE_SIZE") {
          return res.status(413).json({
            success: false,
            error: "Source image must be 10 MB or smaller"
          });
        }

        return res.status(400).json({
          success: false,
          error: "Image upload failed. Check the file and try again."
        });
      }

      next();
    });
  },
  async (req, res) => {
    try {
      const file = req.file;

      if (!file || !Buffer.isBuffer(file.buffer) || !file.buffer.length) {
        return res.status(400).json({
          success: false,
          error: "Upload an image using the image field"
        });
      }

      const allowedMimeTypes = new Set([
        "image/png",
        "image/jpeg",
        "image/webp"
      ]);

      if (!allowedMimeTypes.has(file.mimetype)) {
        return res.status(415).json({
          success: false,
          error: "Only PNG, JPEG, and WebP images are supported"
        });
      }

      // Check image signatures instead of trusting the multipart MIME type.
      const bytes = file.buffer;

      const isPng =
        bytes.length >= 8 &&
        bytes.subarray(0, 8).equals(
          Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
        );

      const isJpeg =
        bytes.length >= 3 &&
        bytes[0] === 0xff &&
        bytes[1] === 0xd8 &&
        bytes[2] === 0xff;

      const isWebp =
        bytes.length >= 12 &&
        bytes.toString("ascii", 0, 4) === "RIFF" &&
        bytes.toString("ascii", 8, 12) === "WEBP";

      const signatureMatches =
        (file.mimetype === "image/png" && isPng) ||
        (file.mimetype === "image/jpeg" && isJpeg) ||
        (file.mimetype === "image/webp" && isWebp);

      if (!signatureMatches) {
        return res.status(400).json({
          success: false,
          error: "The uploaded file does not match its image format"
        });
      }

      const prompt =
        typeof req.body.prompt === "string"
          ? req.body.prompt.trim()
          : "";

      if (!prompt || prompt.length > 4000) {
        return res.status(400).json({
          success: false,
          error: "Provide an editing prompt between 1 and 4000 characters"
        });
      }

      const allowedModels = new Set([
        "black-forest-labs/flux.1-kontext-pro",
        "black-forest-labs/flux.2-klein-4b",
        "openai/gpt-image-1-mini",
        "openai/gpt-image-1.5",
        "openai/gpt-image-2",
        "microsoft/mai-image-2.6",
        "microsoft/mai-image-2.6-flash"
      ]);

      const model =
        typeof req.body.model === "string" && req.body.model.trim()
          ? req.body.model.trim()
          : "black-forest-labs/flux.1-kontext-pro";

      if (!allowedModels.has(model)) {
        return res.status(400).json({
          success: false,
          error: "Unsupported image-editing model"
        });
      }

      function parseDimension(value, fallback) {
        if (value === undefined || value === null || value === "") {
          return fallback;
        }

        const number = Number(value);

        return Number.isInteger(number) &&
          number >= 256 &&
          number <= 2048
          ? number
          : null;
      }

      const width = parseDimension(req.body.width, 1024);
      const height = parseDimension(req.body.height, 1024);

      if (width === null || height === null) {
        return res.status(400).json({
          success: false,
          error: "Width and height must be integers between 256 and 2048"
        });
      }

      const generated = await pollinationsProvider.editImage({
        imageBuffer: file.buffer,
        mimeType: file.mimetype,
        prompt,
        model,
        width,
        height
      });

      const { processGeneratedImage } =
        require("./services/ai/image-pipeline");

      const processed = await processGeneratedImage({
        generated,
        prompt,
        width,
        height
      });

      const image = addImage(req.user.id, {
        name: "ECLIPSEVEX Edited Image",
        path: "",
        url: processed.dataUrl,
        prompt,
        model,
        mimeType: processed.mimeType
      });

      return res.json({
        success: true,
        image: {
          id: image.id,
          name: image.name,
          url: processed.dataUrl,
          prompt,
          model,
          mimeType: processed.mimeType
        }
      });
    } catch (error) {
      // Avoid returning internal stack traces or provider response details.
      console.error(
        "Image editing failed:",
        error?.response?.status || error?.code || error?.message || "Unknown error"
      );

      const status = error?.response?.status;
      const clientError =
        status === 400 || status === 413 || status === 415;

      return res.status(clientError ? status : 502).json({
        success: false,
        error: clientError
          ? "The image or editing request was rejected"
          : "Image editing failed. Check provider configuration and try again."
      });
    }
  }
);

// Self-improvement API
app.get(
  "/api/self-improvement",
  requireAuth,
  (req, res) => {
    try {
      return res.json({
        success: true,
        learnings: getLearnings(),
        errors: getErrors(),
        featureRequests: getFeatureRequests()
      });
    } catch (error) {
      console.error(
        "Self-improvement read error:",
        error?.stack || error
      );

      return res.status(500).json({
        success: false,
        error: "Failed to read self-improvement data"
      });
    }
  }
);

app.post(
  "/api/self-improvement/learning",
  requireAuth,
  (req, res) => {
    try {
      const {
        category,
        title,
        claim,
        scope,
        source,
        guidance,
        patternKey
      } = req.body || {};

      if (!claim || !String(claim).trim()) {
        return res.status(400).json({
          success: false,
          error: "Learning claim is required"
        });
      }

      const entryId = recordLearning({
        category,
        title,
        claim,
        scope,
        source,
        guidance,
        patternKey
      });

      return res.status(201).json({
        success: true,
        entryId
      });
    } catch (error) {
      console.error(
        "Self-improvement learning error:",
        error?.stack || error
      );

      return res.status(500).json({
        success: false,
        error: "Failed to record learning"
      });
    }
  }
);

app.post(
  "/api/self-improvement/error",
  requireAuth,
  (req, res) => {
    try {
      const {
        name,
        summary,
        error,
        command,
        area,
        relatedFiles,
        patternKey
      } = req.body || {};

      if (!summary || !String(summary).trim()) {
        return res.status(400).json({
          success: false,
          error: "Error summary is required"
        });
      }

      const entryId = recordError({
        name,
        summary,
        error,
        command,
        area,
        relatedFiles,
        patternKey
      });

      return res.status(201).json({
        success: true,
        entryId
      });
    } catch (error) {
      console.error(
        "Self-improvement error capture:",
        error?.stack || error
      );

      return res.status(500).json({
        success: false,
        error: "Failed to record error"
      });
    }
  }
);

app.post(
  "/api/self-improvement/feature-request",
  requireAuth,
  (req, res) => {
    try {
      const {
        title,
        description,
        source
      } = req.body || {};

      if (!title || !String(title).trim()) {
        return res.status(400).json({
          success: false,
          error: "Feature request title is required"
        });
      }

      const entryId = recordFeatureRequest({
        title,
        description,
        source
      });

      return res.status(201).json({
        success: true,
        entryId
      });
    } catch (error) {
      console.error(
        "Self-improvement feature request error:",
        error?.stack || error
      );

      return res.status(500).json({
        success: false,
        error: "Failed to record feature request"
      });
    }
  }
);

// Project Agent SSE API

app.get(
  "/api/production/runtime",
  requireAuth,
  async (req, res) => {
    try {
      const result = await inspectRuntime();

      return res.json({
        success: true,
        production: "openmontage",
        ...result
      });
    } catch (error) {
      console.error(
        "Production runtime inspection failed:",
        error
      );

      return res.status(503).json({
        success: false,
        error:
          error.message ||
          "OpenMontage runtime unavailable"
      });
    }
  }
);

app.get(
  "/api/production/pipeline/:pipeline",
  requireAuth,
  async (req, res) => {
    try {
      const pipeline =
        typeof req.params.pipeline === "string"
          ? req.params.pipeline.trim()
          : "";

      if (!pipeline) {
        return res.status(400).json({
          success: false,
          error: "Pipeline name is required"
        });
      }

      const result =
        await inspectPipeline(pipeline);

      return res.json(result);
    } catch (error) {
      console.error(
        "Production pipeline inspection failed:",
        error
      );

      return res.status(404).json({
        success: false,
        error:
          error.message ||
          "Pipeline unavailable"
      });
    }
  }
);

app.post(
  "/api/production",
  requireAuth,
  async (req, res) => {
    try {
      const title =
        typeof req.body?.title === "string"
          ? req.body.title.trim()
          : "";

      const pipelineType =
        typeof req.body?.pipelineType === "string" &&
        req.body.pipelineType.trim()
          ? req.body.pipelineType.trim()
          : "animation";

      const projectId =
        typeof req.body?.projectId === "string" &&
        req.body.projectId.trim()
          ? req.body.projectId.trim()
          : null;

      if (!title) {
        return res.status(400).json({
          success: false,
          error: "Production title is required"
        });
      }

      if (projectId) {
        const project =
          getProject(
            projectId,
            req.user.id
          );

        if (!project) {
          return res.status(404).json({
            success: false,
            error: "Project not found"
          });
        }
      }

      const job =
        createProductionJob({
          userId: req.user.id,
          projectId,
          title,
          pipelineType
        });

      return res.status(201).json({
        success: true,
        job
      });
    } catch (error) {
      console.error(
        "Production job creation failed:",
        error
      );

      return res.status(400).json({
        success: false,
        error:
          error.message ||
          "Unable to create production job"
      });
    }
  }
);

app.post(
  "/api/production/:id/initialize",
  requireAuth,
  async (req, res) => {
    try {
      const job =
        getProductionJob(
          req.params.id,
          req.user.id
        );

      if (!job) {
        return res.status(404).json({
          success: false,
          error: "Production job not found"
        });
      }

      if (job.projectId) {
        const project =
          getProject(
            job.projectId,
            req.user.id
          );

        if (!project) {
          return res.status(404).json({
            success: false,
            error: "Associated project not found"
          });
        }
      }

      const result =
        await initializeJob(job);

      return res.json(result);
    } catch (error) {
      console.error(
        "Production initialization failed:",
        error
      );

      return res.status(500).json({
        success: false,
        error:
          error.message ||
          "Unable to initialize production"
      });
    }
  }
);

app.get(
  "/api/production/:id",
  requireAuth,
  async (req, res) => {
    try {
      const job =
        getProductionJob(
          req.params.id,
          req.user.id
        );

      if (!job) {
        return res.status(404).json({
          success: false,
          error: "Production job not found"
        });
      }

      return res.json({
        success: true,
        job
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        error:
          error.message ||
          "Unable to read production job"
      });
    }
  }
);

app.get(
  "/api/production/:id/checkpoint",
  requireAuth,
  async (req, res) => {
    try {
      const job =
        getProductionJob(
          req.params.id,
          req.user.id
        );

      if (!job) {
        return res.status(404).json({
          success: false,
          error: "Production job not found"
        });
      }

      const checkpoint =
        await getJobCheckpoint(job);

      return res.json(checkpoint);
    } catch (error) {
      console.error(
        "Production checkpoint lookup failed:",
        error
      );

      return res.status(500).json({
        success: false,
        error:
          error.message ||
          "Unable to read production checkpoint"
      });
    }
  }
);

app.post(
  "/api/video/generate",
  requireAuth,
  async (req, res) => {
    try {
      const prompt =
        typeof req.body?.prompt === "string"
          ? req.body.prompt.trim()
          : "";

      const provider =
        typeof req.body?.provider === "string"
          ? req.body.provider.trim()
          : "veo";

      const duration =
        typeof req.body?.duration === "string"
          ? req.body.duration.trim()
          : "8s";

      const aspectRatio =
        typeof req.body?.aspectRatio === "string"
          ? req.body.aspectRatio.trim()
          : "16:9";

      const resolution =
        typeof req.body?.resolution === "string"
          ? req.body.resolution.trim()
          : "1080p";

      const generateAudio =
        req.body?.generateAudio === undefined
          ? true
          : Boolean(req.body.generateAudio);

      const projectId =
        typeof req.body?.projectId === "string" &&
        req.body.projectId.trim()
          ? req.body.projectId.trim()
          : null;

      if (!prompt) {
        return res.status(400).json({
          success: false,
          error: "Video prompt is required"
        });
      }

      if (!["veo", "gemini_omni"].includes(provider)) {
        return res.status(400).json({
          success: false,
          error: "Unsupported video provider"
        });
      }

      if (projectId) {
        const project = getProject(
          projectId,
          req.user.id
        );

        if (!project) {
          return res.status(404).json({
            success: false,
            error: "Project not found"
          });
        }
      }

      const result = await generateVideo({
        userId: req.user.id,
        prompt,
        provider,
        duration,
        aspectRatio,
        resolution,
        generateAudio,
        projectId
      });

      return res.status(200).json({
        success: true,
        video: {
          id: result.videoId,
          provider: result.provider,
          tool: result.tool,
          url: `/api/video/${result.videoId}`,
          sizeBytes: result.size_bytes,
          data: result.data || null
        }
      });
    } catch (error) {
      const message =
        error?.message ||
        String(error);

      console.error(
        "Video generation failed:",
        error?.stack || error
      );

      const quotaError =
        /RESOURCE_EXHAUSTED/i.test(message) ||
        /quota/i.test(message) ||
        /\b429\b/.test(message);

      if (quotaError) {
        return res.status(429).json({
          success: false,
          error: "Video provider quota is exhausted",
          provider: req.body?.provider || "veo",
          retryable: false,
          details: message
        });
      }

      return res.status(500).json({
        success: false,
        error: message || "Video generation failed"
      });
    }
  }
);

app.get(
  "/api/video/:id",
  requireAuth,
  async (req, res) => {
    try {
      const videoId =
        typeof req.params?.id === "string"
          ? req.params.id.trim()
          : "";

      if (!videoId) {
        return res.status(400).json({
          success: false,
          error: "Video ID is required"
        });
      }

      const video = getGeneratedVideo(
        videoId,
        req.user.id
      );

      if (!video) {
        return res.status(404).json({
          success: false,
          error: "Video not found"
        });
      }

      const fs = require("fs");
      const path = require("path");

      const openmontageRoot = path.resolve(
        process.env.OPENMONTAGE_ROOT ||
        path.join(
          process.env.HOME ||
            "/data/data/com.termux/files/home",
          "OpenMontage"
        )
      );

      const outputPath = path.resolve(video.outputPath);

      const relativePath = path.relative(
        openmontageRoot,
        outputPath
      );

      if (
        relativePath.startsWith("..") ||
        path.isAbsolute(relativePath)
      ) {
        return res.status(403).json({
          success: false,
          error: "Invalid video path"
        });
      }

      if (!fs.existsSync(outputPath)) {
        return res.status(404).json({
          success: false,
          error: "Video file is no longer available"
        });
      }

      const stat = fs.statSync(outputPath);

      if (!stat.isFile()) {
        return res.status(404).json({
          success: false,
          error: "Video file is invalid"
        });
      }

      res.setHeader("Content-Type", "video/mp4");
      res.setHeader(
        "Content-Length",
        String(stat.size)
      );
      res.setHeader(
        "Content-Disposition",
        `inline; filename="${videoId}.mp4"`
      );
      res.setHeader(
        "Cache-Control",
        "private, no-store"
      );
      res.setHeader(
        "Accept-Ranges",
        "bytes"
      );

      const stream = fs.createReadStream(
        outputPath
      );

      stream.on("error", (error) => {
        console.error(
          "Video stream failed:",
          error
        );

        if (!res.headersSent) {
          res.status(500).json({
            success: false,
            error: "Video streaming failed"
          });
        } else {
          res.destroy(error);
        }
      });

      stream.pipe(res);
    } catch (error) {
      console.error(
        "Video delivery failed:",
        error?.stack || error
      );

      if (!res.headersSent) {
        return res.status(500).json({
          success: false,
          error: "Video delivery failed"
        });
      }

      res.destroy(error);
    }
  }
);

app.post(
  "/api/agent/run",
  requireAuth,
  async (req, res) => {
    const projectId =
      typeof req.body?.projectId === "string"
        ? req.body.projectId.trim()
        : "";

    const buildCommand =
      typeof req.body?.buildCommand === "string" &&
      req.body.buildCommand.trim()
        ? req.body.buildCommand.trim()
        : "auto";

    const task =
      typeof req.body?.task === "string"
        ? req.body.task.trim()
        : "";

    const correction =
      typeof req.body?.correction === "string"
        ? req.body.correction.trim()
        : "";

    const featureRequest =
      typeof req.body?.featureRequest === "string"
        ? req.body.featureRequest.trim()
        : "";

    if (!projectId) {
      return res.status(400).json({
        success: false,
        error: "Project ID is required"
      });
    }

    if (correction) {
      recordLearning({
        category: "correction",
        title: "User correction during agent run",
        claim: correction,
        scope: "ECLIPSEVEX AI agent workflow",
        source: "user",
        guidance:
          "Apply this correction to future agent decisions when the same scope and context recur.",
        patternKey: "agent.user-correction"
      });
    }

    if (featureRequest) {
      recordFeatureRequest({
        title: "Agent feature request",
        description: featureRequest,
        source: "user"
      });
    }

    const project = getProject(
      projectId,
      req.user.id
    );

    if (!project) {
      return res.status(404).json({
        success: false,
        error: "Project not found"
      });
    }

    const allowedBuildCommands = new Set([
      "auto",
      "static validate",
      "npm run build",
      "npm test",
      "npm run test",
      "npm run lint"
    ]);

    if (!allowedBuildCommands.has(buildCommand)) {
      return res.status(400).json({
        success: false,
        error: `Build command is not allowed: ${buildCommand}`
      });
    }

    let streamStarted = false;

    try {
      res.setHeader(
        "Content-Type",
        "text/event-stream; charset=utf-8"
      );
      res.setHeader(
        "Cache-Control",
        "no-cache, no-transform"
      );
      res.setHeader(
        "Connection",
        "keep-alive"
      );
      res.setHeader(
        "X-Accel-Buffering",
        "no"
      );

      if (typeof res.flushHeaders === "function") {
        res.flushHeaders();
      }

      streamStarted = true;

      const sendEvent = event => {
        if (
          res.writableEnded ||
          res.destroyed
        ) {
          return;
        }

        res.write(
          `data: ${JSON.stringify(event)}\n\n`
        );
      };

      const agent =
        createProjectAgentSession({
          userId: req.user.id,
          projectId,

          onEvent: event => {
            /*
             * Only high-level workflow information is
             * sent to the client. Private model reasoning
             * is never forwarded.
             */
            const safeEvent = {
              type: event.type,
              timestamp: event.timestamp,
              status: event.status || null,
              command: event.command || null,
              path: event.path || null,
              attempt: event.attempt ?? null,
              code: event.code ?? null,
              success:
                typeof event.success === "boolean"
                  ? event.success
                  : undefined,

              // Forward artifact metadata, not private model reasoning.
              files: Array.isArray(event.files)
                ? event.files
                    .filter(file => typeof file === "string")
                    .map(file => file.slice(0, 1000))
                    .slice(0, 100)
                : undefined,
              summary:
                typeof event.summary === "string"
                  ? event.summary.slice(0, 2000)
                  : undefined,
              changedFiles:
                Number.isInteger(event.changedFiles)
                  ? event.changedFiles
                  : undefined,
              buildSuccess:
                typeof event.buildSuccess === "boolean"
                  ? event.buildSuccess
                  : undefined,
              repairRequired:
                typeof event.repairRequired === "boolean"
                  ? event.repairRequired
                  : undefined
            };

            sendEvent(safeEvent);
          }
        });

      sendEvent({
        type: "agent_start",
        projectId,
        buildCommand
      });

      const orchestration =
        await createAgentOrchestrator({
          agent,
          task:
            task ||
            "Run the requested ECLIPSEVEX AI project workflow"
        }).prepare();

      /*
       * Load actual existing project source files so OpenJarvis
       * can implement the requested change against the real project.
       */
      const implementationContext = [];

      const listedFiles = Array.isArray(orchestration.files)
        ? orchestration.files
        : [];

      for (const entry of listedFiles.slice(0, 20)) {
        const relativePath =
          typeof entry === "string"
            ? entry
            : entry && typeof entry.path === "string"
              ? entry.path
              : "";

        if (!relativePath || relativePath.endsWith("/")) {
          continue;
        }

        try {
          const content =
            await agent.readProjectFile(relativePath);

          implementationContext.push({
            path: relativePath,
            content: String(content || "")
          });
        } catch (readError) {
          console.warn(
            `[AGENT] Could not read project file ${relativePath}:`,
            readError.message
          );
        }
      }

      const selfImprovementPlan = [
        "Use the existing ECLIPSEVEX AI project workflow.",
        "Review relevant self-improvement history before making decisions.",
        orchestration.selfImprovement.relevantLearnings.length
          ? `Relevant learnings:\n${orchestration.selfImprovement.relevantLearnings.join("\n\n")}`
          : "No directly relevant learnings were found.",
        orchestration.selfImprovement.relatedErrors.length
          ? `Related previous errors:\n${orchestration.selfImprovement.relatedErrors.join("\n\n")}`
          : "No directly related previous errors were found.",
        orchestration.selfImprovement.relatedFeatureRequests.length
          ? `Related feature requests:\n${orchestration.selfImprovement.relatedFeatureRequests.join("\n\n")}`
          : "No directly related feature requests were found."
      ].join("\n\n");

      const result =
        await runAgentWorkflow({
          agent,
          task:
            task ||
            "Run the requested ECLIPSEVEX AI project workflow",
          buildCommand,
          maxRepairAttempts: 3,
          plan: selfImprovementPlan,

          /*
           * Generate and apply the requested project change before
           * the first build. OpenJarvis proposes complete file contents;
           * the project-agent session performs the actual filesystem writes.
           */
          implement: async ({
          agent,
          task: implementationTask,
          plan,
          onEvent
        }) => {
          const generatedImplementation =
            await createProjectImplementation({
              agent,
              task:
                implementationTask ||
                task ||
                "Run the requested ECLIPSEVEX AI project workflow",
              plan,
              contextFiles: implementationContext,
              onEvent
            });

          const implementation =
            await applyProjectImplementation({
              agent,
              implementation: generatedImplementation
            });

          sendEvent({
            type: "implementation_generated",
            summary:
              implementation.summary ||
              generatedImplementation.summary ||
              null,
            changedFiles:
              implementation.changedFiles ??
              generatedImplementation.changedFiles ??
              0,
            files:
              implementation.writtenFiles ||
              generatedImplementation.writtenFiles ||
              []
          });

          return {
            ...generatedImplementation,
            ...implementation
          };
        },

        repair: async ({
            agent,
            attempt,
            build
          }) => {
            const repair =
              await applyOpenJarvisRepair({
                agent,
                build,
                attempt
              });

            sendEvent({
              type: "repair_generated",
              attempt,
              summary:
                repair.summary || null,
              changedFiles:
                repair.changedFiles || 0,
              files:
                repair.files.map(
                  file => file.path
                )
            });

            return repair;
          }
        });

      sendEvent({
        type: "agent_complete",
        success: result.success,
        attempts: result.attempts,
        buildSuccess:
          result.build?.success || false,
        repairRequired:
          result.repairRequired || false
      });

      sendEvent({
        type: "done"
      });

      if (
        !res.writableEnded &&
        !res.destroyed
      ) {
        res.end();
      }
    } catch (error) {
      console.error(
        "Project agent error:",
        error?.stack || error
      );

      if (!streamStarted) {
        return res.status(500).json({
          success: false,
          error:
            error?.message ||
            "Project agent failed"
        });
      }

      sendEvent({
        type: "error",
        error:
          error?.message ||
          "Project agent failed"
      });

      if (
        !res.writableEnded &&
        !res.destroyed
      ) {
        res.end();
      }
    }
  }
);


/*
 * Native Android project preview.
 *
 * Returns the selected user's actual project index.html with local
 * CSS/JS resources inlined so the Android WebView can render it
 * without exposing the project filesystem directly.
 */
app.get(
  "/api/projects/:id/preview",
  requireAuth,
  async (req, res) => {
    try {
      const projectId =
        typeof req.params.id === "string"
          ? req.params.id.trim()
          : "";

      if (!projectId) {
        return res.status(400).json({
          success: false,
          error: "Project ID is required"
        });
      }

      const project = getProject(
        projectId,
        req.user.id
      );

      if (!project) {
        return res.status(404).json({
          success: false,
          error: "Project not found"
        });
      }

      const agent =
        createProjectAgentSession({
          userId: req.user.id,
          projectId
        });

      await agent.ensureProject();

      let html = "";

      try {
        html = await agent.readProjectFile("index.html");
      } catch {
        return res.status(404).json({
          success: false,
          error: "Project does not contain index.html"
        });
      }

      html = String(html || "");

      /*
       * Inline local stylesheets.
       */
      const cssPattern =
        /<link\b([^>]*?)\bhref=["']([^"']+\.css(?:\?[^"']*)?)["']([^>]*)>/gi;

      html = await replaceAsync(
        html,
        cssPattern,
        async (full, before, href, after) => {
          if (
            !href ||
            href.startsWith("/") ||
            href.startsWith("http://") ||
            href.startsWith("https://") ||
            href.startsWith("//") ||
            href.startsWith("data:")
          ) {
            return full;
          }

          const cleanHref = href.split("?")[0].split("#")[0];

          try {
            const css = await agent.readProjectFile(cleanHref);

            return `<style data-eclipsevex-source="${escapeHtmlAttribute(cleanHref)}">\n${css}\n</style>`;
          } catch {
            return full;
          }
        }
      );

      /*
       * Inline local JavaScript.
       */
      const jsPattern =
        /<script\b([^>]*?)\bsrc=["']([^"']+\.js(?:\?[^"']*)?)["']([^>]*)>\s*<\/script>/gi;

      html = await replaceAsync(
        html,
        jsPattern,
        async (full, before, src, after) => {
          if (
            !src ||
            src.startsWith("/") ||
            src.startsWith("http://") ||
            src.startsWith("https://") ||
            src.startsWith("//") ||
            src.startsWith("data:")
          ) {
            return full;
          }

          const cleanSrc = src.split("?")[0].split("#")[0];

          try {
            const js = await agent.readProjectFile(cleanSrc);

            return `<script data-eclipsevex-source="${escapeHtmlAttribute(cleanSrc)}">\n${js}\n</script>`;
          } catch {
            return full;
          }
        }
      );

      res.json({
        success: true,
        project: {
          id: project.id,
          name: project.name
        },
        html
      });
    } catch (error) {
      console.error(
        "Project preview error:",
        error?.stack || error
      );

      res.status(500).json({
        success: false,
        error: error?.message || "Unable to generate project preview"
      });
    }
  }
);

async function replaceAsync(
  value,
  regex,
  replacer
) {
  const matches = [];
  let match;

  while ((match = regex.exec(value)) !== null) {
    matches.push({
      index: match.index,
      length: match[0].length,
      match
    });
  }

  if (!matches.length) {
    return value;
  }

  let output = "";
  let cursor = 0;

  for (const item of matches) {
    output += value.slice(
      cursor,
      item.index
    );

    output += await replacer(
      item.match[0],
      ...item.match.slice(1)
    );

    cursor =
      item.index +
      item.length;
  }

  output += value.slice(cursor);

  return output;
}

function escapeHtmlAttribute(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// Streaming Chat API
app.post(
  "/api/chat/stream",
  requireAuth,
  upload.fields([
    { name: "files", maxCount: 10 },
    { name: "file", maxCount: 1 }
  ]),
  async (req, res) => {
    const message = typeof req.body.message === "string"
      ? req.body.message.trim()
      : "";

    const model = req.body.model || "ECLIPSEVEX Auto";
  const projectId =
    typeof req.body.projectId === "string"
      ? req.body.projectId.trim()
      : "";

  const workspace = projectId
    ? path.join(WORKSPACE_ROOT, "projects", projectId)
    : path.join(
        WORKSPACE_ROOT,
        "general",
        require("crypto").createHash("sha256")
          .update(String(req.user.id))
          .digest("hex")
      );

  if (projectId && !getProject(projectId, req.user.id)) {
    return res.status(403).json({
      success: false,
      error: "Project not found or access denied"
    });
  }
  await fs.promises.mkdir(workspace, { recursive: true });


    const uploadedFiles = [
      ...(req.files?.files || []),
      ...(req.files?.file || [])
    ];

    if (uploadedFiles.length > 10) {
      return res.status(400).json({
        success: false,
        error: "Maximum 10 attachments are allowed per message"
      });
    }

    const files = uploadedFiles;
    const file = files[0] || null;

    const requestedConversationId =
      typeof req.body.conversationId === "string"
        ? req.body.conversationId.trim()
        : "";

    if (!message && files.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Message or file is required"
      });
    }

    let streamStarted = false;

    try {
      let conversation;

      if (requestedConversationId) {
        conversation = conversations.getConversation(
          requestedConversationId,
          req.user.id
        );

        if (!conversation) {
          return res.status(404).json({
            success: false,
            error: "Conversation not found"
          });
        }
      } else {
        conversation = conversations.createConversation(req.user.id, model);
      }

      let aiMessage = message;

      if (files.length > 0) {
        const attachmentSummary = files
          .map(
            (item, index) =>
              `${index + 1}. ${item.originalname} (${item.mimetype || "application/octet-stream"}, ${item.size} bytes)`
          )
          .join("\n");

        aiMessage = (message ? `${message}\n\nAttached files:\n${attachmentSummary}` : `Please analyze the attached files:\n${attachmentSummary}`) + eclipseAttachmentContents(files);
      }

      const history = conversations.getRecentMessages(
        conversation.id,
        req.user.id,
        20
      ) || [];
    eclipseAttachPageToHistory(history, conversation, message, req.user.id);

      
      const conversationMessage = aiMessage;
      const slashCommand = slashCommands.parseSlashCommand(message);
      const directSlashResponse =
        slashCommands.getDirectSlashResponse(slashCommand);
      const _cp = require("./services/copilot/chat");
      const _cpPrompt = _cp.parse(message);
      if (_cpPrompt !== null) {
        _cp.startSse(res);
        conversations.addMessage(conversation.id, req.user.id, "user", eclipseSavedUserText(message, files), { model });
        _cp.sse(res, { type: "start", conversationId: conversation.id, model, provider: "local" });
        const _cpText = await _cp.answer(req, _cpPrompt);
        conversations.addMessage(conversation.id, req.user.id, "assistant", _cpText, { model, provider: "local" });
        _cp.sse(res, { type: "content", content: _cpText });
        _cp.sse(res, { type: "done", conversationId: conversation.id, model, provider: "local", response: _cpText });
        res.end();
        return;
      }

      if (directSlashResponse !== null) {
        res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
        res.setHeader("Cache-Control", "no-cache, no-transform");
        res.setHeader("Connection", "keep-alive");
        res.setHeader("X-Accel-Buffering", "no");
        if (typeof res.flushHeaders === "function") res.flushHeaders();

        const sendDirectEvent = (event) => {
          if (!res.writableEnded && !res.destroyed) {
            res.write("data: " + JSON.stringify(event) + "\n\n");
          }
        };

        conversations.addMessage(
          conversation.id, req.user.id, "user", eclipseSavedUserText(message, files), { model }
        );
        conversations.addMessage(
          conversation.id, req.user.id, "assistant", directSlashResponse,
          { model, provider: "local" }
        );

        sendDirectEvent({
          type: "start",
          conversationId: conversation.id,
          model,
          provider: "local"
        });
        sendDirectEvent({
          type: "content",
          content: directSlashResponse
        });
        sendDirectEvent({
          type: "done",
          conversationId: conversation.id,
          model,
          provider: "local",
          response: directSlashResponse
        });

        res.end();
        return;
      }

      aiMessage = require("./services/ai/skill-inject").injectSkill(aiMessage, (() => { try { return conversation.id; } catch { return null; } })());
    if (slashCommand && slashCommand.requiresTools) {
        aiMessage = slashCommands.buildCommandPrompt(
          slashCommand, aiMessage
        );
        console.log("[SLASH_COMMAND_ROUTE]", {
          command: slashCommand.name,
          selectedProvider: "openjarvis",
          conversationId: conversation.id
        });
      }

const intentResult = await classifyIntentFastFirst(aiMessage, files);
      const intent = intentResult.intent;

      console.log("[INTENT_CLASSIFICATION]", {
        conversationId: conversation.id,
        model,
        intent,
        source: intentResult.source,
        hasFiles: files.length > 0
      });

      const explicitlyRequestedProvider =
      typeof req.body.provider === "string"
        ? req.body.provider.trim().toLowerCase()
        : "";

    const openJarvisModels = [
      "OpenJarvis",
      "ECLIPSEVEX Auto",
      "ECLIPSEVEX Fast",
      "ECLIPSEVEX Code",
      "ECLIPSEVEX Debug",
      "ECLIPSEVEX Builder"
    ];

    let provider;

    aiMessage = require("./services/ai/skill-inject").injectSkill(aiMessage, (() => { try { return conversation.id; } catch { return null; } })());
    if (slashCommand && slashCommand.requiresTools) {
      provider = "openjarvis";
    } else if (explicitlyRequestedProvider === "openjarvis") {
      provider = "openjarvis";
    } else if (explicitlyRequestedProvider === "freellmapi") {
      provider = "freellmapi";
    } else if (explicitlyRequestedProvider === "picoclaw") {
      provider = "picoclaw";
    } else if (openJarvisModels.includes(model)) {
      provider = "openjarvis";
    } else if (model === "ECLIPSEVEX Fast") {
      provider = shouldUseOpenJarvis({
        message: aiMessage,
        files,
        projectId
      })
        ? "openjarvis"
        : "freellmapi";
    } else {
      provider = "freellmapi";
    }

    console.log("[STREAM_PROVIDER_DIAGNOSTIC]", {
        model,
        requestedProvider: req.body.provider || null,
        selectedProvider: provider
      });

      /*
       * Haystack owns semantic intent.
       * video_generation is routed to the existing OpenMontage
       * production service instead of an AI chat provider.
       */
      if (
      intent !== "video_generation" &&
      provider === "picoclaw" &&
      process.env.PICOCLAW_ENABLED !== "true"
    ) {
      return res.status(403).json({
        success: false,
        code: "PICOCLAW_DISABLED",
        error: "PicoClaw is disabled on this server."
      });
    }

    if (intent === "video_generation") {
        res.setHeader(
          "Content-Type",
          "text/event-stream; charset=utf-8"
        );
        res.setHeader("Cache-Control", "no-cache, no-transform");
        res.setHeader("Connection", "keep-alive");
        res.setHeader("X-Accel-Buffering", "no");

        if (typeof res.flushHeaders === "function") {
          res.flushHeaders();
        }

        streamStarted = true;

        const sendVideoEvent = (event) => {
          if (res.writableEnded || res.destroyed) return;

          res.write(
            `data: ${JSON.stringify(event)}\n\n`
          );
        };

        sendVideoEvent({
          type: "start",
          conversationId: conversation.id,
          model,
          provider: "openmontage",
          intent
        });

        const videoProvider =
          typeof req.body.videoProvider === "string" &&
          ["veo", "gemini_omni"].includes(
            req.body.videoProvider.trim()
          )
            ? req.body.videoProvider.trim()
            : "veo";

        const videoDuration =
          typeof req.body.duration === "string" &&
          req.body.duration.trim()
            ? req.body.duration.trim()
            : "8s";

        const videoAspectRatio =
          typeof req.body.aspectRatio === "string" &&
          req.body.aspectRatio.trim()
            ? req.body.aspectRatio.trim()
            : "16:9";

        const videoResolution =
          typeof req.body.resolution === "string" &&
          req.body.resolution.trim()
            ? req.body.resolution.trim()
            : "1080p";

        const generateAudio =
          req.body.generateAudio === undefined
            ? true
            : Boolean(req.body.generateAudio);

        try {
          const generated = await generateVideo({
            userId: req.user.id,
            prompt: aiMessage,
            provider: videoProvider,
            duration: videoDuration,
            aspectRatio: videoAspectRatio,
            resolution: videoResolution,
            generateAudio,
            projectId: projectId || null
          });

          const video = {
            id: generated.videoId,
            provider: generated.provider,
            tool: generated.tool,
            url: `/api/video/${generated.videoId}`,
            sizeBytes:
              generated.sizeBytes ??
              generated.size_bytes ??
              null,
            data: generated.data || null
          };

          const videoResponse =
            "Video generated successfully.";

          conversations.addMessage(
            conversation.id,
            req.user.id,
            "user",
            conversationMessage,
            {
              model,
              intent
            }
          );

          conversations.addMessage(
            conversation.id,
            req.user.id,
            "assistant",
            videoResponse,
            {
              model,
              provider: "openmontage",
              intent,
              videoId: generated.videoId,
              videoProvider: generated.provider,
              videoUrl: video.url
            }
          );

          sendVideoEvent({
            type: "done",
            conversationId: conversation.id,
            model,
            provider: "openmontage",
            intent,
            response: videoResponse,
            video
          });

          if (!res.writableEnded && !res.destroyed) {
            res.end();
          }

          return;
        } catch (error) {
          const message =
            error?.message ||
            String(error);

          console.error(
            "OpenMontage video generation from chat stream failed:",
            error?.stack || error
          );

          const quotaError =
            /RESOURCE_EXHAUSTED|quota|rate.?limit/i.test(
              message
            );

          sendVideoEvent({
            type: "error",
            code: quotaError
              ? "VIDEO_QUOTA_EXHAUSTED"
              : "VIDEO_GENERATION_FAILED",
            error: quotaError
              ? "Video generation quota is currently exhausted."
              : "Video generation failed. Please try again later."
          });

          if (!res.writableEnded && !res.destroyed) {
            res.end();
          }

          return;
        }
      }

      if (provider === "freellmapi" || provider === "picoclaw") {
      res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.setHeader("Connection", "keep-alive");
      res.setHeader("X-Accel-Buffering", "no");

      if (typeof res.flushHeaders === "function") {
        res.flushHeaders();
      }

      streamStarted = true;

      const sendFastEvent = (event) => {
        if (res.writableEnded || res.destroyed) return;
        res.write(`data: ${JSON.stringify(event)}\n\n`);
      };

      sendFastEvent({
        type: "start",
        conversationId: conversation.id,
        model,
        provider,
        intent
      });

      const result = await generateResponse({
        message: aiMessage,
        model,
        provider,
        file,
        files,
        history,
        projectId,
        workspace
      });

      const responseText = String(result?.response || "");

      conversations.addMessage(
        conversation.id,
        req.user.id,
        "user",
        conversationMessage,
        { model }
      );

      conversations.addMessage(
        conversation.id,
        req.user.id,
        "assistant",
        responseText,
        {
          model,
          provider: result?.provider || provider,
          usage: result?.usage || null,
          complexity: result?.complexity || null,
          fileName: file ? file.originalname : null,
          attachment: file
            ? {
                name: file.originalname,
                type: file.mimetype,
                size: file.size
              }
            : null
        }
      );

      if (responseText) {
        sendFastEvent({
          type: "content",
          content: responseText
        });
      }

      sendFastEvent({
        type: "done",
        conversationId: conversation.id,
        model: result?.model || model,
        provider: result?.provider || provider,
        usage: result?.usage || null,
        complexity: result?.complexity || null,
        response: responseText,
        file: file
          ? {
              name: file.originalname,
              type: file.mimetype,
              size: file.size
            }
          : null,
        attachments: files.map((item) => ({
          name: item.originalname,
          type: item.mimetype || "application/octet-stream",
          size: item.size
        }))
      });

      if (!res.writableEnded && !res.destroyed) {
        res.end();
      }

      return;
    }

    if (provider !== "openjarvis") {
      return res.status(400).json({
        success: false,
        error: `Streaming is not currently supported for provider "${provider}"`
      });
    }

    const streamModel =
        process.env.OPENJARVIS_MODEL || "gemini-flash-lite-latest";

      res.setHeader(
        "Content-Type",
        "text/event-stream; charset=utf-8"
      );
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.setHeader("Connection", "keep-alive");
      res.setHeader("X-Accel-Buffering", "no");

      if (typeof res.flushHeaders === "function") {
        res.flushHeaders();
      }

      streamStarted = true;

      const sendEvent = (event) => {
        if (res.writableEnded || res.destroyed) return;

        res.write(
          `data: ${JSON.stringify(event)}\n\n`
        );
      };

      sendEvent({
        type: "start",
        conversationId: conversation.id,
        model,
        provider,
        intent
      });

      let assistantText = "";
      const generatedArtifacts = [];
      const eclipseToolLog = [];
      const eclipseFileLog = [];

      try { global.__eclipseActs = global.__eclipseActs || {}; global.__eclipseActs[req.user.id] = { at: Date.now(), list: [] }; } catch (e) {} // ECLIPSE_HIST_3
      await streamResponse({
        message: aiMessage,
        model: streamModel,
        provider,
        file,
        files,
        history,
        projectId,
        workspace,
        onChunk: async (event) => {
          try { eclipseCollectAct(req, event); } catch (e) {} // ECLIPSE_HIST_3
          if (event.type === "activity") {
            // ECLIPSE_PHASE_1: label from the real order of events only
            let eclipseStatus = event.status || "Agent working";
            if (event.phase === "thinking" && !event.tool && res.__eclipseLastTool) {
              eclipseStatus = "Model working after " + res.__eclipseLastTool + "…";
            }
            sendEvent({
              type: "activity",
              phase: event.phase || "agent",
              status: eclipseStatus,
              tool: event.tool || null
            });

            return;
          }

          if (event.type === "tool_result" && (event.tool === "render_html" || event.tool === "file_write") && eclipseWantsPromptOnly()) { console.log("[PROMPT_ONLY] skipped", event.tool); return; }
          if (event.type === "tool_result") {
            if (event.tool) res.__eclipseLastTool = event.tool;
            try { // ECLIPSE_HIST_1
              const p = event.metadata && event.metadata.path;
              eclipseToolLog.push({
                tool: event.tool || null,
                success: event.success !== false,
                status: event.status || null,
                latency: event.latency ?? null,
                detail: typeof p === "string" ? path.basename(p) : String(event.arguments || "").slice(0, 120)
              });
            } catch {}
            if (event.tool === "render_html") {
              console.log("[RENDER_HTML_HANDOFF]", JSON.stringify({
                success: event.success !== false,
                metadataKeys: Object.keys(event.metadata || {}),
                artifactKeys: Object.keys(event.metadata?.artifact || {}),
                artifactId: event.metadata?.artifact?.id || null,
                hasTitle: typeof event.metadata?.artifact?.title === "string",
                hasHtml: typeof event.metadata?.artifact?.html === "string",
                htmlBytes: typeof event.metadata?.artifact?.html === "string"
                  ? Buffer.byteLength(event.metadata.artifact.html, "utf8")
                  : 0
              }));
            }

            if (
              event.tool === "render_html" &&
              event.success !== false &&
              event.metadata?.artifact &&
              typeof event.metadata.artifact.id === "string" &&
              /^[a-f0-9]{32}$/i.test(event.metadata.artifact.id) &&
              typeof event.metadata.artifact.title === "string" &&
              typeof event.metadata.artifact.html === "string" &&
              Buffer.byteLength(event.metadata.artifact.html, "utf8") <= 200000
            ) {
              const a = event.metadata.artifact;
              const artifact = {
                id: a.id,
                title: a.title.slice(0, 160),
                kind: "html",
                html: eclipseGuardHtml(a.html),
                mimeType: "text/html"
              };
              const existingIndex = generatedArtifacts.findIndex(
                (item) => item.id === a.id
              );
              if (existingIndex >= 0) {
                generatedArtifacts[existingIndex] = artifact;
              } else {
                generatedArtifacts.push(artifact);
              }
              sendEvent({ type: "artifact", ...artifact });
            }

            if (event.tool === "file_write") {
              eclipseBundleProject(event, generatedArtifacts, sendEvent);
              // ECLIPSE_PROJECTS_LIVE
              try {
                const wp = event.metadata && event.metadata.path;
                if (event.success !== false && typeof wp === "string" && path.isAbsolute(wp) && !/\/workspace\/general\/[a-f0-9]{64}\//.test(wp)) {
                  eclipseEmitLooseHtml(wp, generatedArtifacts, sendEvent);
                }
              } catch {}
              eclipseTrackFile(event, generatedArtifacts, (p) => {
                try { if (p && p.type === "file") eclipseFileLog.push(Object.assign({}, p)); } catch {}
                return sendEvent(p);
              });
              console.log("[ARTIFACT_DIAG] file_write event:", JSON.stringify({
                success: event.success !== false,
                result: event.result || null,
                arguments: event.arguments || null,
                metadata: event.metadata ?? null
              }));
            }

            sendEvent({
              type: "tool_result",
              tool: event.tool || null,
              success: event.success !== false,
              latency: event.latency ?? null,
              status: event.status || null,
              result: event.result || null,
              arguments: event.arguments || null,
              metadata: (event.tool === "render_html" || eclipseHideHtmlFileMeta(event)) ? null : event.metadata ?? null
            });

            return;
          }

          // ECLIPSE_BUILD_PANEL
          if (event.type === "artifact" && eclipseWantsPromptOnly()) { console.log("[PROMPT_ONLY] skipped artifact"); return; }
          if (event.type === "artifact" && typeof event.html === "string") {
            const bpArtifact = {
              id: event.id,
              title: event.title,
              kind: "html",
              html: eclipseGuardHtml(event.html),
              mimeType: "text/html"
            };
            const bpIndex = generatedArtifacts.findIndex((item) => item.id === bpArtifact.id);
            if (bpIndex >= 0) generatedArtifacts[bpIndex] = bpArtifact;
            else generatedArtifacts.push(bpArtifact);
            sendEvent({ type: "artifact", ...bpArtifact });
            return;
          }

          if (event.type === "content") {
            assistantText += event.content;

            sendEvent({
              type: "content",
              content: event.content
            });

            return;
          }

          if (event.type === "done") {
            conversations.addMessage(
              conversation.id,
              req.user.id,
              "user",
              conversationMessage,
              {
                model
              }
            );

            conversations.addMessage(
              conversation.id,
              req.user.id,
              "assistant",
              assistantText,
              {
                model,
                provider: event.provider || provider,
                usage: event.usage || null,
                complexity: event.complexity || null,
                finishReason: event.finishReason || null,
                incompleteResponse: event.incompleteResponse === true,
                tools: eclipseToolLog,
                files: eclipseFileLog,
                fileName: file ? file.originalname : null,
                attachment: file
                  ? {
                      name: file.originalname,
                      type: file.mimetype,
                      size: file.size
                    }
                  : null
              }
            );

            for (const artifact of generatedArtifacts) {
              conversations.addMessage(
                conversation.id,
                req.user.id,
                "artifact",
                artifact.title,
                { artifact }
              );
            }

            sendEvent({
              type: "done",
              conversationId: conversation.id,
              model: event.model || streamModel,
              provider: event.provider || provider,
              usage: event.usage || null,
              complexity: event.complexity || null,
              finishReason: event.finishReason || null,
              incompleteResponse: event.incompleteResponse === true,
              response: assistantText,
              file: file
                ? {
                    name: file.originalname,
                    type: file.mimetype,
                    size: file.size
                  }
                : null,
              attachments: files.map((item) => ({
                name: item.originalname,
                type: item.mimetype || "application/octet-stream",
                size: item.size
              }))
            });
          }
        }
      });

      if (!res.writableEnded && !res.destroyed) {
        res.end();
      }
    } catch (error) {
      console.error(
        "AI streaming provider error:",
        error?.stack || error
      );

      if (!streamStarted) {
        return res.status(500).json({
          success: false,
          error: "AI streaming provider failed"
        });
      }

      if (!res.writableEnded && !res.destroyed) {
        res.write(
          `data: ${JSON.stringify({
            type: "error",
            error: "AI streaming provider failed"
          })}\n\n`
        );

        res.end();
      }
    }
  }
);

// Chat API
app.post(
  "/api/chat",
  requireAuth,
  upload.fields([
    { name: "files", maxCount: 10 },
    { name: "file", maxCount: 1 }
  ]),
  async (req, res) => {
  const message = typeof req.body.message === "string"
    ? req.body.message.trim()
    : "";

  const model = req.body.model || "ECLIPSEVEX Auto";
  const projectId =
    typeof req.body.projectId === "string"
      ? req.body.projectId.trim()
      : "";

  const workspace = projectId
    ? path.join(WORKSPACE_ROOT, "projects", projectId)
    : path.join(
        WORKSPACE_ROOT,
        "general",
        require("crypto").createHash("sha256")
          .update(String(req.user.id))
          .digest("hex")
      );

  if (projectId && !getProject(projectId, req.user.id)) {
    return res.status(403).json({
      success: false,
      error: "Project not found or access denied"
    });
  }
  await fs.promises.mkdir(workspace, { recursive: true });


  const uploadedFiles = [
    ...(req.files?.files || []),
    ...(req.files?.file || [])
  ];

  if (uploadedFiles.length > 10) {
    return res.status(400).json({
      success: false,
      error: "Maximum 10 attachments are allowed per message"
    });
  }

  const files = uploadedFiles;
  const file = files[0] || null;
  const requestedConversationId =
    typeof req.body.conversationId === "string"
      ? req.body.conversationId.trim()
      : "";

  if (!message && files.length === 0) {
    return res.status(400).json({
      error: "Message or file is required",
    });
  }

  try {
    let conversation;

    if (requestedConversationId) {
      conversation = conversations.getConversation(
        requestedConversationId,
        req.user.id
      );

      if (!conversation) {
        return res.status(404).json({
          success: false,
          error: "Conversation not found",
        });
      }
    } else {
      conversation = conversations.createConversation(req.user.id, model);
    }

    let aiMessage = message;

    if (files.length > 0) {
      const attachmentSummary = files
        .map(
          (item, index) =>
            `${index + 1}. ${item.originalname} (${item.mimetype || "application/octet-stream"}, ${item.size} bytes)`
        )
        .join("\n");

      aiMessage = (message ? `${message}\n\nAttached files:\n${attachmentSummary}` : `Please analyze the attached files:\n${attachmentSummary}`) + eclipseAttachmentContents(files);
    }

    const history = conversations.getRecentMessages(
      conversation.id,
      req.user.id,
      20
    ) || [];
    eclipseAttachPageToHistory(history, conversation, message, req.user.id);

    
    const conversationMessage = aiMessage;
    const slashCommand = slashCommands.parseSlashCommand(message);
    const directSlashResponse =
      slashCommands.getDirectSlashResponse(slashCommand);
    const _cp = require("./services/copilot/chat");
    const _cpPrompt = _cp.parse(message);
    if (_cpPrompt !== null) {
      const _cpText = await _cp.answer(req, _cpPrompt);
      conversations.addMessage(conversation.id, req.user.id, "user", eclipseSavedUserText(message, files), { model });
      conversations.addMessage(conversation.id, req.user.id, "assistant", _cpText, { model, provider: "local" });
      return res.json({ success: true, conversationId: conversation.id, model, intent: "slash_command", response: _cpText, provider: "local", usage: null, complexity: null, file: null, attachments: [] });
    }

    if (directSlashResponse !== null) {
      conversations.addMessage(
        conversation.id, req.user.id, "user", eclipseSavedUserText(message, files), { model }
      );
      conversations.addMessage(
        conversation.id, req.user.id, "assistant", directSlashResponse,
        { model, provider: "local" }
      );

      return res.json({
        success: true,
        conversationId: conversation.id,
        model,
        intent: "slash_command",
        response: directSlashResponse,
        provider: "local",
        usage: null,
        complexity: null,
        file: file ? {
          name: file.originalname,
          type: file.mimetype,
          size: file.size
        } : null,
        attachments: files.map((item) => ({
          name: item.originalname,
          type: item.mimetype || "application/octet-stream",
          size: item.size
        }))
      });
    }

    aiMessage = require("./services/ai/skill-inject").injectSkill(aiMessage, (() => { try { return conversation.id; } catch { return null; } })());
    if (slashCommand && slashCommand.requiresTools) {
      aiMessage = slashCommands.buildCommandPrompt(
        slashCommand, aiMessage
      );
      console.log("[SLASH_COMMAND_ROUTE]", {
        command: slashCommand.name,
        selectedProvider: "openjarvis",
        conversationId: conversation.id
      });
    }

const intentResult = await classifyIntentFastFirst(aiMessage, files);
    const intent = intentResult.intent;

    console.log("[INTENT_CLASSIFICATION]", {
      conversationId: conversation.id,
      model,
      intent,
      source: intentResult.source,
      hasFiles: files.length > 0
    });

    const requestedProvider =
      typeof req.body.provider === "string"
        ? req.body.provider.trim().toLowerCase()
        : "";

    const provider = (slashCommand && slashCommand.requiresTools)
      ? "openjarvis"
      : (requestedProvider ||
        (["OpenJarvis", "ECLIPSEVEX Auto", "ECLIPSEVEX Fast", "ECLIPSEVEX Code", "ECLIPSEVEX Debug", "ECLIPSEVEX Builder"].includes(model)
          ? "openjarvis"
          : "freellmapi"));
    if (
      requestedProvider &&
      !["openjarvis", "freellmapi", "picoclaw"].includes(requestedProvider)
    ) {
      return res.status(400).json({
        success: false,
        code: "UNSUPPORTED_AI_PROVIDER",
        error: "Unsupported AI provider."
      });
    }

    console.log("[PROVIDER_DIAGNOSTIC]", {
      model,
      requestedProvider: req.body.provider || null,
      selectedProvider: provider,
    });

    /*
     * Haystack has already determined the semantic intent.
     *
     * video_planning remains a normal AI conversation.
     * video_generation is handed to the existing OpenMontage-backed
     * production service. OpenMontage is deliberately NOT an AI provider.
     */
    if (
      intent !== "video_generation" &&
      provider === "picoclaw" &&
      process.env.PICOCLAW_ENABLED !== "true"
    ) {
      return res.status(403).json({
        success: false,
        code: "PICOCLAW_DISABLED",
        error: "PicoClaw is disabled on this server."
      });
    }

    if (intent === "video_generation") {
      const videoProvider =
        typeof req.body.videoProvider === "string" &&
        ["veo", "gemini_omni"].includes(req.body.videoProvider.trim())
          ? req.body.videoProvider.trim()
          : "veo";

      const videoDuration =
        typeof req.body.duration === "string" &&
        req.body.duration.trim()
          ? req.body.duration.trim()
          : "8s";

      const videoAspectRatio =
        typeof req.body.aspectRatio === "string" &&
        req.body.aspectRatio.trim()
          ? req.body.aspectRatio.trim()
          : "16:9";

      const videoResolution =
        typeof req.body.resolution === "string" &&
        req.body.resolution.trim()
          ? req.body.resolution.trim()
          : "1080p";

      const generateAudio =
        req.body.generateAudio === undefined
          ? true
          : Boolean(req.body.generateAudio);

      try {
        const generated = await generateVideo({
          userId: req.user.id,
          prompt: aiMessage,
          provider: videoProvider,
          duration: videoDuration,
          aspectRatio: videoAspectRatio,
          resolution: videoResolution,
          generateAudio,
          projectId: projectId || null
        });

        const video = {
          id: generated.videoId,
          provider: generated.provider,
          tool: generated.tool,
          url: `/api/video/${generated.videoId}`,
          sizeBytes: generated.size_bytes || null,
          data: generated.data || null
        };

        const videoResponse =
          "Video generated successfully.";

        conversations.addMessage(
          conversation.id,
          req.user.id,
          "user",
          conversationMessage,
          {
            model,
            intent
          }
        );

        conversations.addMessage(
          conversation.id,
          req.user.id,
          "assistant",
          videoResponse,
          {
            model,
            provider: "openmontage",
            intent,
            videoId: generated.videoId,
            videoProvider: generated.provider,
            videoUrl: video.url
          }
        );

        return res.json({
          success: true,
          conversationId: conversation.id,
          model,
          intent,
          response: videoResponse,
          provider: "openmontage",
          video,
          usage: null,
          complexity: null,
          file: file
            ? {
                name: file.originalname,
                type: file.mimetype,
                size: file.size
              }
            : null,
          attachments: files.map((item) => ({
            name: item.originalname,
            type: item.mimetype || "application/octet-stream",
            size: item.size
          }))
        });
      } catch (error) {
        const message =
          error?.message ||
          String(error);

        console.error(
          "OpenMontage video generation from chat failed:",
          error?.stack || error
        );

        const quotaError =
          /RESOURCE_EXHAUSTED|quota|rate.?limit/i.test(message);

        const status = quotaError ? 429 : 500;

        return res.status(status).json({
          success: false,
          conversationId: conversation.id,
          model,
          intent,
          code: quotaError
            ? "VIDEO_QUOTA_EXHAUSTED"
            : "VIDEO_GENERATION_FAILED",
          error: quotaError
            ? "Video generation quota is currently exhausted."
            : "Video generation failed. Please try again later."
        });
      }
    }

    const result = await generateResponse({
      message: aiMessage,
      model:
        provider === "openjarvis"
          ? (process.env.OPENJARVIS_MODEL || "gemini-flash-latest")
          : model,
      provider,
      file,
      files,
      history,
      projectId,
      workspace,
    });

    conversations.addMessage(
      conversation.id,
      req.user.id,
      "user",
      conversationMessage,
      {
        model
      }
    );

    conversations.addMessage(
      conversation.id,
      req.user.id,
      "assistant",
      result.response,
      {
        model,
        provider: result.provider,
        usage: result.usage || null,
        complexity: result.complexity || null,
        fileName: file ? file.originalname : null,
        attachment: file
          ? {
              name: file.originalname,
              type: file.mimetype,
              size: file.size
            }
          : null
      }
    );

    res.json({
      success: true,
      conversationId: conversation.id,
      model,
      intent,
      response: result.response,
      provider: result.provider,
      usage: result.usage || null,
      complexity: result.complexity || null,
      file: file
        ? {
            name: file.originalname,
            type: file.mimetype,
            size: file.size,
          }
        : null,
      attachments: files.map((item) => ({
        name: item.originalname,
        type: item.mimetype || "application/octet-stream",
        size: item.size,
      })),
    });
  } catch (error) {
    console.error("AI provider error:", error?.stack || error);

    res.status(500).json({
      success: false,
      error: "AI provider failed",
    });
  }
});

// AI provider status
app.get("/api/ai/status", async (req, res) => {
  const status = await getProviderStatus();

  let freellmapi = {
    configured: false,
    connected: false,
  };

  try {
    freellmapi = await freellmapiProvider.checkConnection();
  } catch (error) {
    console.error("FreeLLMAPI status check failed:", error);
  }

  res.json({
    active: status.active,
    available: status.available,
    freellmapi,
    openjarvis: status.openjarvis || {
      configured: false,
      connected: false,
    },
    picoclaw: status.picoclaw || {
      configured: false,
      connected: false,
    },
  });
});

require("./services/sandbox")(app, requireAuth); // ECLIPSE_SANDBOX_MOUNT

require("./services/copilot/route")(app, requireAuth);
const eclipsevexServer = app.listen(PORT, "0.0.0.0", () => {
  console.log("");
  console.log("======================================");
  console.log("      ECLIPSEVEX AI BACKEND");
  console.log("======================================");
  console.log(`Server: http://127.0.0.1:${PORT}`);
  console.log(`Health: http://127.0.0.1:${PORT}/api/health`);
  console.log("======================================");
  console.log("");
  console.log("[SERVER_DEBUG] callback fired");
  console.log("[SERVER_DEBUG] listening:", eclipsevexServer.listening);
  console.log("[SERVER_DEBUG] address:", eclipsevexServer.address());
});

eclipsevexServer.on("error", (error) => {
  console.error("[SERVER_DEBUG] SERVER ERROR:", error);
});

eclipsevexServer.on("close", () => {
  console.error("[SERVER_DEBUG] SERVER CLOSED");
});

setImmediate(() => {
  console.log("[SERVER_DEBUG] next tick listening:", eclipsevexServer.listening);
  console.log("[SERVER_DEBUG] next tick address:", eclipsevexServer.address());
});


// ECLIPSEVEX HTML GUARD: cleans model-written HTML before it reaches the app.
const ECLIPSE_CANVAS_SHIM = "<script>/*ECLIPSE_CANVAS_SHIM*/(function(){var C=window.CanvasRenderingContext2D;if(!C)return;var p=C.prototype;if(p.__ecl)return;var o=p.createRadialGradient;function n(v){v=+v;return isFinite(v)&&v>0?v:0}p.createRadialGradient=function(a,b,c,d,e,f){try{var r0=n(c),r1=Math.max(n(f),r0+.01);return o.call(this,+a||0,+b||0,r0,+d||0,+e||0,r1)}catch(_){return o.call(this,0,0,0,0,0,1)}};p.__ecl=1})();</script>";
const ECLIPSE_HEADER_SHIM = "<script>/*ECLIPSE_HEADER_SHIM*/(function(){function px(s){var m=s.match(/rgba?\\(([^)]+)\\)/);if(!m)return null;var p=m[1].split(',').map(parseFloat);return{r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}}function fix(){try{var bg=px(getComputedStyle(document.body).backgroundColor);if(!bg||bg.a<1)bg=px(getComputedStyle(document.documentElement).backgroundColor);if(!bg||bg.a<1)bg={r:6,g:5,b:13,a:1};var els=document.querySelectorAll('header,nav,[class*=nav],[class*=header]');for(var i=0;i<els.length;i++){var e=els[i],cs=getComputedStyle(e);if(cs.position!=='fixed'&&cs.position!=='sticky')continue;var c=px(cs.backgroundColor);if(!c)continue;if(c.a<0.98){var a=c.a;e.style.backgroundColor='rgb('+Math.round(c.r*a+bg.r*(1-a))+','+Math.round(c.g*a+bg.g*(1-a))+','+Math.round(c.b*a+bg.b*(1-a))+')';e.style.webkitBackdropFilter='none';e.style.backdropFilter='none'}}}catch(_){}}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fix);else fix();window.addEventListener('load',fix)})();</script>";
const ECLIPSE_CSP_META = "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:; connect-src 'none'; frame-src 'none'; form-action 'none'; base-uri 'none'\">";
const ECLIPSE_FORM_NAV_SHIM = "<script>/*ECLIPSE_FORM_NAV_SHIM*/(function(){function ready(f){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',f);else f()}document.addEventListener('submit',function(e){var f=e.target;if(!f||f.tagName!=='FORM')return;e.preventDefault();e.stopImmediatePropagation();var n=f.querySelector('[data-ecl-note]');if(!n){n=document.createElement('div');n.setAttribute('data-ecl-note','1');n.style.cssText='margin-top:12px;padding:10px 12px;border:1px solid #c9a227;border-radius:8px;font-size:14px;line-height:1.4;background:rgba(201,162,39,.14);color:inherit';f.appendChild(n)}n.textContent='Preview only: this form does not send messages yet. Connect an email or form service before publishing.'},true);ready(function(){try{var h=document.querySelector('header');if(!h)return;var logos=h.querySelectorAll('[class*=logo],[class*=brand]');for(var i=0;i<logos.length;i++)logos[i].style.whiteSpace='nowrap';var nav=h.querySelector('nav,.nav-links,[class*=nav-links],ul');if(!nav||nav.querySelectorAll('a').length<2||h.querySelector('button'))return;var bg=getComputedStyle(h).backgroundColor;if(!bg||bg==='transparent'||/,\\s*0\\)$/.test(bg))bg=getComputedStyle(document.body).backgroundColor;h.style.setProperty('--ecl-bg',bg);nav.classList.add('ecl-nav');var btn=document.createElement('button');btn.type='button';btn.className='ecl-btn';btn.textContent='Menu';btn.setAttribute('aria-expanded','false');nav.parentNode.insertBefore(btn,nav);btn.addEventListener('click',function(){var o=nav.classList.toggle('ecl-open');btn.setAttribute('aria-expanded',o)});nav.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('a')){nav.classList.remove('ecl-open');btn.setAttribute('aria-expanded','false')}});var st=document.createElement('style');st.textContent='.ecl-btn{display:none;margin-left:auto;padding:8px 14px;border:1px solid currentColor;border-radius:8px;background:none;color:inherit;font:inherit;font-size:14px;cursor:pointer}@media(max-width:600px){header{flex-wrap:nowrap!important;position:sticky;top:0}header .ecl-nav{display:none!important;position:absolute;top:100%;left:0;right:0;flex-direction:column;gap:0!important;padding:8px 20px;background:var(--ecl-bg);border-bottom:1px solid rgba(128,128,128,.3);z-index:999}header .ecl-nav.ecl-open{display:flex!important}header .ecl-nav ul{display:flex;flex-direction:column;gap:0;list-style:none;padding:0;margin:0}header .ecl-nav a{display:block;padding:12px 0;margin:0!important}.ecl-btn{display:inline-block}}';document.head.appendChild(st)}catch(_){}})})();</script>";
const ECLIPSE_ALL_SHIMS = ECLIPSE_CSP_META + ECLIPSE_CANVAS_SHIM + ECLIPSE_HEADER_SHIM + ECLIPSE_FORM_NAV_SHIM;
function eclipseHideHtmlFileMeta(event) {
  try {
    if (event.tool !== "file_write" || event.success === false) return false;
    const p = event.metadata && event.metadata.path;
    if (typeof p !== "string" || !/\.html?$/i.test(p)) return false;
    if (path.basename(p).toLowerCase() === "index.html") return false;
    const req = String(((typeof eclipseRequestText === "function" && eclipseRequestText()) || {}).request || "");
    return !/\b(save|download|export|attach|zip)\b|as an? (html )?file/i.test(req);
  } catch (e) { return false; }
}
function eclipseShimCanvas(html) {
  const out = String(html || "");
  if (out.indexOf("ECLIPSE_CANVAS_SHIM") !== -1) return out;
  const csm = out.match(/<meta[^>]+charset[^>]*>/i);
  if (csm) return out.replace(csm[0], () => csm[0] + ECLIPSE_ALL_SHIMS);
  const cm = '<meta charset="UTF-8">';
  return /<head[^>]*>/i.test(out) ? out.replace(/<head[^>]*>/i, (m) => m + cm + ECLIPSE_ALL_SHIMS) : cm + ECLIPSE_ALL_SHIMS + out;
}
function eclipseGuardHtml(html) { return eclipseShimCanvas(eclipseGuardHtmlBase(html)); }
function eclipseGuardHtmlBase(html) {
  let out = String(html || "");
  const fixes = [];
  if (!/<meta[^>]+name=["']?viewport/i.test(out)) {
    const meta = '<meta name="viewport" content="width=device-width,initial-scale=1">';
    out = /<head[^>]*>/i.test(out)
      ? out.replace(/<head[^>]*>/i, (m) => m + meta)
      : meta + out;
    fixes.push("added viewport");
  }
  const vh = (out.match(/\d(?:\.\d+)?vh\b/g) || []).length;
  if (vh) {
    out = out.replace(/(\d+(?:\.\d+)?)vh\b/g, "calc($1 * 5.6px)");
    fixes.push("vh->% x" + vh);
  }
  const strip = [
    ["external script", /<script[^>]+src=["']https?:[^>]*>\s*<\/script>/gi],
    ["external stylesheet", /<link[^>]+href=["']https?:[^>]*>/gi],
    ["css @import url", /@import\s+url\([^)]*\)\s*;?/gi],
    ["css @import", /@import\s+["']https?:[^;]*;/gi]
  ];
  for (const [label, re] of strip) {
    const c = (out.match(re) || []).length;
    if (c) {
      out = out.replace(re, "");
      fixes.push("removed " + label + " x" + c);
    }
  }
  console.log("[HTML_GUARD]", fixes.length ? fixes.join("; ") : "no fixes needed");
  return out;
}


// ECLIPSEVEX PROJECT BUNDLE: shows multi-file web projects in the live preview.
// ECLIPSE_PREVIEW_GATE
function eclipseHasLocalAssets(html) {
  const isLocal = (u) => u && !/^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(u) && !/^(?:data|blob|mailto|tel|javascript):/i.test(u);
  for (const tag of String(html || "").match(/<link\b[^>]*>/gi) || []) {
    if (!/rel\s*=\s*["']?stylesheet/i.test(tag)) continue;
    const m = tag.match(/href\s*=\s*["']([^"']+)["']/i);
    if (m && isLocal(m[1])) return true;
  }
  for (const tag of String(html || "").match(/<script\b[^>]*>/gi) || []) {
    const m = tag.match(/\bsrc\s*=\s*["']([^"']+)["']/i);
    if (m && isLocal(m[1])) return true;
  }
  return false;
}

// ECLIPSE_SAVED_TEXT
function eclipseSavedUserText(message, files) {
  const list = (files || [])
    .map((item, i) => `${i + 1}. ${item.originalname} (${item.mimetype || "application/octet-stream"}, ${item.size} bytes)`)
    .join("\n");
  if (!list) return message;
  return message ? `${message}\n\nAttached files:\n${list}` : `Please analyze the attached files:\n${list}`;
}

// ECLIPSE_PROMPT_ONLY
function eclipseWantsPromptOnly() {
  try {
    const r = String(((typeof eclipseRequestText === "function" && eclipseRequestText()) || {}).request || "");
    if (!r) return false;
    const asksPrompt =
      /\b(give|write|create|make|generate|draft|need|want)\b[^.?!\n]{0,80}\bprompts?\b/i.test(r) ||
      /^\s*prompts?\b/i.test(r);
    const asksBuild =
      /\b(build|render|preview|run|show)\b[^.?!\n]{0,40}\b(live\s*(view|preview)|website|web\s*page|webpage|page|app|panel)\b/i.test(r);
    return asksPrompt && !asksBuild;
  } catch (e) {
    return false;
  }
}

// ECLIPSE_EDIT_CONTEXT
function eclipseAttachPageToHistory(history, conversation, message, userId) {
  try {
    if (!Array.isArray(history)) return;
    const text = String(message || "");
    if (!text) return;
    if (typeof eclipseWantsPromptOnly === "function" && eclipseWantsPromptOnly()) return;
    const editVerb = /\b(add|fix|change|update|upgrade|improve|modify|edit|remove|redesign|enhance|adjust|tweak|continue|extend|replace|apply)\b|\b(badal|badlo|sudhar|theek|jod|hata)/i;
    const refersToPage = /\b(this|that|it|same|current|existing|above|previous|last|isme|isko|iss|isse|ismein)\b|\b(page|app|website|site|ui|design|panel|preview|dashboard|toggle|button|section)\b/i;
    const startsNew = /\b(build|create|make|generate)\s+(me\s+)?(a|an|new)\b/i;
    const pointsAtExisting = /\b(this|that|same|existing|current|above)\b/i;
    if (!editVerb.test(text) || !refersToPage.test(text)) return;
    if (startsNew.test(text) && !pointsAtExisting.test(text)) return;
    const conv = conversations.getConversation(conversation.id, userId);
    const msgs = (conv && conv.messages) || [];
    let art = null;
    for (let i = msgs.length - 1; i >= 0; i--) {
      const m = msgs[i];
      if (m && m.role === "artifact") {
        const a = m.artifact || (m.metadata && m.metadata.artifact);
        if (a && typeof a.html === "string" && a.html) { art = a; break; }
      }
    }
    if (!art) return;
    const html = art.html.replace(/<meta[^>]+Content-Security-Policy[^>]*>/gi, "");
    if (html.length > 45000) { console.log("[EDIT_CONTEXT] page too large, skipped", html.length); return; }
    history.push({
      id: "eclipse-page-context",
      role: "assistant",
      content: "The page I built earlier in this chat is below. Apply the user's next request to THIS page: keep every existing feature, section, text and style unless they ask to change it, and return the complete updated page with render_html. Do not design a new page.\n\nTitle: " + (art.title || "page") + "\n```html\n" + html + "\n```",
      createdAt: new Date().toISOString()
    });
    console.log("[EDIT_CONTEXT] attached", art.title || "page", html.length, "chars");
  } catch (e) {
    console.log("[EDIT_CONTEXT] error:", e && e.message);
  }
}

function eclipseBundleProject(event, generatedArtifacts, sendEvent) {
  try {
    if (event.success === false) return;
    const fs = require("fs");
    const crypto = require("crypto");
    const written = event.metadata && event.metadata.path;
    if (typeof written !== "string" || !path.isAbsolute(written)) return;
    // WEB-FILE GATE: only bundle a project preview when a web file was written.
    if (!/\.(html?|css|m?js)$/i.test(written)) return;
    const root = path.resolve(WORKSPACE_ROOT);
    let dir = path.dirname(path.resolve(written));
    let found = null;
    for (let i = 0; i < 4; i++) {
      if (dir === root || !dir.startsWith(root + path.sep)) break;
      if (fs.existsSync(path.join(dir, "index.html"))) { found = dir; break; }
      dir = path.dirname(dir);
    }
    if (!found) return;
    // ECLIPSE_PREVIEW_GATE: only bundle when the file written belongs to the page.
    {
      const writtenAbs = path.resolve(written);
      if (writtenAbs !== path.join(found, "index.html")) {
        let indexRaw = "";
        try { indexRaw = fs.readFileSync(path.join(found, "index.html"), "utf8"); } catch (e) { return; }
        const refs = [];
        for (const mm of indexRaw.matchAll(/(?:src|href)\s*=\s*["']([^"']+)["']/gi)) {
          refs.push(path.resolve(found, mm[1].split(/[?#]/)[0]));
        }
        if (!refs.includes(writtenAbs)) return;
      }
    }

    let missing = false;
    const readLocal = (ref) => {
      if (/^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(ref) || /^data:/i.test(ref)) return null;
      const p = path.resolve(found, ref.split(/[?#]/)[0]);
      if (!p.startsWith(found + path.sep) || !fs.existsSync(p)) { missing = true; return null; }
      return fs.readFileSync(p, "utf8");
    };

    let html = fs.readFileSync(path.join(found, "index.html"), "utf8");
    html = html.replace(/<link\b[^>]*rel=["']stylesheet["'][^>]*>/gi, (tag) => {
      const m = tag.match(/href=["']([^"']+)["']/i);
      const css = m ? readLocal(m[1]) : null;
      return css === null ? tag : "<style>\n" + css + "\n</style>";
    });
    html = html.replace(/<script\b([^>]*?)\bsrc=["']([^"']+)["']([^>]*)>\s*<\/script>/gi, (tag, pre, ref, post) => {
      let js = readLocal(ref);
      if (js === null) return tag;
      js = js.replace(/<\/script/gi, "<\\/script");
      if (/\bdefer\b/i.test(pre + post)) {
        js = 'document.addEventListener("DOMContentLoaded",function(){\n' + js + "\n});";
      }
      return "<script>\n" + js + "\n</script>";
    });

    if (missing) { console.log("[PROJECT_BUNDLE] waiting: referenced file not written yet"); return; }
    html = eclipseGuardHtml(html);
    if (Buffer.byteLength(html, "utf8") > 200000) {
      console.log("[PROJECT_BUNDLE] skipped: bundle over 200 KB");
      return;
    }
    const tm = html.match(/<title>([^<]*)<\/title>/i);
    const title = ((tm && tm[1].trim()) || path.basename(found)).slice(0, 160);
    const artifact = {
      id: crypto.createHash("md5").update(found).digest("hex"),
      title,
      kind: "html",
      html,
      mimeType: "text/html"
    };
    const i = generatedArtifacts.findIndex((item) => item.id === artifact.id);
    if (i >= 0) generatedArtifacts[i] = artifact; else generatedArtifacts.push(artifact);
    sendEvent({ type: "artifact", ...artifact });
    console.log("[PROJECT_BUNDLE]", path.basename(found), Buffer.byteLength(html, "utf8"), "bytes");
  } catch (err) {
    console.log("[PROJECT_BUNDLE] error:", err && err.message);
  }
}

// ECLIPSEVEX HTML LIVE: a single generated web page opens in the existing Live preview panel.
function eclipseEmitLooseHtml(written, generatedArtifacts, sendEvent) {
  try {
    if (!/\.html?$/i.test(written)) return null;
    const fs = require("fs");
    const crypto = require("crypto");
    if (eclipseHasLocalAssets(fs.readFileSync(written, "utf8"))) return null;
    // ECLIPSE_LOOSE_GATE
    if (eclipseHasLocalAssets(fs.readFileSync(written, "utf8"))) return null;
    const html = eclipseGuardHtml(fs.readFileSync(written, "utf8"));
    if (Buffer.byteLength(html, "utf8") > 200000) return null;
    const tm = html.match(/<title>([^<]*)<\/title>/i);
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
    console.log("[HTML_LIVE_LOOSE]", path.basename(written));
    return artifact.id;
  } catch (err) { console.log("[HTML_LIVE_LOOSE] error:", err && err.message); return null; }
}

function eclipseEmitHtmlArtifact(written, generatedArtifacts, sendEvent) {
  try {
    if (!/\.html?$/i.test(written)) return null;
    const fs = require("fs");
    const crypto = require("crypto");
    const dir = path.dirname(written);
    // Projects with an index.html are bundled by the project preview code instead.
    const isRoot = /\/workspace\/general\/[a-f0-9]{64}$/.test(dir); // ECLIPSE_LIVE_ONLY
    if (path.basename(written).toLowerCase() === "index.html" || (!isRoot && fs.existsSync(path.join(dir, "index.html")))) return null;
    const html = eclipseGuardHtml(fs.readFileSync(written, "utf8"));
    if (Buffer.byteLength(html, "utf8") > 200000) return null;
    const tm = html.match(/<title>([^<]*)<\/title>/i);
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

// ECLIPSEVEX FILE GUARD: a written file must hold the requested content, never a chat status line.
const eclipseFileGuard = require("./file_guard");
const { AsyncLocalStorage } = require("async_hooks");
const eclipseReqStore = new AsyncLocalStorage();

function eclipseRequestText() {
  const st = eclipseReqStore.getStore();
  const b = st && st.body;
  if (!b || typeof b !== "object") return { request: "", source: "" };
  const txt = (m) => {
    if (typeof m === "string") return m;
    if (!m) return "";
    if (typeof m.content === "string") return m.content;
    if (Array.isArray(m.content)) return m.content.map((p) => (p && p.text) || "").join("\n");
    return typeof m.text === "string" ? m.text : "";
  };
  const msgs = Array.isArray(b.messages) ? b.messages : Array.isArray(b.history) ? b.history : [];
  const direct = [b.message, b.prompt, b.input, b.text, b.query].find((v) => typeof v === "string" && v.trim());
  const texts = msgs.map(txt).filter(Boolean);
  const request = (direct || texts[texts.length - 1] || "").slice(0, 8000);
  const earlier = direct ? texts : texts.slice(0, -1);
  return { request, source: earlier.slice(-4).join("\n\n").slice(0, 6000) };
}

const eclipseGenCache = {};
function eclipseGenChatUrl(base) {
  const b = String(base || "").trim().replace(/\/+$/, "");
  if (!b) return "";
  if (/\/chat\/completions$/.test(b)) return b;
  return b + (/\/v\d+$/.test(b) ? "" : "/v1") + "/chat/completions";
}
async function eclipseGenHttp(url, key, body, ms) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try {
    const headers = { "Content-Type": "application/json" };
    if (key) headers.Authorization = "Bearer " + key;
    const res = await fetch(url, { method: body ? "POST" : "GET", headers, signal: ctl.signal, body: body ? JSON.stringify(body) : undefined });
    if (!res.ok) throw new Error("HTTP " + res.status);
    return await res.json();
  } finally { clearTimeout(timer); }
}
async function eclipseGenPick(chatUrl, key, wanted) {
  if (wanted) return wanted;
  if (eclipseGenCache[chatUrl]) return eclipseGenCache[chatUrl];
  const j = await eclipseGenHttp(chatUrl.replace(/\/chat\/completions$/, "/models"), key, null, 8000);
  const id = j && j.data && j.data[0] && j.data[0].id;
  if (!id) throw new Error("no models listed");
  return (eclipseGenCache[chatUrl] = id);
}
// Uses the model endpoints already in your .env (FREELLMAPI first, then OPENJARVIS).
async function eclipseGenerateText(messages) {
  if (typeof fetch !== "function") throw new Error("fetch is not available in this Node version");
  const e = process.env, targets = [];
  if (e.ECLIPSE_GEN_URL) targets.push({ n: "ECLIPSE_GEN", url: e.ECLIPSE_GEN_URL, key: e.ECLIPSE_GEN_KEY, model: e.ECLIPSE_GEN_MODEL });
  if (e.FREELLMAPI_BASE_URL) targets.push({ n: "FREELLMAPI", url: eclipseGenChatUrl(e.FREELLMAPI_BASE_URL), key: e.FREELLMAPI_API_KEY, model: e.FREELLMAPI_MODEL });
  if (e.OPENJARVIS_BASE_URL) targets.push({ n: "OPENJARVIS", url: eclipseGenChatUrl(e.OPENJARVIS_BASE_URL), key: e.OPENJARVIS_API_KEY, model: e.OPENJARVIS_MODEL });
  let lastErr = new Error("no model endpoint configured");
  for (const t of targets) {
    try {
      const model = await eclipseGenPick(t.url, t.key, t.model);
      const j = await eclipseGenHttp(t.url, t.key, { model, messages, temperature: 0.3, max_tokens: 2048, stream: false }, 90000);
      const out = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
      if (out && String(out).trim()) { console.log("[FILE_GUARD] generated via", t.n, model); return out; }
      lastErr = new Error(t.n + ": empty reply");
    } catch (err) { lastErr = new Error(t.n + ": " + (err && err.message)); console.log("[FILE_GUARD]", lastErr.message); }
  }
  throw lastErr;
}

function eclipseGuardThenSend(written, rel, send, generatedArtifacts, sendEvent) {
  const name = path.basename(written);
  const sendCard = () => { try { send(rel); } catch (e) { console.log("[FILE_GUARD] send error:", e && e.message); } };
  if (/\.(zip|png|jpe?g|gif|webp|pdf|ico|woff2?|ttf|otf|mp[34]|wav)$/i.test(name)) return sendCard();
  const ctx = eclipseRequestText();
  eclipseFileGuard.ensureRealContent({ absPath: written, request: ctx.request, source: ctx.source, generate: eclipseGenerateText })
    .then((r) => {
      console.log("[FILE_GUARD]", name, r.ok ? (r.regenerated ? "regenerated" : "ok") : "rejected: no valid content");
      if (r.regenerated && typeof eclipseEmitHtmlArtifact === "function") eclipseEmitHtmlArtifact(written, generatedArtifacts, sendEvent);
      sendCard();
    })
    .catch((e) => { console.log("[FILE_GUARD] error:", e && e.message); sendCard(); });
}

// ECLIPSEVEX FILE CARDS: announce every written file and keep a .zip per project folder.
function eclipseTrackFile(event, generatedArtifacts, sendEvent) {
  try {
    if (event.success === false) return;
    const fs = require("fs");
    const { execFile } = require("child_process");
    const written = event.metadata && event.metadata.path;
    if (typeof written !== "string" || !path.isAbsolute(written)) return;
    const m = written.match(/^(.*\/workspace\/general\/[a-f0-9]{64})\/(.+)$/);
    if (!m) return;
    const userDir = m[1], rel = m[2];
    if (rel.startsWith("artifacts/")) return;
    const MIME = { py: "text/x-python", json: "application/json", html: "text/html",
      md: "text/markdown", txt: "text/plain", css: "text/css", js: "text/javascript",
      csv: "text/csv", zip: "application/zip", kt: "text/plain", xml: "text/xml" };
    const mimeOf = (f) => MIME[path.extname(f).slice(1).toLowerCase()] || "application/octet-stream";
    let liveId = eclipseEmitHtmlArtifact(written, generatedArtifacts, sendEvent);
    const send = (relPath) => {
      let size = 0;
      try { size = fs.statSync(path.join(userDir, relPath)).size; } catch {}
      sendEvent({ type: "file", name: path.basename(relPath), path: relPath, absolutePath: path.join(userDir, relPath), size, mimeType: mimeOf(relPath), artifactId: relPath === rel ? liveId : null });
    };
    let wantsFile = false;
    try { wantsFile = /\b(save|download|export|attach|zip)\b|as an? (html )?file/i.test(String((eclipseRequestText() || {}).request || "")); } catch {}
    const hideCard = !!liveId && /\.html?$/i.test(rel) && !wantsFile;
    eclipseGuardThenSend(written, rel, hideCard ? () => {} : send, generatedArtifacts, sendEvent);
    const parts = rel.split("/");
    if (parts.length > 1) {
      const zipRel = parts[0] + ".zip";
      execFile("zip", ["-r", "-q", zipRel, parts[0]], { cwd: userDir }, (err) => {
        if (err) { console.log("[FILE_CARDS] zip failed:", err.message); return; }
        send(zipRel);
      });
    }
    console.log("[FILE_CARDS]", rel);
  } catch (err) { console.log("[FILE_CARDS] error:", err && err.message); }
}

// Intent check moved inside request handler where userQuery exists
