"use strict";

const fs = require("fs");
const path = require("path");

const PROJECT_ROOT = path.resolve(__dirname, "../../../..");
const SKILL_ROOT = path.join(
  PROJECT_ROOT,
  "skills",
  "self-improving-agent"
);

const LEARNINGS_ROOT = path.join(PROJECT_ROOT, ".learnings");

const FILES = {
  learnings: path.join(LEARNINGS_ROOT, "LEARNINGS.md"),
  errors: path.join(LEARNINGS_ROOT, "ERRORS.md"),
  features: path.join(LEARNINGS_ROOT, "FEATURE_REQUESTS.md")
};

function ensureInitialized() {
  fs.mkdirSync(LEARNINGS_ROOT, { recursive: true });

  const defaults = {
    learnings:
      "# Learnings\n\nCorrections, insights, and knowledge gaps captured during development.\n\n**Categories**: correction | insight | knowledge_gap | best_practice\n**Areas**: frontend | backend | infra | tests | docs | config\n**Statuses**: pending | in_progress | resolved | wont_fix | promoted | promoted_to_skill\n\n---\n",
    errors:
      "# Errors Log\n\nCommand failures, exceptions, and unexpected behaviors.\n\n---\n",
    features:
      "# Feature Requests\n\nCapabilities requested by user that don't currently exist.\n\n---\n"
  };

  for (const [key, content] of Object.entries(defaults)) {
    if (!fs.existsSync(FILES[key])) {
      fs.writeFileSync(FILES[key], content, "utf8");
    }
  }
}

function assertOriginalSkill() {
  const skillFile = path.join(SKILL_ROOT, "SKILL.md");

  if (!fs.existsSync(skillFile)) {
    throw new Error(
      "Original @pskoett/self-improving-agent skill is missing: " +
      skillFile
    );
  }

  return skillFile;
}

function nextId(prefix) {
  ensureInitialized();

  const date = new Date()
    .toISOString()
    .slice(0, 10)
    .replace(/-/g, "");

  const file =
    prefix === "LRN"
      ? FILES.learnings
      : prefix === "ERR"
        ? FILES.errors
        : FILES.features;

  const existing = fs.existsSync(file)
    ? fs.readFileSync(file, "utf8")
    : "";

  const regex = new RegExp(
    `${prefix}-${date}-(\\d+)`,
    "g"
  );

  const numbers = [];
  let match;

  while ((match = regex.exec(existing)) !== null) {
    numbers.push(Number(match[1]));
  }

  const next = numbers.length
    ? Math.max(...numbers) + 1
    : 1;

  return `${prefix}-${date}-${String(next).padStart(3, "0")}`;
}

function append(file, content) {
  ensureInitialized();

  fs.appendFileSync(
    file,
    `\n${content.trim()}\n`,
    "utf8"
  );
}

function maintenanceBlock({
  claim = "unknown — identify the reusable inference/instruction during triage",
  scope = "ECLIPSEVEX-AI",
  authority = "original @pskoett/self-improving-agent skill guidance",
  decay = "unknown / unknown",
  revalidate =
    "before relying on the claim, establish scope/authority and choose the cause-specific check and trigger",
  validation = "pending",
  evidence = "none yet",
  disposition = "retain — provisional, not validated",
  guidance = "none"
} = {}) {
  return [
    "### Maintenance",
    `- Claim: ${claim}`,
    `- Scope: ${scope}`,
    `- Authority: ${authority}`,
    `- Decay: ${decay}`,
    `- Revalidate: ${revalidate}`,
    `- Validation: ${validation}`,
    `- Evidence: ${evidence}`,
    `- Disposition: ${disposition}`,
    `- Guidance: ${guidance}`
  ].join("\n");
}

function recordCorrection({
  summary,
  details,
  suggestedAction,
  priority = "medium",
  area = "backend",
  relatedFiles = "",
  tags = "",
  source = "user_feedback",
  patternKey = "",
  guidance = ""
} = {}) {
  assertOriginalSkill();

  const id = nextId("LRN");
  const now = new Date().toISOString();
  const date = now.slice(0, 10);

  const entry = [
    `## [${id}] correction`,
    `**Logged**: ${now}`,
    `**Priority**: ${priority}`,
    `**Status**: pending`,
    `**Area**: ${area}`,
    "",
    "### Summary",
    summary || "Correction captured from user feedback.",
    "",
    "### Details",
    details || "The user corrected an agent assumption.",
    "",
    "### Suggested Action",
    suggestedAction || "Review and apply the corrected guidance.",
    "",
    "### Metadata",
    `- Source: ${source}`,
    `- Related Files: ${relatedFiles || "none specified"}`,
    `- Tags: ${tags || "correction"}`,
    "- See Also: none",
    `- Pattern-Key: ${patternKey || `${area}.user-correction`}`,
    "- Recurrence-Count: 1",
    `- First-Seen: ${date}`,
    `- Last-Seen: ${date}`,
    "",
    maintenanceBlock({
      guidance: guidance || "Review before relying on this correction."
    }),
    "",
    "---"
  ].join("\n");

  append(FILES.learnings, entry);
  return id;
}

