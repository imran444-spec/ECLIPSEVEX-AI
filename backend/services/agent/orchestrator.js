const { EVENT_TYPES } = require("./events");

const {
  ensureFiles,
  getLearnings,
  getErrors,
  getFeatureRequests
} = require("../self-improvement");

function createAgentOrchestrator({
  agent,
  task,
  onEvent = null
} = {}) {
  if (!agent) {
    throw new Error("Agent session is required");
  }

  if (
    typeof task !== "string" ||
    !task.trim()
  ) {
    throw new Error("Agent task is required");
  }

  const emit = (type, data = {}) => {
    const event = {
      type,
      timestamp: new Date().toISOString(),
      ...data
    };

    if (typeof onEvent === "function") {
      onEvent(event);
    }

    return event;
  };

  function findRelevantEntries(content, searchText) {
    if (!content || !searchText) {
      return [];
    }

    const terms = searchText
      .toLowerCase()
      .split(/[^a-z0-9_-]+/)
      .filter(term => term.length >= 4)
      .slice(0, 12);

    if (!terms.length) {
      return [];
    }

    const blocks = content
      .split(/\n(?=## )/)
      .filter(Boolean);

    return blocks
      .map(block => {
        const lower = block.toLowerCase();
        const score = terms.reduce(
          (total, term) =>
            total + (lower.includes(term) ? 1 : 0),
          0
        );

        return { block, score };
      })
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map(item => item.block);
  }

  async function prepare() {
    emit(EVENT_TYPES.PLANNING, {
      status: "Planning the requested project"
    });

    await agent.ensureProject();

    emit(EVENT_TYPES.FILE_READ, {
      status: "Reviewing the existing project structure"
    });

    const files = await agent.listProjectFiles();

    ensureFiles();

    const taskText = task.trim();

    const learnings = getLearnings();
    const errors = getErrors();
    const featureRequests = getFeatureRequests();

    const reusableLearnings = findRelevantEntries(
      learnings,
      taskText
    );

    const relatedErrors = findRelevantEntries(
      errors,
      taskText
    );

    const relatedFeatureRequests = findRelevantEntries(
      featureRequests,
      taskText
    );

    emit(EVENT_TYPES.FILE_READ, {
      status: "Reviewing relevant self-improvement history"
    });

    return {
      task: taskText,
      files,
      selfImprovement: {
        relevantLearnings: reusableLearnings,
        relatedErrors,
        relatedFeatureRequests
      }
    };
  }

  return {
    prepare,
    emit
  };
}

module.exports = {
  createAgentOrchestrator
};
