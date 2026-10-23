from pathlib import Path
from datetime import datetime
import hashlib
import re
import shutil
import sys

backend = Path.cwd()
server = backend / "server.js"
provider = backend / "services/ai/openjarvis.js"
worker = backend / "services/agent/openjarvis-worker.js"

files = [server, provider, worker]

for f in files:
    if not f.is_file():
        sys.exit(f"STOP: Required file not found: {f}")

stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
backups = {}

for f in files:
    backup = f.with_name(f.name + ".before-general-workspace-" + stamp)
    shutil.copy2(f, backup)
    backups[f] = backup
    print(f"Backup: {backup}")

changes = {}

# 1. Route chats without a project into a user-specific general workspace.
s = server.read_text()

old_stream = '''  const workspace = projectId
    ? path.join(WORKSPACE_ROOT, "projects", projectId)
    : null;'''

new_stream = '''  const workspace = projectId
    ? path.join(WORKSPACE_ROOT, "projects", projectId)
    : path.join(
        WORKSPACE_ROOT,
        "general",
        require("crypto").createHash("sha256")
          .update(String(req.user.id))
          .digest("hex")
      );'''

count = s.count(old_stream)
if count != 2:
    sys.exit(
        f"STOP: Expected 2 chat workspace declarations, found {count}. "
        "No source files have been changed."
    )

s = s.replace(old_stream, new_stream)

# Ensure a chat workspace exists before passing it to the AI provider.
# Insert this after each existing project ownership check.
ownership_check = '''  if (projectId && !getProject(projectId, req.user.id)) {
    return res.status(403).json({
      success: false,
      error: "Project not found or access denied"
    });
  }'''

count = s.count(ownership_check)
if count != 2:
    sys.exit(
        f"STOP: Expected 2 chat ownership checks, found {count}. "
        "No source files have been changed."
    )

workspace_setup = ownership_check + '''

  await fs.promises.mkdir(workspace, { recursive: true });'''

s = s.replace(ownership_check, workspace_setup)

changes[server] = s

# 2. Let each workspace get its own worker, including chats with no project.
p = provider.read_text()

if 'const crypto = require("crypto");' not in p:
    p = 'const crypto = require("crypto");\\n' + p

old_resolver = '''async function resolveBaseUrl({ projectId, workspace, model } = {}) {
  if (!projectId) {
    return BASE_URL;
  }
  if (!workspace) {
    throw new Error("OpenJarvis workspace is required for project workers");
  }

  let worker = getWorker(projectId);

  if (!worker) {
    worker = await startWorker({
      projectId,
      workspace,
      model: model || DEFAULT_MODEL,
    });
  }
  return worker.url;
}'''

new_resolver = '''async function resolveBaseUrl({ projectId, workspace, model } = {}) {
  if (!workspace) {
    // Never fall back to a shared worker with unrestricted file access.
    throw new Error("A restricted OpenJarvis workspace is required");
  }

  const resolvedWorkspace = require("path").resolve(workspace);

  // The worker key is derived from the canonical workspace path.
  // Project workspaces and each user's general workspace stay isolated.
  const workerKey = projectId
    ? String(projectId)
    : "general-" + crypto
        .createHash("sha256")
        .update(resolvedWorkspace)
        .digest("hex")
        .slice(0, 32);

  let worker = getWorker(workerKey);

  if (!worker) {
    worker = await startWorker({
      projectId: workerKey,
      workspace: resolvedWorkspace,
      model: model || DEFAULT_MODEL,
    });
  }

  return worker.url;
}'''

if p.count(old_resolver) != 1:
    sys.exit(
        "STOP: Could not uniquely locate resolveBaseUrl(). "
        "No source files have been changed."
    )

p = p.replace(old_resolver, new_resolver)

# The worker's configured orchestrator should execute tools and return
# tool results to the model before its final answer.
direct_header = '      "X-OpenJarvis-Direct": "true",'
count = p.count(direct_header)

if count != 2:
    sys.exit(
        f"STOP: Expected 2 direct-mode headers, found {count}. "
        "No source files have been changed."
    )

p = p.replace(direct_header, '')
changes[provider] = p

# 3. Ensure the worker's working directory exists before spawn().
w = worker.read_text()

old_spawn_cwd = '''    {
      cwd: path.resolve(workspace),
      env: (() => {'''

new_spawn_cwd = '''    {
      cwd: (() => {
        const resolved = path.resolve(workspace);
        require("fs").mkdirSync(resolved, { recursive: true });
        return resolved;
      })(),
      env: (() => {'''

if w.count(old_spawn_cwd) != 1:
    sys.exit(
        "STOP: Could not uniquely locate worker spawn cwd. "
        "No source files have been changed."
    )

w = w.replace(old_spawn_cwd, new_spawn_cwd)
changes[worker] = w

# All validation is complete. Now write the changes.
try:
    for f, content in changes.items():
        f.write_text(content)
        print(f"Patched: {f.relative_to(backend)}")
except Exception as exc:
    print(f"ERROR while writing patches: {exc}")
    print("Restoring backups...")
    for f, backup in backups.items():
        shutil.copy2(backup, f)
    sys.exit("STOP: Original files restored.")

print()
print("Patch applied. Backups are available for rollback.")