function recordError({
  skillOrCommand = "eclipsevex-agent",
  summary,
  error,
  command = "",
  context = "",
  suggestedFix = "Investigate the failure and verify the fix before marking resolved.",
  priority = "high",
  area = "backend",
  reproducible = "unknown",
  relatedFiles = "",
  patternKey = "",
  guidance = ""
} = {}) {
  assertOriginalSkill();

  const id = nextId("ERR");
  const now = new Date().toISOString();
  const date = now.slice(0, 10);

  const safeError = String(
    error || "No error excerpt supplied."
  )
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, "Bearer [REDACTED]")
    .replace(/(api[_-]?key|token|secret|password)\s*[=:]\s*\S+/gi, "$1=[REDACTED]")
    .slice(0, 1000);

  const entry = [
    `## [${id}] ${skillOrCommand}`,
    `**Logged**: ${now}`,
    `**Priority**: ${priority}`,
    `**Status**: pending`,
    `**Area**: ${area}`,
    "",
    "### Summary",
    summary || "Command or agent operation failed.",
    "",
    "### Error",
    "```",
    safeError,
    "```",
    "",
    "### Context",
    `- Command/operation attempted: ${command || "Not specified"}`,
    `- Input and environment relevant to reproduction: ${context || "Not specified"}`,
    "",
    "### Suggested Fix",
    suggestedFix,
    "",
    "### Metadata",
    `- Reproducible: ${reproducible}`,
    `- Related Files: ${relatedFiles || "none specified"}`,
    "- See Also: none",
    `- Pattern-Key: ${patternKey || `${area}.runtime-error`}`,
    "- Recurrence-Count: 1",
    `- First-Seen: ${date}`,
    `- Last-Seen: ${date}`,
    "",
    maintenanceBlock({
      guidance:
        guidance ||
        "Verify the actual cause and fix before promoting reusable guidance."
    }),
    "",
    "---"
  ].join("\n");

  append(FILES.errors, entry);
  return id;
}

function recordFeatureRequest({
  capability,
  userContext = "",
  complexity = "medium",
  suggestedImplementation = "",
  priority = "medium",
  area = "backend",
  frequency = "first_time",
  relatedFeatures = "",
  patternKey = ""
} = {}) {
  assertOriginalSkill();

  const id = nextId("FEAT");
  const now = new Date().toISOString();

  const entry = [
    `## [${id}] capability_request`,
    `**Logged**: ${now}`,
    `**Priority**: ${priority}`,
    `**Status**: pending`,
    `**Area**: ${area}`,
    "",
    "### Requested Capability",
    capability || "Capability not specified.",
    "",
    "### User Context",
    userContext || "Not specified.",
    "",
    "### Complexity Estimate",
    complexity,
    "",
    "### Suggested Implementation",
    suggestedImplementation || "Needs technical investigation.",
    "",
    "### Metadata",
    `- Frequency: ${frequency}`,
    `- Related Features: ${relatedFeatures || "none specified"}`,
    ...(patternKey
      ? [`- Pattern-Key: ${patternKey}`]
      : []),
    "",
    maintenanceBlock({
      guidance:
        "Validate the capability need and implementation approach before treating it as reusable guidance."
    }),
    "",
    "---"
  ].join("\n");

  append(FILES.features, entry);
  return id;
}

function search(query = "") {
  ensureInitialized();

  const q = String(query)
    .trim()
    .toLowerCase();

  if (!q) {
    return [];
  }

  const results = [];

  for (const [type, file] of Object.entries(FILES)) {
    const text = fs.readFileSync(file, "utf8");

    const matches = text
      .split(/\n(?=## )/)
      .filter((entry) =>
        entry.toLowerCase().includes(q)
      );

    if (matches.length) {
      results.push({
        type,
        file,
        matches
      });
    }
  }

  return results;
}

function status() {
  ensureInitialized();

  const skillFile = assertOriginalSkill();

  return {
    originalSkill: {
      installed: true,
      skillFile,
      root: SKILL_ROOT
    },
    learnings: {
      root: LEARNINGS_ROOT,
      files: FILES
    }
  };
}

module.exports = {
  PROJECT_ROOT,
  SKILL_ROOT,
  LEARNINGS_ROOT,
  FILES,
  ensureInitialized,
  assertOriginalSkill,
  recordCorrection,
  recordError,
  recordFeatureRequest,
  search,
  status
};
