const {
  EVENT_TYPES
} = require("./events");

const {
  recordError,
  recordLearning,
  reviewKnowledge,
  recordPatternOccurrence
} = require("../self-improvement");

const fs = require("fs");
const path = require("path");

const MAX_REPAIR_ATTEMPTS = 3;

function resolveBuildCommand(agent, requestedCommand = "auto") {
  if (requestedCommand && requestedCommand !== "auto") {
    return requestedCommand;
  }

  const projectRoot = path.resolve(agent.workspaceRoot);

  if (fs.existsSync(path.join(projectRoot, "package.json"))) {
    return "npm run build";
  }

  return "static validate";
}

async function runAgentWorkflow({
  agent,
  task = null,
  buildCommand = "npm run build",
  maxRepairAttempts = MAX_REPAIR_ATTEMPTS,
  plan = null,
  repair = null,
  implement = null
} = {}) {
  if (!agent) {
    throw new Error("Agent session is required");
  }

  const resolvedBuildCommand = resolveBuildCommand(
    agent,
    buildCommand
  );

  console.log(
    "[AGENT DEBUG] requested build command:",
    buildCommand
  );

  console.log(
    "[AGENT DEBUG] workspace root:",
    agent.workspaceRoot
  );

  console.log(
    "[AGENT DEBUG] resolved build command:",
    resolvedBuildCommand
  );

  const repairLimit = Math.max(
    0,
    Math.min(
      Number(maxRepairAttempts) || MAX_REPAIR_ATTEMPTS,
      5
    )
  );

  agent.start();

  const knowledgeQuery = [
    plan || "",
    resolvedBuildCommand || "",
    agent.projectId || "",
    agent.workspaceRoot || ""
  ]
    .filter(Boolean)
    .join(" ");

  let relevantKnowledge = [];

  try {
    relevantKnowledge = reviewKnowledge(knowledgeQuery, {
      includeErrors: true,
      includeFeatureRequests: true,
      limit: 10
    });

    if (relevantKnowledge.length > 0) {
      console.log(
        `[SELF-IMPROVEMENT] Reviewed ${relevantKnowledge.length} relevant knowledge entries.`
      );

      agent.emit(EVENT_TYPES.PLANNING, {
        status:
          `Reviewing ${relevantKnowledge.length} relevant self-improvement entries`,
        knowledgeMatches: relevantKnowledge.map(entry => ({
          type: entry.type,
          id: entry.id,
          review: entry.review
        }))
      });
    }
  } catch (knowledgeError) {
    console.warn(
      "[SELF-IMPROVEMENT] Knowledge review failed:",
      knowledgeError.message
    );
  }

  agent.planning(
    plan || "Planning the project workflow"
  );

  await agent.ensureProject();

  let implementation = null;

  if (typeof implement === "function") {
    agent.emit(EVENT_TYPES.PLANNING, {
      status: "Implementing the requested project change"
    });

    implementation = await implement({
      agent,
      task: task || plan || "Run the requested ECLIPSEVEX AI project workflow",
      plan,
      onEvent: (event) => {
        if (!event || typeof event !== "object") {
          return;
        }

        const { type, ...data } = event;

        if (type) {
          agent.emit(type, data);
        }
      }
    });
  }

  let lastResult = null;
  let lastRepair = null;

  for (
    let attempt = 0;
    attempt <= repairLimit;
    attempt += 1
  ) {
    lastResult = await agent.runBuild(
      resolvedBuildCommand
    );

    if (lastResult.success) {
      if (attempt === 0) {
        try {
          const buildSummary =
            `Build completed successfully using ${resolvedBuildCommand}.`;

          const patternKey =
            "agent.successful-build";

          recordLearning({
            category: "best_practice",
            title: "Successful agent build",
            claim: buildSummary,
            scope: "ECLIPSEVEX AI agent workflow",
            source: "agent-build",
            guidance:
              "Reuse this successful build workflow when the same project build context is encountered again.",
            patternKey
          });

          const recurrence =
            recordPatternOccurrence({
              type: "learning",
              patternKey,
              summary: buildSummary,
              source: "agent-build"
            });

          console.log(
            `[SELF-IMPROVEMENT] Build pattern ${patternKey} occurrence #${recurrence.recurrenceCount}.`
          );
        } catch (learningError) {
          console.warn(
            "[SELF-IMPROVEMENT] Failed to record successful build:",
            learningError.message
          );
        }
      }

      if (attempt > 0) {
        try {
          const repairSummary =
            lastRepair?.summary ||
            `Repair attempt ${attempt} resolved the previous build failure.`;

          const patternKey =
            "agent.successful-repair";

          recordLearning({
            category: "best_practice",
            title: "Successful agent repair",
            claim: repairSummary,
            scope: "ECLIPSEVEX AI agent workflow",
            source: "agent-repair",
            guidance:
              "Reuse this repair pattern when the same failure or Pattern-Key is encountered again.",
            patternKey
          });

          const recurrence =
            recordPatternOccurrence({
              type: "learning",
              patternKey,
              summary: repairSummary,
              source: "agent-repair"
            });

          console.log(
            `[SELF-IMPROVEMENT] Repair pattern ${patternKey} occurrence #${recurrence.recurrenceCount}.`
          );
        } catch (learningError) {
          console.warn(
            "[SELF-IMPROVEMENT] Failed to record successful repair:",
            learningError.message
          );
        }
      }

      agent.emit(EVENT_TYPES.COMPLETED, {
        status: "Agent workflow completed",
        attempts: attempt
      });

      return {
        success: true,
        attempts: attempt,
        build: lastResult,
        implementation
      };
    }

    if (attempt >= repairLimit) {
      try {
        const patternKey =
          "agent.build-failure";

        const failureSummary =
          "Agent build failed after the maximum repair attempts.";

        console.log(
          "[SELF-IMPROVEMENT DEBUG] Entering build-error capture."
        );

        const capturedErrorId = recordError({
          name: "agent-build-failure",
          summary: failureSummary,
          error:
            lastResult.stderr ||
            lastResult.stdout ||
            "Build failed without output.",
          command:
            lastResult.command ||
            resolvedBuildCommand,
          area: "agent",
          relatedFiles: "",
          patternKey
        });

        console.log(
          "[SELF-IMPROVEMENT DEBUG] recordError returned:",
          capturedErrorId
        );

        const recurrence =
          recordPatternOccurrence({
            type: "error",
            patternKey,
            summary: failureSummary,
            source: "agent-build"
          });

        console.warn(
          `[SELF-IMPROVEMENT] Build failure pattern ${patternKey} occurrence #${recurrence.recurrenceCount}.`
        );
      } catch (learningError) {
        console.warn(
          "[SELF-IMPROVEMENT] Failed to record build error:",
          learningError.message
        );
      }

      agent.emit(EVENT_TYPES.ERROR, {
        status:
          "Build failed after the maximum repair attempts",
        attempts: attempt
      });

      return {
        success: false,
        attempts: attempt,
        build: lastResult,
        implementation
      };
    }

    agent.emit(EVENT_TYPES.REPAIR_STARTED, {
      status:
        `Repair attempt ${attempt + 1} of ${repairLimit}`,
      attempt: attempt + 1,
      error:
        lastResult.stderr ||
        lastResult.stdout ||
        null
    });

    if (typeof repair === "function") {
      lastRepair = await repair({
        agent,
        attempt: attempt + 1,
        build: lastResult
      });
    } else {
      return {
        success: false,
        attempts: attempt,
        build: lastResult,
        implementation,
        repairRequired: true
      };
    }
  }

  return {
    success: false,
    attempts: repairLimit,
    build: lastResult,
    implementation,
    relevantKnowledge
  };
}

module.exports = {
  MAX_REPAIR_ATTEMPTS,
  runAgentWorkflow
};
