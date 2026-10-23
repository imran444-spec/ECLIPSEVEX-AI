const fs = require("fs/promises");
const path = require("path");

const WORKSPACE_ROOT = path.resolve(
  process.env.ECLIPSEVEX_WORKSPACE || path.join(__dirname, "../../../workspace")
);

function safePath(relativePath = "") {
  const resolved = path.resolve(WORKSPACE_ROOT, relativePath);

  if (
    resolved !== WORKSPACE_ROOT &&
    !resolved.startsWith(WORKSPACE_ROOT + path.sep)
  ) {
    throw new Error("Path is outside the ECLIPSEVEX workspace");
  }

  return resolved;
}

async function listFiles(relativePath = "") {
  const target = safePath(relativePath);
  const entries = await fs.readdir(target, { withFileTypes: true });

  return entries.map((entry) => ({
    name: entry.name,
    type: entry.isDirectory() ? "directory" : "file",
    path: path.relative(WORKSPACE_ROOT, path.join(target, entry.name)) || ".",
  }));
}


async function listFilesRecursive(relativePath = "") {
  const root = safePath(relativePath);
  const results = [];

  async function walk(directory) {
    const entries = await fs.readdir(directory, { withFileTypes: true });

    for (const entry of entries) {
      // Ignore common generated/dependency directories.
      if (
        entry.isDirectory() &&
        [".git", "node_modules", "dist", "build", ".gradle"].includes(entry.name)
      ) {
        continue;
      }

      const absolutePath = path.join(directory, entry.name);
      const workspaceRelativePath =
        path.relative(WORKSPACE_ROOT, absolutePath) || ".";

      if (entry.isDirectory()) {
        results.push({
          name: entry.name,
          type: "directory",
          path: workspaceRelativePath,
        });

        await walk(absolutePath);
      } else if (entry.isFile()) {
        results.push({
          name: entry.name,
          type: "file",
          path: workspaceRelativePath,
        });
      }
    }
  }

  await walk(root);
  return results;
}

async function ensureWorkspace(relativePath = "") {
  const target = safePath(relativePath);
  await fs.mkdir(target, { recursive: true });
  return path.relative(WORKSPACE_ROOT, target) || ".";
}

async function writeFile(relativePath, content) {
  if (typeof relativePath !== "string" || !relativePath.trim()) {
    throw new Error("File path is required");
  }

  if (typeof content !== "string") {
    throw new Error("File content is required");
  }

  if (Buffer.byteLength(content, "utf8") > 1024 * 1024) {
    throw new Error("File content exceeds 1 MB limit");
  }

  const target = safePath(relativePath);
  const relative = path.relative(WORKSPACE_ROOT, target);

  if (
    !relative ||
    relative.startsWith("..") ||
    path.isAbsolute(relative)
  ) {
    throw new Error("Invalid workspace path");
  }

  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, content, "utf8");

  return {
    path: relativePath,
    bytes: Buffer.byteLength(content, "utf8"),
  };
}

async function readFile(relativePath) {
  const target = safePath(relativePath);
  const stat = await fs.stat(target);

  if (!stat.isFile()) {
    throw new Error("Path is not a file");
  }

  return fs.readFile(target, "utf8");
}


async function deleteFile(relativePath = "") {
  if (typeof relativePath !== "string" || !relativePath.trim()) {
    throw new Error("File path is required");
  }

  const target = safePath(relativePath);
  const relative = path.relative(WORKSPACE_ROOT, target);

  if (
    !relative ||
    relative.startsWith("..") ||
    path.isAbsolute(relative)
  ) {
    throw new Error("Invalid workspace path");
  }

  const stat = await fs.stat(target);

  if (!stat.isFile()) {
    throw new Error("Path is not a file");
  }

  await fs.unlink(target);

  return {
    path: relativePath,
    deleted: true,
  };
}

module.exports = {
  WORKSPACE_ROOT,
  safePath,
  listFiles,
  listFilesRecursive,
  readFile,
  ensureWorkspace,
  writeFile,
  deleteFile,
};
