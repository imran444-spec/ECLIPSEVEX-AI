const { getProject } = require("../dashboard/projects");
const { createProjectAgentSession: createAgentSession } = require("./session");

function createProjectAgentSession({
  userId,
  projectId,
  onEvent = null
} = {}) {
  if (!userId) {
    throw new Error("Agent session requires a user ID");
  }

  if (!projectId) {
    throw new Error("Agent session requires a project ID");
  }

  const project = getProject(projectId, userId);

  if (!project) {
    throw new Error("Project not found");
  }

  return createAgentSession({
    userId,
    projectId,
    projectPath: `projects/${projectId}`,
    onEvent
  });
}

module.exports = {
  createProjectAgentSession
};
