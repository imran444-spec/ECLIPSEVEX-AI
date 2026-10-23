const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

const OPENMONTAGE_ROOT =
  process.env.OPENMONTAGE_ROOT ||
  path.join(process.env.HOME || "/data/data/com.termux/files/home", "OpenMontage");

const PYTHON =
  process.env.OPENMONTAGE_PYTHON ||
  path.join(OPENMONTAGE_ROOT, ".venv", "bin", "python");

function runPython(payload, timeoutMs = 30000) {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(PYTHON)) {
      return reject(
        new Error(`OpenMontage Python runtime not found: ${PYTHON}`)
      );
    }

    const child = spawn(
      PYTHON,
      ["-c", PYTHON_BRIDGE],
      {
        cwd: OPENMONTAGE_ROOT,
        env: {
          ...process.env,
          PYTHONUNBUFFERED: "1"
        },
        stdio: ["pipe", "pipe", "pipe"]
      }
    );

    let stdout = "";
    let stderr = "";
    let finished = false;

    const timer = setTimeout(() => {
      if (finished) return;
      finished = true;
      child.kill("SIGTERM");
      reject(new Error("OpenMontage operation timed out"));
    }, timeoutMs);

    child.stdout.on("data", chunk => {
      stdout += chunk.toString();
    });

    child.stderr.on("data", chunk => {
      stderr += chunk.toString();
    });

    child.on("error", error => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      reject(error);
    });

    child.on("close", code => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);

      if (code !== 0) {
        return reject(
          new Error(
            stderr.trim() ||
            stdout.trim() ||
            `OpenMontage exited with code ${code}`
          )
        );
      }

      try {
        const result = JSON.parse(stdout.trim());
        resolve(result);
      } catch {
        reject(
          new Error(
            `Invalid OpenMontage response: ${stdout.trim()}`
          )
        );
      }
    });

    child.stdin.end(JSON.stringify(payload));
  });
}

