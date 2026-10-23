const { generateResponse } = require("../ai");

const MAX_FILES = 20;
const MAX_FILE_CHARS = 120000;
const MAX_ERROR_CHARS = 30000;

function extractJson(text) {
  if (typeof text !== "string") {
    throw new Error("OpenJarvis returned no repair response");
  }

  const cleaned = text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");

    if (start >= 0 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        throw new Error(
          "OpenJarvis returned malformed repair JSON"
        );
      }
    }

    throw new Error("OpenJarvis returned invalid repair JSON");
  }
}

function normalizeRepairPath(filePath, projectPath = "") {
  if (typeof filePath !== "string") {
    throw new Error("Repair file path must be a string");
  }

  let normalized = filePath
    .trim()
    .replace(/\\/g, "/");

  const prefix = String(projectPath || "")
    .replace(/\\/g, "/")
    .replace(/^\/+|\/+$/g, "");

  if (prefix && normalized.startsWith(`${prefix}/`)) {
    normalized = normalized.slice(prefix.length + 1);
  }

  normalized = normalized.replace(/^\/+/, "");

  if (
    !normalized ||
    normalized === "." ||
    normalized.includes("\0") ||
    normalized.startsWith("../") ||
    normalized.includes("/../") ||
    normalized === ".." ||
    normalized.includes(":/")
  ) {
    throw new Error(`Invalid repair path: ${filePath}`);
  }

  return normalized;
}

function validateFileContent(content, filePath) {
  if (typeof content !== "string") {
    throw new Error(`Repair content missing for ${filePath}`);
  }

  if (content.length > MAX_FILE_CHARS) {
    throw new Error(
      `Repair file is too large: ${filePath}`
    );
  }

  /*
   * Reject control characters that should never appear
   * literally inside generated source/config files.
   *
   * Normal newline, carriage return and tab are allowed.
   */
  for (let index = 0; index < content.length; index += 1) {
    const code = content.charCodeAt(index);

    if (
      code < 32 &&
      code !== 9 &&
      code !== 10 &&
      code !== 13
    ) {
      throw new Error(
        `Repair contains invalid control character in ${filePath}`
      );
    }
  }

  return content;
}

function validateRepair(
  repair,
  projectPath = "",
  currentFiles = new Map()
) {
  if (!repair || typeof repair !== "object") {
    throw new Error("Invalid repair response");
  }

  if (!Array.isArray(repair.files)) {
    throw new Error(
      "Repair response must contain a files array"
    );
  }

  if (repair.files.length === 0) {
    throw new Error(
      "OpenJarvis returned an empty repair"
    );
  }

  if (repair.files.length > MAX_FILES) {
    throw new Error(
      `Repair exceeds maximum of ${MAX_FILES} files`
    );
  }

  let changedFiles = 0;

  for (const file of repair.files) {
    if (!file || typeof file !== "object") {
      throw new Error("Invalid repair file entry");
    }

    if (
      typeof file.path !== "string" ||
      !file.path.trim()
    ) {
      throw new Error(
        "Repair file path is required"
      );
    }

    file.path = normalizeRepairPath(
      file.path,
      projectPath
    );

    validateFileContent(
      file.content,
      file.path
    );

    const previous = currentFiles.get(file.path);

    if (previous !== file.content) {
      changedFiles += 1;
    }
  }

  if (changedFiles === 0) {
    throw new Error(
      "OpenJarvis returned a repair that does not change any files"
    );
  }

  repair.changedFiles = changedFiles;

  return repair;
}

async function createOpenJarvisRepair({
  agent,
  build,
  attempt = 1
} = {}) {
  if (!agent) {
    throw new Error("Agent session is required");
  }

  const files = await agent.listProjectFiles();

  const selectedFiles = Array.isArray(files)
    ? files.slice(0, MAX_FILES)
    : [];

  const fileContents = [];
  const currentFiles = new Map();

  for (const item of selectedFiles) {
    const relativePath =
      typeof item === "string"
        ? item
        : item?.path || item?.name || null;

    if (!relativePath) continue;

    try {
      const content =
        await agent.readProjectFile(relativePath);

      const safeContent =
        typeof content === "string"
          ? content.slice(0, MAX_FILE_CHARS)
          : String(content ?? "");

      fileContents.push({
        path: relativePath,
        content: safeContent
      });

      currentFiles.set(
        normalizeRepairPath(
          relativePath,
          agent.projectPath
        ),
        safeContent
      );
    } catch (error) {
      fileContents.push({
        path: relativePath,
        error: error.message
      });
    }
  }

  const errorOutput = [
    build?.stderr || "",
    build?.stdout || ""
  ]
    .filter(Boolean)
    .join("\n")
    .slice(-MAX_ERROR_CHARS);

  const buildCommand =
    build?.command || "npm run build";

  const exitCode =
    build?.code ?? "unknown";

  const prompt = `
You are the repair agent for an ECLIPSEVEX AI project.

Repair attempt: ${attempt}

The project was built/tested and FAILED.

IMPORTANT:
You must fix the ACTUAL failure shown below.
Do not make unrelated changes.
Do not merely describe a possible fix.
Return complete replacement contents for the files that must change.

BUILD COMMAND:
${buildCommand}

EXIT CODE:
${exitCode}

BUILD FAILURE OUTPUT:
${errorOutput || "(no build output was captured)"}

CURRENT PROJECT FILES:
${JSON.stringify(fileContents, null, 2)}

REPAIR REQUIREMENTS:

1. Diagnose the failure from the command, exit code, stderr/stdout,
   and current files.

2. Modify only files necessary to fix the failure.

3. The returned file contents MUST actually change the failing behavior.

4. Do not return the same content that already exists.

5. Preserve valid syntax and formatting.

6. For JSON files:
   - return valid JSON
   - escape newlines inside JSON strings
   - escape quotes correctly
   - never place literal control characters inside JSON strings

7. Paths must be relative to the project workspace.

8. Never use absolute paths.

9. Never use ../.

10. Do not execute commands.

11. Do not invent files unless required by the failure.

12. Return complete file contents, not patches.

13. Return ONLY valid JSON.

14. Do not use markdown fences.

15. Do not include explanations outside the JSON.

Return exactly:

{
  "summary": "short description of the actual fix",
  "files": [
    {
      "path": "relative/path/to/file",
      "content": "complete replacement file content"
    }
  ]
}
`;

  const result = await generateResponse({
    message: prompt,
    provider: process.env.PROJECT_AGENT_PROVIDER || "openjarvis",
    model:
      ((process.env.PROJECT_AGENT_PROVIDER || "openjarvis") === "picoclaw"
      ? (process.env.PROJECT_AGENT_MODEL || process.env.PICOCLAW_MODEL || undefined)
      : (process.env.PROJECT_AGENT_MODEL || process.env.OPENJARVIS_MODEL || "gemini-flash-lite-latest")),
    history: []
  });

  const repair = validateRepair(
    extractJson(result.response),
    agent.projectPath,
    currentFiles
  );

  return {
    ...repair,
    provider: result.provider,
    model: result.model
  };
}

async function applyOpenJarvisRepair({
  agent,
  build,
  attempt = 1,
  onRepair = null
} = {}) {
  const repair =
    await createOpenJarvisRepair({
      agent,
      build,
      attempt
    });

  if (typeof onRepair === "function") {
    await onRepair(repair);
  }

  for (const file of repair.files) {
    await agent.writeProjectFile(
      file.path,
      file.content
    );
  }

  return repair;
}

module.exports = {
  createOpenJarvisRepair,
  applyOpenJarvisRepair,
  normalizeRepairPath,
  validateRepair,
  extractJson
};
