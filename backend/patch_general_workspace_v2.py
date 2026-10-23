from pathlib import Path
from datetime import datetime
import shutil
import sys

backend = Path.cwd()
server = backend / "server.js"
provider = backend / "services/ai/openjarvis.js"
worker = backend / "services/agent/openjarvis-worker.js"
files = [server, provider, worker]

for f in files:
    if not f.is_file():
        sys.exit(f"STOP: Missing required file: {f}")

sources = {f: f.read_text() for f in files}

# Validate every replacement before writing any source file.
s = sources[server]
p = sources[provider]
w = sources[worker]

old_workspace = '''  const workspace = projectId
    ? path.join(WORKSPACE_ROOT, "projects", projectId)
    : null;'''

new_workspace = '''  const workspace = projectId
    ? path.join(WORKSPACE_ROOT, "projects", projectId)
    : path.join(
        WORKSPACE_ROOT,
        "general",
        require("crypto").createHash("sha256")
          .update(String(req.user.id))
          .digest("hex")
      );'''

ownership_check = '''  if (projectId && !getProject(projectId, req.user.id)) {
    return res.status(403).json({
      success: false,
      error: "Project not found or access denied"
    });
  }'''

resolver_start = "async function resolveBaseUrl({ projectId, workspace, model } = {}) {"
resolver_end = "\n}\n\nasync function generateResponse"

worker_cwd = '''      cwd: path.resolve(workspace),
      env: (() => {'''

checks = [
    ("chat workspace declarations", s.count(old_workspace) == 2),
    ("chat ownership checks", s.count(ownership_check) == 2),
    ("resolveBaseUrl start", p.count(resolver_start) == 1),
    ("resolveBaseUrl boundary", p.count(resolver_end) == 1),
    ("direct-mode headers", p.count('"X-OpenJarvis-Direct": "true",') == 2),
    ("worker spawn cwd", w.count(worker_cwd) == 1),
]

failed = [name for name, ok in checks if not ok]
if failed:
    print("STOP: Validation failed:")
    for name in failed:
        print(f" - {name}")
    print("No source files have been changed.")
    sys.exit(1)

# 1. Give chats without a selected project a per-user workspace.
s = s.replace(old_workspace, new_workspace)
s = s.replace(
    ownership_check,
    ownership_check + '\n  await fs.promises.mkdir(workspace, { recursive: true });'
)
new_sources = {server: s}

# 2. Ensure OpenJarvis always uses a restricted workspace worker.
if 'const crypto = require("crypto");' not in p:
    p = 'const crypto = require("crypto");\n' + p

start = p.index(resolver_start)
end = p.index(resolver_end, start) + len("\n}")
new_resolver = '''async function resolveBaseUrl({ projectId, workspace, model } = {}) {
  if (!workspace) {
    throw new Error("A restricted OpenJarvis workspace is required");
  }

  const resolvedWorkspace = require("path").resolve(workspace);
  const workerKey = projectId
    ? String(projectId)
    : "general-" + crypto.createHash("sha256")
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

p = p[:start] + new_resolver + p[end:]
p = p.replace('      "X-OpenJarvis-Direct": "true",\n', '')
new_sources[provider] = p

# 3. Ensure a workspace directory exists before starting the worker.
new_cwd = '''      cwd: (() => {
        const resolved = path.resolve(workspace);
        require("fs").mkdirSync(resolved, { recursive: true });
        return resolved;
      })(),
      env: (() => {'''
w = w.replace(worker_cwd, new_cwd)
new_sources[worker] = w

# Syntax-check candidate files before modifying originals.
import subprocess
for f, content in new_sources.items():
    check = subprocess.run(
        ["node", "--check", "-"],
        input=content,
        text=True,
        capture_output=True,
    )
    if check.returncode:
        print(f"STOP: Candidate syntax check failed for {f}:")
        print(check.stderr)
        print("No source files have been changed.")
        sys.exit(1)

stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
backups = {}
for f in files:
    backup = f.with_name(f.name + ".before-general-workspace-v2-" + stamp)
    shutil.copy2(f, backup)
    backups[f] = backup
    print(f"Backup: {backup}")

try:
    for f, content in new_sources.items():
        f.write_text(content)
        print(f"Patched: {f.relative_to(backend)}")
except Exception as exc:
    print(f"ERROR: {exc}; restoring backups.")
    for f, backup in backups.items():
        shutil.copy2(backup, f)
    sys.exit("STOP: Original files restored.")

print("\nPatch applied. Run the verification commands next.")
