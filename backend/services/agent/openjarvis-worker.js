// ECLIPSE_TOOLS_TRIMMED
const { spawn } = require("child_process");
const path = require("path");

const OPENJARVIS_ROOT =
  process.env.OPENJARVIS_ROOT ||
  path.join(process.env.HOME || "", "OpenJarvis");

const OPENJARVIS_PYTHON =
  process.env.OPENJARVIS_PYTHON ||
  path.join(OPENJARVIS_ROOT, ".venv", "bin", "python");

const BASE_PORT =
  Number(process.env.OPENJARVIS_AGENT_BASE_PORT) || 8100;

const workers = new Map();

function portForProject(projectId) {
  let hash = 0;

  for (const char of String(projectId)) {
    hash =
      (hash * 31 + char.charCodeAt(0)) >>> 0;
  }

  return BASE_PORT + (hash % 500);
}

function workerUrl(port) {
  return `http://127.0.0.1:${port}/v1`;
}

const WORKER_RUNTIME_ROOT = path.join(
  __dirname,
  "..",
  "..",
  ".openjarvis-workers"
);

function workerHome(projectId) {
  return path.join(
    path.resolve(WORKER_RUNTIME_ROOT),
    String(projectId)
  );
}

function ensureWorkerConfig(projectId) {
  const home = workerHome(projectId);
  const configPath = path.join(home, "config.toml");

  const config = [
    "[intelligence]",
    "max_tokens = 16384",
    "",
    "[agent]",
    "max_turns = 30",
    "",
    "[tools]",
    'enabled = "apply_patch,audio_transcribe,calculator,calendar_search,calendar_upcoming,code_interpreter,db_query,digest_collect,file_read,file_write,render_html,get_weather,git_commit,git_diff,git_log,git_status,http_request,image_generate,llm,pdf_extract,repl,retrieval,scan_chunks,skill_manage,text_to_speech,think,user_profile_manage,web_search"',
    "",
    "[tools.weather]",
    'provider = "openweathermap"',
    'default_location = "Dhulian, West Bengal, India"',
    'units = "metric"',
    'lang = "en"',
    ""
  ].join("\n");

  require("fs").mkdirSync(home, { recursive: true });
  require("fs").writeFileSync(configPath, config, "utf8");

  return {
    home,
    configPath
  };
}

async function waitForWorker(
  port,
  timeoutMs = 10000,
  child = null
) {
  const started = Date.now();

  while (Date.now() - started < timeoutMs) {
    if (child && child.exitCode !== null) {
      throw new Error(
        `OpenJarvis worker exited during startup (code ${child.exitCode}) on port ${port}`
      );
    }

    try {
      const response = await fetch(
        `${workerUrl(port)}/models`,
        { signal: AbortSignal.timeout(1000) }
      );

      if (response.ok) {
        return true;
      }
    } catch {}

    await new Promise(resolve =>
      setTimeout(resolve, 250)
    );
  }

  throw new Error(
    `OpenJarvis worker failed to become ready on port ${port}`
  );
}

async function startWorker({
  projectId,
  workspace,
  model
} = {}) {
  if (!projectId) {
    throw new Error("Project ID is required");
  }

  if (!workspace) {
    throw new Error("Workspace is required");
  }

  const existing = workers.get(projectId);

  if (existing) {
    return existing;
  }

  const port = portForProject(projectId);

  // Reuse a healthy endpoint before spawning a duplicate worker.
  // The models endpoint may be slow even while the server is healthy.
  try {
    const response = await fetch(
      `http://127.0.0.1:${port}/health`,
      { signal: AbortSignal.timeout(1500) }
    );

    if (response.ok) {
      return {
        projectId,
        workspace: path.resolve(workspace),
        port,
        url: workerUrl(port),
        process: null,
        reusedExisting: true
      };
    }
  } catch {}

  const child = spawn(
    OPENJARVIS_PYTHON,
    [
      "-m",
      "openjarvis.cli",
      "serve",
      "--host",
      "127.0.0.1",
      "--port",
      String(port),
      "--engine",
      "cloud",
      "--model",
      model ||
        process.env.OPENJARVIS_MODEL ||
        "gemini-flash-lite-latest",
      "--agent",
      "orchestrator"
    ],
    {
      cwd: (() => {
        const resolved = path.resolve(workspace);
        require("fs").mkdirSync(resolved, { recursive: true });
        return resolved;
      })(),
      env: (() => {
        const workerConfig = ensureWorkerConfig(projectId);

        return {
          ...process.env,

          // Keep every ECLIPSEVEX worker's OpenJarvis
          // runtime state isolated from the main server.
          OPENJARVIS_HOME: workerConfig.home,

          // Explicit per-worker configuration enables the
          // complete ECLIPSEVEX agent tool set.
          OPENJARVIS_CONFIG: workerConfig.configPath,

          // Restrict OpenJarvis file tools to this
          // project's workspace only.
          OPENJARVIS_WORKSPACE: path.resolve(workspace)
        };
      })(),
      stdio: [
        "ignore",
        "pipe",
        "pipe"
      ]
    }
  );

  const worker = {
    projectId,
    workspace: path.resolve(workspace),
    port,
    url: workerUrl(port),
    process: child
  };

  workers.set(projectId, worker);

  const cleanup = () => {
    if (workers.get(projectId)?.process === child) {
      workers.delete(projectId);
    }
  };

  child.once("exit", cleanup);
  child.once("error", cleanup);

  child.stdout.on("data", chunk => {
    process.stdout.write(
      `[OpenJarvis:${projectId}] ${chunk}`
    );
  });

  child.stderr.on("data", chunk => {
    process.stderr.write(
      `[OpenJarvis:${projectId}] ${chunk}`
    );
  });

  try {
    await waitForWorker(port, 10000, child);
  } catch (error) {
    try {
      child.kill("SIGTERM");
    } catch {}

    cleanup();
    throw error;
  }

  return worker;
}

function getWorker(projectId) {
  return workers.get(projectId) || null;
}

function stopWorker(projectId) {
  const worker = workers.get(projectId);

  if (!worker) {
    return false;
  }

  try {
    worker.process.kill("SIGTERM");
  } catch {}

  workers.delete(projectId);

  return true;
}

function stopAllWorkers() {
  for (const projectId of workers.keys()) {
    stopWorker(projectId);
  }
}

module.exports = {
  startWorker,
  getWorker,
  stopWorker,
  stopAllWorkers,
  portForProject
};
