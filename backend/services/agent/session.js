const crypto = require("crypto");

const {
  WORKSPACE_ROOT,
  ensureWorkspace,
  listFiles,
  listFilesRecursive,
  readFile,
  writeFile,
  deleteFile,
  safePath
} = require("../workspace");

const {
  EVENT_TYPES,
  createAgentEvent
} = require("./events");

const {
  runProjectCommand
} = require("./executor");

function createProjectAgentSession({
  userId = null,
  projectId = null,
  projectPath = "",
  onEvent = null
} = {}) {
  if (!userId) {
    throw new Error("Agent session requires a user ID");
  }

  if (!projectId) {
    throw new Error("Agent session requires a project ID");
  }

  const sessionId = crypto.randomUUID();

  function emit(type, data = {}) {
    const event = createAgentEvent(type, {
      sessionId,
      projectId,
      ...data
    });

    if (typeof onEvent === "function") {
      onEvent(event);
    }

    return event;
  }

  function normalizeProjectRelativePath(relativePath = "") {
    const value = String(relativePath || "")
      .replace(/\\/g, "/")
      .replace(/^\/+/, "")
      .replace(/\/+$/, "");

    const prefix = String(projectPath || "")
      .replace(/\\/g, "/")
      .replace(/^\/+/, "")
      .replace(/\/+$/, "");

    if (!value || value === ".") {
      return "";
    }

    if (
      prefix &&
      (value === prefix || value.startsWith(`${prefix}/`))
    ) {
      return value.slice(prefix.length).replace(/^\/+/, "");
    }

    return value;
  }

  return {
    sessionId,
    userId,
    projectId,
    projectPath,
    workspaceRoot: safePath(projectPath),
    createdAt: new Date().toISOString(),

    emit,

    start() {
      return emit(EVENT_TYPES.SESSION_STARTED, {
        status: "Agent session started"
      });
    },

    planning(message = "Planning the task") {
      return emit(EVENT_TYPES.PLANNING, {
        status: message
      });
    },

    async ensureProject() {
      const result = await ensureWorkspace(projectPath);

      emit(EVENT_TYPES.WORKSPACE_CREATED, {
        path: result,
        status: "Workspace ready"
      });

      return result;
    },

    async listProjectFiles(relativePath = "") {
      const projectRelativePath =
        normalizeProjectRelativePath(relativePath);

      const targetPath = projectRelativePath
        ? `${projectPath}/${projectRelativePath}`
        : projectPath;

      const files = await listFilesRecursive(targetPath);

      // workspace.listFilesRecursive() returns workspace-relative paths.
      // Convert them to paths relative to this project.
      const projectPrefix = `${projectPath}/`;

      const normalizedFiles = files.map((entry) => {
        if (!entry || typeof entry.path !== "string") {
          return entry;
        }

        const normalizedPath = entry.path.replace(/\\/g, "/");

        if (normalizedPath.startsWith(projectPrefix)) {
          return {
            ...entry,
            path: normalizedPath.slice(projectPrefix.length)
          };
        }

        if (normalizedPath === projectPath) {
          return {
            ...entry,
            path: "."
          };
        }

        return entry;
      });

      emit(EVENT_TYPES.FILE_READ, {
        path: projectRelativePath || ".",
        status: "Project files listed"
      });

      return normalizedFiles;
    },

    async readProjectFile(relativePath) {
      const projectRelativePath =
        normalizeProjectRelativePath(relativePath);

      if (!projectRelativePath) {
        throw new Error("File path is required");
      }

      const targetPath = projectPath
        ? `${projectPath}/${projectRelativePath}`
        : projectRelativePath;

      const content = await readFile(targetPath);

      emit(EVENT_TYPES.FILE_READ, {
        path: projectRelativePath,
        status: `Read ${projectRelativePath}`
      });

      return content;
    },

    async writeProjectFile(relativePath, content) {
      const projectRelativePath =
        normalizeProjectRelativePath(relativePath);

      if (!projectRelativePath) {
        throw new Error("File path is required");
      }

      const targetPath = projectPath
        ? `${projectPath}/${projectRelativePath}`
        : projectRelativePath;

      const result = await writeFile(targetPath, content);

      emit(EVENT_TYPES.FILE_WRITE, {
        path: projectRelativePath,
        bytes: result.bytes,
        status: `Wrote ${projectRelativePath}`
      });

      return result;
    },

    async deleteProjectFile(relativePath) {
      const projectRelativePath =
        normalizeProjectRelativePath(relativePath);

      if (!projectRelativePath) {
        throw new Error("File path is required");
      }

      const targetPath = projectPath
        ? `${projectPath}/${projectRelativePath}`
        : projectRelativePath;

      const result = await deleteFile(targetPath);

      emit(EVENT_TYPES.FILE_MODIFIED, {
        path: projectRelativePath,
        action: "delete",
        status: `Deleted ${projectRelativePath}`,
      });

      return result;
    },

    async runBuild(command = "npm run build", timeoutMs = 120000) {
      return runProjectCommand({
        cwd: safePath(projectPath),
        command,
        timeoutMs,
        onEvent: event => {
          if (typeof onEvent === "function") {
            onEvent({
              ...event,
              sessionId,
              projectId
            });
          }
        }
      });
    }
  };
}

module.exports = {
  createProjectAgentSession,
  WORKSPACE_ROOT
};
