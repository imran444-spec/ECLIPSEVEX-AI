const fs = require("fs");
const path = require("path");

const PROJECT_ROOT = path.resolve(__dirname, "../../..");
const LEARNINGS_DIR = path.join(PROJECT_ROOT, ".learnings");

const FILES = {
  learnings: path.join(LEARNINGS_DIR, "LEARNINGS.md"),
  errors: path.join(LEARNINGS_DIR, "ERRORS.md"),
  featureRequests: path.join(LEARNINGS_DIR, "FEATURE_REQUESTS.md")
};

const DECAY_TYPES = new Set([
  "reality",
  "decision",
  "dependency",
  "relevance",
  "unknown"
]);

const DECAY_RATES = new Set([
  "fast",
  "medium",
  "slow",
  "durable",
  "unknown"
]);

const VALIDATION_STATES = new Set([
  "pending",
  "verified",
  "unresolved",
  "contradicted"
]);

const DISPOSITIONS = new Set([
  "retain",
  "revise",
  "externalize",
  "retire"
]);

function ensureFiles() {
  fs.mkdirSync(LEARNINGS_DIR, { recursive: true });

  const defaults = {
    [FILES.learnings]:
      "# Learnings\n\nCorrections, insights, and knowledge gaps captured during development.\n\n**Categories**: correction | insight | knowledge_gap | best_practice\n\n---\n",
    [FILES.errors]:
      "# Errors\n\nCommand failures and integration errors.\n\n---\n",
    [FILES.featureRequests]:
      "# Feature Requests\n\nCapabilities requested by the user.\n\n---\n"
  };

  for (const [file, content] of Object.entries(defaults)) {
    if (!fs.existsSync(file)) {
      fs.writeFileSync(file, content, "utf8");
    }
  }
}

function timestamp() {
  return new Date().toISOString();
}

function dateId() {
  return timestamp().slice(0, 10).replace(/-/g, "");
}

function id(prefix) {
  return `${prefix}-${dateId()}-${Math.random()
    .toString(36)
    .slice(2, 8)
    .toUpperCase()}`;
}

