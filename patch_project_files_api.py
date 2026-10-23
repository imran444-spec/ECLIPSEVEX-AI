from pathlib import Path

p = Path("backend/server.js")
s = p.read_text()

marker = 'app.get("/api/projects/:id", requireAuth, (req, res) => {'

if marker not in s:
    raise SystemExit("STOP: project detail route marker not found.")

if '"/api/projects/:id/files"' in s or '"/api/projects/:id/file"' in s:
    raise SystemExit("STOP: a project file API route may already exist; inspect before patching.")

routes = r'''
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

'''

backup = p.with_suffix(".js.pre-project-files-api")
if not backup.exists():
    backup.write_text(s)

p.write_text(s.replace(marker, routes + marker, 1))
print("Inserted project file API routes.")
print("Backup:", backup)
