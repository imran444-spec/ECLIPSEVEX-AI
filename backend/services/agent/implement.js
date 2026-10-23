const { generateResponse } = require("../ai");

const MAX_FILES = 20;
const MAX_FILE_CHARS = 120000;
const MAX_TASK_CHARS = 12000;
const MAX_CONTEXT_CHARS = 500000;

const PLAN_MAX_TOKENS = 2500;
const FILE_MAX_TOKENS = 7000;

function cleanTask(task) {
  return String(task || "").trim().slice(0, MAX_TASK_CHARS);
}

function validateRelativePath(filePath) {
  if (typeof filePath !== "string" || !filePath.trim()) {
    throw new Error("Implementation returned an empty file path");
  }

  const normalized = filePath
    .replace(/\\/g, "/")
    .replace(/^\/+/, "");

  if (
    normalized === "." ||
    normalized.startsWith("../") ||
    normalized.includes("/../") ||
    normalized.includes("\0")
  ) {
    throw new Error(`Unsafe implementation path: ${filePath}`);
  }

  return normalized;
}

function extractJson(text) {
  const raw = String(text || "").trim();

  if (!raw) {
    throw new Error("OpenJarvis returned an empty implementation response");
  }

  try {
    return JSON.parse(raw);
  } catch {}

  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);

  if (fenced) {
    try {
      return JSON.parse(fenced[1].trim());
    } catch {}
  }

  const first = raw.indexOf("{");
  const last = raw.lastIndexOf("}");

  if (first >= 0 && last > first) {
    try {
      return JSON.parse(raw.slice(first, last + 1));
    } catch {}
  }

  throw new Error(
    "OpenJarvis did not return valid JSON. Response preview: " +
    raw.slice(0, 1200)
  );
}

function extractText(text) {
  const raw = String(text || "").trim();

  if (!raw) {
    throw new Error("OpenJarvis returned empty file content");
  }

  const fenced = raw.match(
    /^```(?:[a-zA-Z0-9_+-]+)?\s*\n?([\s\S]*?)\n?```$/
  );

  if (fenced) {
    return fenced[1];
  }

  return raw;
}


function resolvePlannedPath(filePath, contextFiles = []) {
  const normalized = validateRelativePath(filePath);
  const existingPaths = new Set(
    contextFiles.map(file => validateRelativePath(file.path))
  );

  // Correct common model-generated aliases to the real project filenames.
  const aliases = {
    "style.css": "styles.css",
    "script.js": "app.js",
  };

  const aliasTarget = aliases[normalized];

  if (aliasTarget && existingPaths.has(aliasTarget)) {
    return aliasTarget;
  }

  // For a project with the existing vanilla web-app structure,
  // do not allow a visual task to invent a different framework layout.
  const isVanillaWebProject =
    existingPaths.has("index.html") &&
    existingPaths.has("styles.css") &&
    existingPaths.has("app.js");

  if (isVanillaWebProject) {
    const allowedPaths = new Set([
      "index.html",
      "styles.css",
      "app.js",
    ]);

    if (!allowedPaths.has(normalized)) {
      throw new Error(
        `Rejected incompatible path "${normalized}". ` +
        "This project uses existing index.html, styles.css, and app.js files."
      );
    }
  }

  return normalized;
}

function normalizePlan(plan, contextFiles = []) {
  if (!plan || typeof plan !== "object") {
    throw new Error("Implementation plan is invalid");
  }

  if (!Array.isArray(plan.files)) {
    throw new Error("Implementation plan must contain a files array");
  }

  if (plan.files.length > MAX_FILES) {
    throw new Error(
      `Implementation requested ${plan.files.length} files; maximum is ${MAX_FILES}`
    );
  }

  return plan.files.map((item, index) => {
    if (!item || typeof item !== "object") {
      throw new Error(`Invalid planned file at index ${index}`);
    }

    return {
      path: resolvePlannedPath(item.path, contextFiles),
      action:
        item.action === "create"
          ? "create"
          : item.action === "delete"
            ? "delete"
            : "modify",
      reason:
        typeof item.reason === "string"
          ? item.reason.trim().slice(0, 1000)
          : "",
    };
  });
}

function buildProjectContext(files) {
  let total = 0;
  const sections = [];

  for (const file of files) {
    if (sections.length >= MAX_FILES) break;

    const content = String(file.content || "");
    const remaining = MAX_CONTEXT_CHARS - total;

    if (remaining <= 0) break;

    const clipped = content.slice(0, remaining);

    sections.push(
      [
        `===== FILE: ${file.path} =====`,
        clipped,
        content.length > clipped.length
          ? "\n[FILE CONTENT TRUNCATED]"
          : "",
        `===== END FILE: ${file.path} =====`,
      ].join("\n")
    );

    total += clipped.length;
  }

  return sections.join("\n\n");
}