const PYTHON_BRIDGE = String.raw`
import json
import sys
from pathlib import Path

ROOT = Path.cwd()

payload = json.loads(sys.stdin.read())
operation = payload.get("operation")

if operation == "runtime":
    from lib.pipeline_loader import (
        list_pipelines,
        load_pipeline_readonly,
        get_stage_order,
    )

    pipelines = list_pipelines(ROOT / "pipeline_defs")

    result = {
        "success": True,
        "openmontage_root": str(ROOT),
        "pipelines": pipelines,
        "python": sys.version.split()[0],
    }

elif operation == "pipeline":
    from lib.pipeline_loader import (
        load_pipeline_readonly,
        get_stage_order,
    )

    name = payload["pipeline"]

    manifest = load_pipeline_readonly(
        name,
        ROOT / "pipeline_defs"
    )

    result = {
        "success": True,
        "pipeline": name,
        "stages": get_stage_order(manifest),
        "manifest": manifest,
    }

elif operation == "init_project":
    from lib.checkpoint import init_project

    project_id = payload["project_id"]
    title = payload["title"]
    pipeline_type = payload["pipeline_type"]

    project_path = init_project(
        project_id,
        title=title,
        pipeline_type=pipeline_type,
        pipeline_dir=ROOT / "projects",
    )

    result = {
        "success": True,
        "project_id": project_id,
        "project_path": str(project_path),
    }

elif operation == "checkpoint":
    from lib.checkpoint import (
        read_checkpoint,
        get_latest_checkpoint,
        get_completed_stages,
        get_next_stage,
    )

    project_id = payload["project_id"]
    pipeline_type = payload["pipeline_type"]

    project_dir = ROOT / "projects" / project_id

    completed = get_completed_stages(
        ROOT / "projects",
        project_id,
        pipeline_type=pipeline_type,
    )

    latest = get_latest_checkpoint(
        ROOT / "projects",
        project_id,
    )

    next_stage = get_next_stage(
        ROOT / "projects",
        project_id,
        pipeline_type=pipeline_type,
    )

    result = {
        "success": True,
        "project_id": project_id,
        "completed_stages": completed,
        "latest_checkpoint": latest,
        "next_stage": next_stage,
        "project_exists": project_dir.exists(),
    }

elif operation == "video_generate":
    from tools.tool_registry import ToolRegistry

    prompt = str(payload.get("prompt") or "").strip()
    provider = str(payload.get("provider") or "veo").strip()
    duration = str(payload.get("duration") or "8s").strip()
    aspect_ratio = str(
        payload.get("aspect_ratio") or "16:9"
    ).strip()
    resolution = str(
        payload.get("resolution") or "1080p"
    ).strip()
    generate_audio = bool(
        payload.get("generate_audio", True)
    )
    output_path = str(
        payload.get("output_path") or ""
    ).strip()

    if not prompt:
        raise ValueError("Video prompt is required")

    if provider not in {"veo", "gemini_omni"}:
        raise ValueError("Unsupported video provider")

    if not output_path:
        raise ValueError("Video output path is required")

    output_file = Path(output_path).resolve()

    if ROOT not in output_file.parents:
        raise ValueError(
            "Video output path must remain inside OpenMontage"
        )

    output_file.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    registry = ToolRegistry()
    registry.ensure_discovered()

    tool_name = (
        "veo_video"
        if provider == "veo"
        else "gemini_omni_video"
    )

    tool = registry.get(tool_name)

    if tool is None:
        raise RuntimeError(
            f"OpenMontage video tool not found: {tool_name}"
        )

    status = tool.get_status().value

    if status != "available":
        raise RuntimeError(
            f"OpenMontage video tool unavailable: {tool_name}"
        )

    if provider == "veo":
        inputs = {
            "operation": "text_to_video",
            "backend": "auto",
            "prompt": prompt,
            "duration": duration,
            "aspect_ratio": aspect_ratio,
            "resolution": resolution,
            "generate_audio": generate_audio,
            "output_path": str(output_file),
        }
    else:
        inputs = {
            "operation": "text_to_video",
            "prompt": prompt,
            "duration": duration.replace("s", ""),
            "aspect_ratio": aspect_ratio,
            "store": True,
            "output_path": str(output_file),
        }

    tool_result = tool.execute(inputs)

    if not tool_result.success:
        raise RuntimeError(
            tool_result.error
            or f"{tool_name} video generation failed"
        )

    result_data = tool_result.data or {}

    if not output_file.exists():
        raise RuntimeError(
            "Video provider reported success but no output file was created"
        )

    result = {
        "success": True,
        "provider": provider,
        "tool": tool_name,
        "output": str(output_file),
        "size_bytes": output_file.stat().st_size,
        "data": result_data,
    }

else:
    raise ValueError(
        f"Unsupported OpenMontage bridge operation: {operation}"
    )

print(json.dumps(result, default=str))
`;

async function runtime() {
  return runPython({
    operation: "runtime"
  });
}

async function pipeline(pipelineName) {
  return runPython({
    operation: "pipeline",
    pipeline: pipelineName
  });
}

async function initProject({
  projectId,
  title,
  pipelineType
}) {
  return runPython({
    operation: "init_project",
    project_id: projectId,
    title,
    pipeline_type: pipelineType
  });
}

async function checkpoint({
  projectId,
  pipelineType
}) {
  return runPython({
    operation: "checkpoint",
    project_id: projectId,
    pipeline_type: pipelineType
  });
}

async function generateVideo({
  prompt,
  provider = "veo",
  duration = "8s",
  aspectRatio = "16:9",
  resolution = "1080p",
  generateAudio = true,
  outputPath
}) {
  return runPython(
    {
      operation: "video_generate",
      prompt,
      provider,
      duration,
      aspect_ratio: aspectRatio,
      resolution,
      generate_audio: generateAudio,
      output_path: outputPath
    },
    900000
  );
}

module.exports = {
  runtime,
  pipeline,
  initProject,
  checkpoint,
  generateVideo
};
