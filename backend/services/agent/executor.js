const { spawn } = require("child_process");
const path = require("path");
const fs = require("fs");

const {
  EVENT_TYPES,
  createAgentEvent
} = require("./events");

const ALLOWED_COMMANDS = new Set([
  "auto",
  "static validate",
  "npm run build",
  "npm test",
  "npm run test",
  "npm run lint"
]);

function validateStaticProject(cwd) {
  const root = path.resolve(cwd);

  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
    return {
      success: false,
      code: 1,
      stdout: "",
      stderr: "Project directory does not exist"
    };
  }

  const files = fs.readdirSync(root, { withFileTypes: true });

  const htmlFiles = files
    .filter(entry => {
      if (!entry.isFile()) return false;

      const name = entry.name.toLowerCase();

      return name.endsWith(".html") || name.endsWith(".htm");
    })
    .map(entry => entry.name);

  const cssFiles = files
    .filter(entry =>
      entry.isFile() &&
      /\\.css$/i.test(entry.name)
    )
    .map(entry => entry.name);

  const jsFiles = files
    .filter(entry =>
      entry.isFile() &&
      /\\.(js|mjs|cjs)$/i.test(entry.name)
    )
    .map(entry => entry.name);

  if (htmlFiles.length === 0) {
    return {
      success: false,
      code: 1,
      stdout: "",
      stderr: "Static project validation failed: no HTML file was found"
    };
  }

  const errors = [];

  for (const fileName of htmlFiles) {
    const filePath = path.join(root, fileName);
    const content = fs.readFileSync(filePath, "utf8").trim();

    if (!content) {
      errors.push(`${fileName}: file is empty`);
      continue;
    }

    // Accept complete HTML documents and HTML fragments.
    const lowerContent = content.toLowerCase();

    const hasHtmlContent =
      lowerContent.includes("<!doctype html>") ||
      lowerContent.includes("<html") ||
      /<[a-z][^>]*>/i.test(content);

    if (!hasHtmlContent) {
      errors.push(`${fileName}: no recognizable HTML content found`);
    }

    // Only require a closing </html> tag when the file actually
    // starts/contains a full HTML document.
    if (
      lowerContent.includes("<html") &&
      !lowerContent.includes("</html>")
    ) {
      errors.push(
        `${fileName}: HTML document is missing closing </html> tag`
      );
    }
  }

  for (const fileName of cssFiles) {
    const content = fs.readFileSync(path.join(root, fileName), "utf8");

    const opens = (content.match(/\\{/g) || []).length;
    const closes = (content.match(/\\}/g) || []).length;

    if (opens !== closes) {
      errors.push(
        `${fileName}: unmatched CSS braces (${opens} opening, ${closes} closing)`
      );
    }
  }

  for (const fileName of jsFiles) {
    const content = fs.readFileSync(path.join(root, fileName), "utf8");

    if (!content.trim()) {
      errors.push(`${fileName}: JavaScript file is empty`);
    }

    const opens = (content.match(/[({[]/g) || []).length;
    const closes = (content.match(/[)}\]]/g) || []).length;

    if (opens !== closes) {
      errors.push(
        `${fileName}: possible unmatched JavaScript brackets`
      );
    }
  }

  if (errors.length > 0) {
    return {
      success: false,
      code: 1,
      stdout: "",
      stderr:
        "Static project validation failed:\n" +
        errors.map(error => `- ${error}`).join("\n")
    };
  }

  return {
    success: true,
    code: 0,
    stdout:
      `Static validation passed. HTML: ${htmlFiles.length}, ` +
      `CSS: ${cssFiles.length}, JavaScript: ${jsFiles.length}`,
    stderr: ""
  };
}

function runProjectCommand({
  cwd,
  command,
  timeoutMs = 120000,
  onEvent = null
} = {}) {
  return new Promise((resolve, reject) => {
    if (!cwd) {
      return reject(new Error("Execution directory is required"));
    }

    if (!ALLOWED_COMMANDS.has(command)) {
      return reject(
        new Error(`Command is not allowed: ${command}`)
      );
    }

    const workspace = path.resolve(cwd);

    if (command === "static validate") {
      const result = validateStaticProject(workspace);

      const emit = (type, data = {}) => {
        const event = createAgentEvent(type, {
          command,
          ...data
        });

        if (typeof onEvent === "function") {
          onEvent(event);
        }

        return event;
      };

      emit(EVENT_TYPES.BUILD_STARTED, {
        status: "Validating the project"
      });

      emit(
        result.success
          ? EVENT_TYPES.BUILD_PASSED
          : EVENT_TYPES.BUILD_FAILED,
        {
          status: result.success
            ? "Project validation passed"
            : "Project validation failed",
          code: result.code,
          timedOut: false,
          stdout: result.stdout,
          stderr: result.stderr
        }
      );

      return resolve({
        success: result.success,
        command,
        code: result.code,
        signal: null,
        stdout: result.stdout,
        stderr: result.stderr,
        timedOut: false
      });
    }

    const emit = (type, data = {}) => {
      const event = createAgentEvent(type, {
        command,
        ...data
      });

      if (typeof onEvent === "function") {
        onEvent(event);
      }

      return event;
    };

    emit(EVENT_TYPES.BUILD_STARTED, {
      status: `Running ${command}`
    });

    const child = spawn(
      "sh",
      ["-c", command],
      {
        cwd: workspace,
        shell: false,
        env: {
          ...process.env
        }
      }
    );

    let stdout = "";
    let stderr = "";
    let finished = false;

    const finish = result => {
      if (finished) return;

      finished = true;

      emit(
        result.success
          ? EVENT_TYPES.BUILD_PASSED
          : EVENT_TYPES.BUILD_FAILED,
        {
          status: result.success
            ? "Build/test passed"
            : "Build/test failed",
          code: result.code,
          timedOut: result.timedOut,
          stdout: result.stdout,
          stderr: result.stderr
        }
      );

      resolve(result);
    };

    const timer = setTimeout(() => {
      if (finished) return;

      child.kill("SIGTERM");

      finish({
        success: false,
        command,
        code: null,
        signal: "SIGTERM",
        stdout,
        stderr: `${stderr}\nExecution timed out after ${timeoutMs}ms`,
        timedOut: true
      });
    }, timeoutMs);

    child.stdout.on("data", chunk => {
      stdout += chunk.toString();
    });

    child.stderr.on("data", chunk => {
      stderr += chunk.toString();
    });

    child.on("error", error => {
      clearTimeout(timer);

      if (finished) return;

      finished = true;
      reject(error);
    });

    child.on("close", code => {
      clearTimeout(timer);

      if (finished) return;

      finish({
        success: code === 0,
        command,
        code,
        signal: null,
        stdout,
        stderr,
        timedOut: false
      });
    });
  });
}

module.exports = {
  ALLOWED_COMMANDS,
  runProjectCommand
};
