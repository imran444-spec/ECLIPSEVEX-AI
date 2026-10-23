const fs = require("fs");
const path = require("path");

const serverFile = path.join(__dirname, "server.js");
let source = fs.readFileSync(serverFile, "utf8");

if (source.includes("/api/picoclaw/files")) {
  console.log("PicoClaw routes already exist; no changes made.");
  process.exit(0);
}

const marker = 'app.post("/api/workspace/file", requireAuth, async (req, res) => {';

if (!source.includes(marker)) {
  console.error("Could not find the expected workspace route. No changes made.");
  process.exit(1);
}

const routes = String.raw`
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

`;

const backupFile = serverFile + ".before_picoclaw_files.bak";
fs.copyFileSync(serverFile, backupFile);
source = source.replace(marker, routes + "\n" + marker);
fs.writeFileSync(serverFile, source);

console.log("PicoClaw file routes added.");
console.log("Backup saved to:", backupFile);