function clean(value, max = 1000) {
  return String(value ?? "")
    .replace(/\r/g, "")
    .replace(/\x1b\[[0-9;]*m/g, "")
    .replace(/-----BEGIN [^-]+-----[\s\S]*?-----END [^-]+-----/g, "[REDACTED]")
    .slice(0, max)
    .trim();
}

function normalizeChoice(value, allowed, fallback) {
  const normalized = String(value || "").trim().toLowerCase();
  return allowed.has(normalized) ? normalized : fallback;
}

function normalizeCount(value) {
  const count = Number(value);
  return Number.isFinite(count) && count > 0
    ? Math.floor(count)
    : 1;
}

function append(file, content) {
  ensureFiles();
  fs.appendFileSync(file, `\n${content.trim()}\n`, "utf8");
}

function maintenanceBlock({
  authority = "agent observation",
  decayType = "unknown",
  decayRate = "unknown",
  revalidate = "when source, decision, dependency, configuration, or task changes",
  validation = "pending",
  evidence = "none yet",
  disposition = "retain"
} = {}) {
  return [
    "### Maintenance",
    `- Authority: ${clean(authority, 300)}`,
    `- Decay: ${normalizeChoice(decayType, DECAY_TYPES, "unknown")}`,
    `- Decay-Rate: ${normalizeChoice(decayRate, DECAY_RATES, "unknown")}`,
    `- Revalidate: ${clean(revalidate, 500)}`,
    `- Validation: ${normalizeChoice(validation, VALIDATION_STATES, "pending")}`,
    `- Evidence: ${clean(evidence, 500)}`,
    `- Disposition: ${normalizeChoice(disposition, DISPOSITIONS, "retain")}`
  ].join("\n");
}

function findPatternEntries(file, patternKey) {
  ensureFiles();

  const key = String(patternKey || "").trim();

  if (!key) {
    return [];
  }

  const content = fs.readFileSync(file, "utf8");
  const blocks = content.split(/\n(?=## )/);

  return blocks.filter(block => {
    const match = block.match(/^- Pattern-Key:\s*(.+)$/m);
    return match && match[1].trim() === key;
  });
}

function findLearningPattern(patternKey) {
  return findPatternEntries(FILES.learnings, patternKey);
}

function findErrorPattern(patternKey) {
  return findPatternEntries(FILES.errors, patternKey);
}

function recurrenceForPattern(file, patternKey) {
  const entries = findPatternEntries(file, patternKey);

  if (!entries.length) {
    return {
      exists: false,
      recurrenceCount: 0,
      entries: []
    };
  }

  let highest = 1;

  for (const entry of entries) {
    const match = entry.match(/^- Recurrence-Count:\s*(\d+)$/m);

    if (match) {
      highest = Math.max(highest, Number(match[1]));
    }
  }

  return {
    exists: true,
    recurrenceCount: highest,
    entries
  };
}

function recurrenceForLearning(patternKey) {
  return recurrenceForPattern(FILES.learnings, patternKey);
}

function recurrenceForError(patternKey) {
  return recurrenceForPattern(FILES.errors, patternKey);
}

function recordError({
  name = "unknown-error",
  summary = "",
  error = "",
  command = "",
  area = "agent",
  relatedFiles = "",
  patternKey = "",
  scope = "ECLIPSEVEX AI project",
  authority = "runtime observation",
  decayType = "unknown",
  decayRate = "unknown",
  revalidate = "when related code, dependency, configuration, or task changes",
  validation = "pending",
  evidence = "none yet",
  disposition = "retain",
  guidance = "Investigate before repeating the failed operation.",
  recurrenceCount = 1,
  firstSeen = "",
  lastSeen = ""
} = {}) {
  const entryId = id("ERR");
  const recorded = timestamp();
  const existingPattern = recurrenceForError(patternKey);
  const recurrence = existingPattern.exists
    ? existingPattern.recurrenceCount + 1
    : normalizeCount(recurrenceCount);

  append(
    FILES.errors,
    [
      `## ${entryId}`,
      `- Status: pending`,
      `- Recorded: ${recorded}`,
      `- Name: ${clean(name, 200)}`,
      `- Summary: ${clean(summary, 1000)}`,
      `- Error: ${clean(error, 2000)}`,
      `- Command: ${clean(command, 1000)}`,
      `- Area: ${clean(area, 300)}`,
      `- Related Files: ${clean(relatedFiles, 1000)}`,
      `- Pattern-Key: ${clean(patternKey, 300)}`,
      `- Scope: ${clean(scope, 500)}`,
      `- Recurrence-Count: ${recurrence}`,
      `- First-Seen: ${clean(firstSeen || recorded, 100)}`,
      `- Last-Seen: ${clean(lastSeen || recorded, 100)}`,
      "",
      "### Resolution",
      "- Resolved: pending",
      "- Commit/PR: pending",
      "- Notes: pending",
      "",
      maintenanceBlock({
        authority,
        decayType,
        decayRate,
        revalidate,
        validation,
        evidence,
        disposition
      }),
      "",
      `- Guidance: ${clean(guidance, 1000)}`
    ].join("\n")
  );

  return entryId;
}

function recordLearning({
  category = "insight",
  title = "",
  claim = "",
  scope = "ECLIPSEVEX AI project",
  source = "agent",
  guidance = "",
  patternKey = "",
  authority = "agent observation",
  decayType = "unknown",
  decayRate = "unknown",
  revalidate = "when source, decision, dependency, configuration, or task changes",
  validation = "pending",
  evidence = "none yet",
  disposition = "retain",
  recurrenceCount = 1,
  firstSeen = "",
  lastSeen = ""
} = {}) {
  const entryId = id("LRN");
  const recorded = timestamp();
  const existingPattern = recurrenceForLearning(patternKey);
  const recurrence = existingPattern.exists
    ? existingPattern.recurrenceCount + 1
    : normalizeCount(recurrenceCount);

  append(
    FILES.learnings,
    [
      `## ${entryId}`,
      `- Status: pending`,
      `- Recorded: ${recorded}`,
      `- Category: ${clean(category, 100)}`,
      `- Title: ${clean(title, 300)}`,
      `- Claim: ${clean(claim, 2000)}`,
      `- Scope: ${clean(scope, 500)}`,
      `- Source: ${clean(source, 500)}`,
      `- Pattern-Key: ${clean(patternKey, 300)}`,
      `- Recurrence-Count: ${recurrence}`,
      `- First-Seen: ${clean(firstSeen || recorded, 100)}`,
      `- Last-Seen: ${clean(lastSeen || recorded, 100)}`,
      "",
      "### Resolution",
      "- Resolved: pending",
      "- Commit/PR: pending",
      "- Notes: pending",
      "",
      maintenanceBlock({
        authority,
        decayType,
        decayRate,
        revalidate,
        validation,
        evidence,
        disposition
      }),
      "",
      `- Guidance: ${clean(guidance, 1000)}`
    ].join("\n")
  );

  return entryId;
}

function recordFeatureRequest({
  title = "",
  description = "",
  source = "user",
  scope = "ECLIPSEVEX AI project",
  authority = "user request",
  decayType = "relevance",
  decayRate = "medium",
  revalidate = "when project scope, user requirements, or implementation status changes",
  validation = "pending",
  evidence = "user-requested capability",
  disposition = "retain",
  guidance = "Review against the current roadmap before implementation."
} = {}) {
  const entryId = id("FEAT");
  const recorded = timestamp();

  append(
    FILES.featureRequests,
    [
      `## ${entryId}`,
      `- Status: pending`,
      `- Recorded: ${recorded}`,
      `- Title: ${clean(title, 300)}`,
      `- Description: ${clean(description, 2000)}`,
      `- Source: ${clean(source, 500)}`,
      `- Scope: ${clean(scope, 500)}`,
      "",
      maintenanceBlock({
        authority,
        decayType,
        decayRate,
        revalidate,
        validation,
        evidence,
        disposition
      }),
      "",
      `- Guidance: ${clean(guidance, 1000)}`
    ].join("\n")
  );

  return entryId;
}

function resolveEntry(file, entryId, {
  commit = "pending",
  notes = "",
  resolvedAt = timestamp()
} = {}) {
  ensureFiles();

  const idValue = String(entryId || "").trim();

  if (!idValue) {
    throw new Error("Entry ID is required");
  }

  const content = fs.readFileSync(file, "utf8");
  const blocks = content.split(/\n(?=## )/);

  let found = false;

  const updated = blocks.map(block => {
    if (!block.startsWith(`## ${idValue}`)) {
      return block;
    }

    found = true;

    let result = block.replace(
      /^- Status:\s*pending$/m,
      "- Status: resolved"
    );

    result = result.replace(
      /^- Status:\s*in_progress$/m,
      "- Status: resolved"
    );

    result = result.replace(
      /^- Status:\s*resolved$/m,
      "- Status: resolved"
    );

    result = result.replace(
      /^- Resolved:\s*pending$/m,
      `- Resolved: ${clean(resolvedAt, 100)}`
    );

    result = result.replace(
      /^- Commit\/PR:\s*pending$/m,
      `- Commit/PR: ${clean(commit, 500)}`
    );

    result = result.replace(
      /^- Notes:\s*pending$/m,
      `- Notes: ${clean(notes, 2000)}`
    );

    return result;
  });

  if (!found) {
    return {
      found: false,
      entryId: idValue
    };
  }

  fs.writeFileSync(
    file,
    updated.join("\n").trimEnd() + "\n",
    "utf8"
  );

  return {
    found: true,
    entryId: idValue,
    resolvedAt
  };
}

function resolveLearning(entryId, options = {}) {
  return resolveEntry(FILES.learnings, entryId, options);
}

function resolveError(entryId, options = {}) {
  return resolveEntry(FILES.errors, entryId, options);
}

function readFile(file) {
  ensureFiles();
  return fs.readFileSync(file, "utf8");
}

function getLearnings() {
  return readFile(FILES.learnings);
}

function getErrors() {
  return readFile(FILES.errors);
}

function getFeatureRequests() {
  return readFile(FILES.featureRequests);
}

function searchKnowledge(query, {
  includeErrors = true,
  includeFeatureRequests = true,
  limit = 10
} = {}) {
  ensureFiles();

  const needle = String(query || "").trim().toLowerCase();

  if (!needle) {
    return [];
  }

  const sources = [
    ["learning", FILES.learnings],
    ...(includeErrors ? [["error", FILES.errors]] : []),
    ...(includeFeatureRequests ? [["feature", FILES.featureRequests]] : [])
  ];

  const results = [];

  for (const [type, file] of sources) {
    const lines = fs.readFileSync(file, "utf8").split("\n");

    let current = null;

    for (const line of lines) {
      if (line.startsWith("## ")) {
        if (current) {
          results.push(current);
        }

        current = {
          type,
          id: line.slice(3).trim(),
          text: line
        };
      } else if (current) {
        current.text += `\n${line}`;
      }
    }

    if (current) {
      results.push(current);
    }
  }

  return results
    .filter(item => item.text.toLowerCase().includes(needle))
    .slice(0, Math.max(1, Number(limit) || 10));
}


function parseEntries(file) {
  ensureFiles();

  return fs.readFileSync(file, "utf8")
    .split(/\n(?=## )/)
    .filter(block => block.trim().startsWith("## "))
    .map(block => {
      const idMatch = block.match(/^## (.+)$/m);
      const statusMatch = block.match(/^- Status:\s*(.+)$/m);
      const patternMatch = block.match(/^- Pattern-Key:\s*(.*)$/m);
      const validationMatch = block.match(/^- Validation:\s*(.+)$/m);
      const dispositionMatch = block.match(/^- Disposition:\s*(.+)$/m);
      const lastSeenMatch = block.match(/^- Last-Seen:\s*(.+)$/m);

      return {
        id: idMatch ? idMatch[1].trim() : "",
        status: statusMatch ? statusMatch[1].trim() : "",
        patternKey: patternMatch ? patternMatch[1].trim() : "",
        validation: validationMatch ? validationMatch[1].trim() : "",
        disposition: dispositionMatch ? dispositionMatch[1].trim() : "",
        lastSeen: lastSeenMatch ? lastSeenMatch[1].trim() : "",
        block
      };
    });
}

function reviewKnowledge(query, {
  includeErrors = true,
  includeFeatureRequests = true,
  limit = 10
} = {}) {
  const results = searchKnowledge(query, {
    includeErrors,
    includeFeatureRequests,
    limit
  });

  return results.map(entry => ({
    ...entry,
    review: {
      applicable: true,
      action: "retain",
      reviewedAt: timestamp(),
      reason: "Matched current task context; requires runtime validation before reuse."
    }
  }));
}

function findEntriesByPattern(patternKey) {
  return {
    learnings: findLearningPattern(patternKey),
    errors: findErrorPattern(patternKey)
  };
}

function updateEntryMaintenance(file, entryId, {
  validation,
  evidence,
  disposition,
  guidance,
  reviewedAt = timestamp()
} = {}) {
  ensureFiles();

  const idValue = String(entryId || "").trim();
  if (!idValue) {
    throw new Error("Entry ID is required");
  }

  const content = fs.readFileSync(file, "utf8");
  const blocks = content.split(/\n(?=## )/);

  let found = false;

  const updated = blocks.map(block => {
    if (!block.startsWith(`## ${idValue}`)) {
      return block;
    }

    found = true;
    let result = block;

    if (validation) {
      result = result.replace(
        /^- Validation:\s*.+$/m,
        `- Validation: ${clean(validation, 100)}`
      );
    }

    if (evidence) {
      result = result.replace(
        /^- Evidence:\s*.+$/m,
        `- Evidence: ${clean(evidence, 500)}`
      );
    }

    if (disposition) {
      result = result.replace(
        /^- Disposition:\s*.+$/m,
        `- Disposition: ${normalizeChoice(disposition, DISPOSITIONS, "retain")}`
      );
    }

    if (guidance) {
      result = result.replace(
        /^- Guidance:\s*.+$/m,
        `- Guidance: ${clean(guidance, 1000)}`
      );
    }

    result += [
      "",
      "### Review",
      `- Reviewed: ${clean(reviewedAt, 100)}`,
      `- Validation: ${clean(validation || "unchanged", 100)}`,
      `- Evidence: ${clean(evidence || "unchanged", 500)}`,
      `- Disposition: ${clean(disposition || "unchanged", 100)}`
    ].join("\n");

    return result;
  });

  if (!found) {
    return {
      found: false,
      entryId: idValue
    };
  }

  fs.writeFileSync(
    file,
    updated.join("\n").trimEnd() + "\n",
    "utf8"
  );

  return {
    found: true,
    entryId: idValue,
    reviewedAt
  };
}

function maintainLearning(entryId, options = {}) {
  return updateEntryMaintenance(
    FILES.learnings,
    entryId,
    options
  );
}

function maintainError(entryId, options = {}) {
  return updateEntryMaintenance(
    FILES.errors,
    entryId,
    options
  );
}

function maintainFeatureRequest(entryId, options = {}) {
  return updateEntryMaintenance(
    FILES.featureRequests,
    entryId,
    options
  );
}

function promoteLearning(entryId, {
  targetFile = "AGENTS.md",
  guidance = "",
  projectRoot = PROJECT_ROOT
} = {}) {
  ensureFiles();

  const idValue = String(entryId || "").trim();
  if (!idValue) {
    throw new Error("Learning entry ID is required");
  }

  const entries = parseEntries(FILES.learnings);
  const entry = entries.find(item => item.id === idValue);

  if (!entry) {
    return {
      promoted: false,
      entryId: idValue
    };
  }

  const targetPath = path.resolve(projectRoot, targetFile);

  if (!targetPath.startsWith(path.resolve(projectRoot))) {
    throw new Error("Promotion target must remain inside the project");
  }

  const sourceRef = `.learnings/LEARNINGS.md#${idValue}`;

  const promotion = [
    "",
    `## Promoted Self-Improvement Guidance`,
    `- Source: ${sourceRef}`,
    `- Promoted: ${timestamp()}`,
    `- Guidance: ${clean(guidance || "Apply this validated learning when the same project condition occurs.", 2000)}`,
    ""
  ].join("\n");

  if (!fs.existsSync(targetPath)) {
    fs.writeFileSync(
      targetPath,
      "# ECLIPSEVEX AI Agent Guidance\n" + promotion,
      "utf8"
    );
  } else {
    fs.appendFileSync(targetPath, promotion, "utf8");
  }

  const content = fs.readFileSync(FILES.learnings, "utf8");
  const blocks = content.split(/\n(?=## )/);

  const updated = blocks.map(block => {
    if (!block.startsWith(`## ${idValue}`)) {
      return block;
    }

    let result = block.replace(
      /^- Status:\s*.+$/m,
      "- Status: promoted"
    );

    result += [
      "",
      "### Promotion",
      `- Promoted: ${timestamp()}`,
      `- Target: ${clean(targetFile, 500)}`,
      `- Source: ${sourceRef}`,
      `- Guidance: ${clean(guidance, 2000)}`
    ].join("\n");

    return result;
  });

  fs.writeFileSync(
    FILES.learnings,
    updated.join("\n").trimEnd() + "\n",
    "utf8"
  );

  return {
    promoted: true,
    entryId: idValue,
    targetFile,
    source: sourceRef
  };
}

function recordPatternOccurrence({
  type = "learning",
  patternKey = "",
  summary = "",
  source = "agent"
} = {}) {
  const key = clean(patternKey, 300);

  if (!key) {
    throw new Error("Pattern-Key is required");
  }

  const recurrence =
    type === "error"
      ? recurrenceForError(key)
      : recurrenceForLearning(key);

  return {
    type,
    patternKey: key,
    recurrenceCount: recurrence.exists
      ? recurrence.recurrenceCount + 1
      : 1,
    existingEntries: recurrence.entries.map(entry => entry.match(/^## (.+)$/m)?.[1] || ""),
    summary: clean(summary, 1000),
    source: clean(source, 500),
    recordedAt: timestamp()
  };
}

function maintenanceReview(query, {
  limit = 20
} = {}) {
  const matches = searchKnowledge(query, {
    limit
  });

  return matches.map(entry => ({
    type: entry.type,
    id: entry.id,
    text: entry.text,
    action: "review-required",
    reason: "Relevant knowledge should be revalidated against the current task."
  }));
}

module.exports = {
  PROJECT_ROOT,
  LEARNINGS_DIR,
  FILES,
  ensureFiles,
  recordError,
  recordLearning,
  recordFeatureRequest,
  getLearnings,
  getErrors,
  getFeatureRequests,
  searchKnowledge,
  findLearningPattern,
  findErrorPattern,
  recurrenceForLearning,
  recurrenceForError,
  resolveLearning,
  resolveError,
  reviewKnowledge,
  maintenanceReview,
  maintainLearning,
  maintainError,
  maintainFeatureRequest,
  promoteLearning,
  recordPatternOccurrence,
  findEntriesByPattern,
  DECAY_TYPES,
  DECAY_RATES,
  VALIDATION_STATES,
  DISPOSITIONS
};