function findExistingFile(contextFiles, path) {
  return contextFiles.find(
    (file) => validateRelativePath(file.path) === path
  );
}

async function createImplementationPlan({
  task,
  contextFiles,
  onEvent,
}) {
  if (typeof onEvent === "function") {
    onEvent({
      type: "activity",
      phase: "thinking",
      status: "Planning the files required for the implementation",
    });
  }

  const projectContext = buildProjectContext(contextFiles);

  const prompt = [
    "You are the planning engine for ECLIPSEVEX AI.",
    "",
    "Plan an implementation for the user's request in the EXISTING project.",
    "Preserve the current architecture, framework, build system, entry points, dependencies, scripts, and configuration unless the user's task explicitly requires changing them.",
    "FIRST identify the project's actual technology from the supplied file paths, file contents, package.json, and build scripts. Treat this evidence as authoritative.",
    "If the project uses plain HTML, CSS, and browser JavaScript, preserve that architecture. Modify its existing HTML, CSS, and JavaScript files. NEVER invent src/App.jsx, React components, TypeScript files, Vite files, or other framework-specific files when they do not exist and the task does not explicitly request a migration.",
    "If the project uses React, Vue, Svelte, or another framework, preserve that specific existing framework and its established file layout.",
    "Prefer modifying existing application/source/style files over creating new files when the existing project already has an appropriate file.",
    "For a visual redesign of a plain HTML/CSS/JavaScript website, normally modify only the existing HTML, CSS, and JavaScript files that are actually necessary. Do not create new components or install dependencies just to organize the design.",
    "Never select a path that conflicts with the existing project structure unless the user explicitly requests a structural migration.",
    "Do not modify package.json, lockfiles, Vite/Webpack configuration, build configuration, or other tooling/configuration files for a visual/content/UI task unless the requested change genuinely requires it.",
    "Do not change frameworks, libraries, dependencies, scripts, or project structure merely to make the requested feature easier to implement.",
    "Only include files that are necessary to satisfy the user's request.",
    "Do not invent unrelated files.",
    "",
    "Return ONLY valid JSON:",
    "{",
    '  "summary": "short implementation summary",',
    '  "files": [',
    '    {',
    '      "path": "relative/path",',
    '      "action": "create|modify|delete",',
    '      "reason": "why this file is required"',
    "    }",
    "  ]",
    "}",
    "",
    `Maximum ${MAX_FILES} files.`,
    "Paths must be relative to the project root.",
    "Never use absolute paths.",
    "Never use ../ paths.",
    "",
    `USER TASK:\n${task}`,
    "",
    "EXISTING PROJECT FILES (authoritative evidence of the actual architecture):",
    projectContext || "(No readable project files were supplied.)",
    "",
    "Before returning the plan, verify every selected path against the supplied file list. Prefer modifying existing files. Do not invent framework-specific paths.",
  ].join("\n");

  const result = await generateResponse({
    message: prompt,
    provider: process.env.PROJECT_AGENT_PROVIDER || "openjarvis",
    model: ((process.env.PROJECT_AGENT_PROVIDER || "openjarvis") === "picoclaw"
      ? (process.env.PROJECT_AGENT_MODEL || process.env.PICOCLAW_MODEL || undefined)
      : (process.env.PROJECT_AGENT_MODEL || process.env.OPENJARVIS_MODEL || "gemini-flash-lite-latest")),
    history: [],
    maxTokens: PLAN_MAX_TOKENS,
  });

  const plan = extractJson(result.response);

  return {
    summary:
      typeof plan.summary === "string"
        ? plan.summary.trim()
        : "Implementation planned.",
    files: normalizePlan(plan, contextFiles),
    model: result.model || null,
  };
}

