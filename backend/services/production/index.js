const crypto = require("crypto");
const openmontage = require("./openmontage");

const jobs = new Map();
const videos = new Map();

function createProductionJob({
  userId,
  projectId,
  title,
  pipelineType = "animation"
}) {
  if (!userId) {
    throw new Error("Production job requires a user ID");
  }

  const jobId = crypto.randomUUID();

  const job = {
    id: jobId,
    userId,
    projectId: projectId || null,
    title: String(title || "ECLIPSEVEX Production").trim(),
    pipelineType,
    status: "created",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  jobs.set(jobId, job);

  return job;
}

function getProductionJob(jobId, userId) {
  const job = jobs.get(jobId);

  if (!job || job.userId !== userId) {
    return null;
  }

  return job;
}

function getGeneratedVideo(videoId, userId) {
  const video = videos.get(videoId);

  if (!video || video.userId !== userId) {
    return null;
  }

  return video;
}

async function inspectRuntime() {
  return openmontage.runtime();
}

async function inspectPipeline(pipelineType) {
  return openmontage.pipeline(pipelineType);
}

async function initializeJob(job) {
  const result = await openmontage.initProject({
    projectId: `eclipsevex-${job.id}`,
    title: job.title,
    pipelineType: job.pipelineType
  });

  job.openmontageProjectId = `eclipsevex-${job.id}`;
  job.status = "initialized";
  job.updatedAt = new Date().toISOString();

  return {
    job,
    openmontage: result
  };
}

async function getJobCheckpoint(job) {
  if (!job.openmontageProjectId) {
    throw new Error("Production job has not been initialized");
  }

  return openmontage.checkpoint({
    projectId: job.openmontageProjectId,
    pipelineType: job.pipelineType
  });
}

async function generateVideo({
  userId,
  prompt,
  provider = "veo",
  duration = "8s",
  aspectRatio = "16:9",
  resolution = "1080p",
  generateAudio = true,
  projectId
}) {
  if (!userId) {
    throw new Error("Video generation requires a user ID");
  }

  const cleanPrompt = String(prompt || "").trim();

  if (!cleanPrompt) {
    throw new Error("Video prompt is required");
  }

  const allowedProviders = new Set([
    "veo",
    "gemini_omni"
  ]);

  if (!allowedProviders.has(provider)) {
    throw new Error(
      `Unsupported video provider: ${provider}`
    );
  }

  const videoId = crypto.randomUUID();

  const safeProjectId = String(
    projectId || `video-${videoId}`
  ).replace(/[^a-zA-Z0-9._-]/g, "-");

  const path = require("path");

  const openmontageRoot =
    process.env.OPENMONTAGE_ROOT ||
    path.join(
      process.env.HOME ||
        "/data/data/com.termux/files/home",
      "OpenMontage"
    );

  const outputPath = path.join(
    openmontageRoot,
    "projects",
    safeProjectId,
    "renders",
    `eclipsevex-${videoId}.mp4`
  );

  const result = await openmontage.generateVideo({
    prompt: cleanPrompt,
    provider,
    duration,
    aspectRatio,
    resolution,
    generateAudio,
    outputPath
  });

  const video = {
    id: videoId,
    userId,
    projectId: projectId || null,
    provider,
    outputPath,
    createdAt: new Date().toISOString()
  };

  videos.set(videoId, video);

  return {
    ...result,
    videoId,
    userId,
    projectId: projectId || null
  };
}

module.exports = {
  createProductionJob,
  getProductionJob,
  inspectRuntime,
  inspectPipeline,
  initializeJob,
  getJobCheckpoint,
  generateVideo,
  getGeneratedVideo
};