async function generateFile({
  task,
  planFile,
  existingFile,
  contextFiles,
  onEvent,
}) {
  if (typeof onEvent === "function") {
    onEvent({
      type: "activity",
      phase: "thinking",
      status: `Designing ${planFile.path}`,
      path: planFile.path,
    });
  }

  if (planFile.action === "delete") {
    return {
      path: planFile.path,
      action: "delete",
      content: null,
    };
  }

  const existingContent = existingFile
    ? String(existingFile.content || "")
    : "(File does not currently exist.)";

  const relatedFiles = contextFiles
    .filter((file) => file.path !== planFile.path)
    .slice(0, 12);

  const relatedContext = buildProjectContext(relatedFiles);

  const prompt = [
    "You are the file implementation engine for ECLIPSEVEX AI.",
    "",
    "Implement exactly ONE project file.",
    "The backend will write the returned content to the filesystem.",
    "",
    `USER TASK:\n${task}`,
    "",
    `TARGET FILE: ${planFile.path}`,
    `ACTION: ${planFile.action}`,
    `REASON: ${planFile.reason || "Required by the requested implementation."}`,
    "",
    "EXISTING TARGET FILE:",
    "===== BEGIN TARGET FILE =====",
    existingContent,
    "===== END TARGET FILE =====",
    "",
    "RELATED PROJECT FILES:",
    relatedContext || "(No related files.)",
    "",
    "Rules:",
    "- Return ONLY the complete file contents.",
    "- Do not return JSON.",
    "- Do not return Markdown fences.",
    "- Do not explain your answer.",
    "- Preserve existing functionality unless the task requires changing it.",
    "- Preserve the existing project architecture, framework, dependencies, scripts, entry points, and build configuration.",
    "- Do not introduce new dependencies unless the target file and user request explicitly require them.",
    "- Do not rewrite project configuration merely to support a UI or content change.",
    "- Do not use placeholder text.",
    "- Do not omit unchanged portions of an existing file.",
  ].join("\n");

  const result = await generateResponse({
    message: prompt,
    provider: process.env.PROJECT_AGENT_PROVIDER || "openjarvis",
    model: ((process.env.PROJECT_AGENT_PROVIDER || "openjarvis") === "picoclaw"
      ? (process.env.PROJECT_AGENT_MODEL || process.env.PICOCLAW_MODEL || undefined)
      : (process.env.PROJECT_AGENT_MODEL || process.env.OPENJARVIS_MODEL || "gemini-flash-lite-latest")),
    history: [],
    maxTokens: FILE_MAX_TOKENS,
  });

  const content = extractText(result.response);

  if (!content.trim()) {
    throw new Error(`Generated empty content for ${planFile.path}`);
  }

  if (content.length > MAX_FILE_CHARS) {
    throw new Error(
      `Generated file exceeds ${MAX_FILE_CHARS} characters: ${planFile.path}`
    );
  }

  return {
    path: planFile.path,
    action: planFile.action,
    content,
    model: result.model || null,
  };
}

async function createProjectImplementation({
  agent,
  task,
  contextFiles = [],
  onEvent = null,
} = {}) {
  if (!agent) {
    throw new Error("Agent session is required");
  }

  const taskText = cleanTask(task);

  if (!taskText) {
    throw new Error("Implementation task is required");
  }

  const files = Array.isArray(contextFiles)
    ? contextFiles
    : [];

  const plan = await createImplementationPlan({
    task: taskText,
    contextFiles: files,
    onEvent,
  });

  const generatedFiles = [];

  for (let index = 0; index < plan.files.length; index += 1) {
    const plannedFile = plan.files[index];

    if (typeof onEvent === "function") {
      onEvent({
        type: "activity",
        phase: "working",
        status: `Implementing ${plannedFile.path}`,
        path: plannedFile.path,
        current: index + 1,
        total: plan.files.length,
      });
    }

    const existingFile = findExistingFile(files, plannedFile.path);

    const generated = await generateFile({
      task: taskText,
      planFile: plannedFile,
      existingFile,
      contextFiles: files,
      onEvent,
    });

    generatedFiles.push(generated);
  }

  if (!generatedFiles.length) {
    throw new Error("Implementation plan contained no files");
  }

  return {
    summary: plan.summary,
    files: generatedFiles,
    model: plan.model || null,
  };
}

async function applyProjectImplementation({
  agent,
  implementation = null,
  task = null,
  contextFiles = [],
  onEvent = null,
} = {}) {
  if (!agent) {
    throw new Error("Agent session is required");
  }

  let resolvedImplementation = implementation;

  if (!resolvedImplementation) {
    if (!task) {
      throw new Error(
        "Implementation or implementation task is required"
      );
    }

    resolvedImplementation = await createProjectImplementation({
      agent,
      task,
      contextFiles,
      onEvent,
    });
  }

  if (
    !resolvedImplementation ||
    !Array.isArray(resolvedImplementation.files)
  ) {
    throw new Error("Invalid implementation result");
  }

  const writtenFiles = [];
  const deletedFiles = [];

  for (const file of resolvedImplementation.files) {
    if (file.action === "delete") {
      if (typeof onEvent === "function") {
        onEvent({
          type: "activity",
          phase: "writing",
          status: `Removing ${file.path}`,
          path: file.path,
        });
      }

      await agent.deleteProjectFile(file.path);
      deletedFiles.push(file.path);
      continue;
    }

    if (typeof onEvent === "function") {
      onEvent({
        type: "activity",
        phase: "writing",
        status: `Writing ${file.path}`,
        path: file.path,
      });
    }

    await agent.writeProjectFile(file.path, file.content);
    writtenFiles.push(file.path);
  }

  return {
    ...resolvedImplementation,
    writtenFiles,
    deletedFiles,
    changedFiles:
      writtenFiles.length + deletedFiles.length,
  };
}

module.exports = {
  createProjectImplementation,
  applyProjectImplementation,
};
