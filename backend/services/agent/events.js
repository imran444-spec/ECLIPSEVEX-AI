const EVENT_TYPES = Object.freeze({
  SESSION_STARTED: "session_started",
  PLANNING: "planning",
  WORKSPACE_CREATED: "workspace_created",
  DIRECTORY_CREATED: "directory_created",
  FILE_READ: "file_read",
  FILE_WRITE: "file_write",
  FILE_MODIFIED: "file_modified",
  BUILD_STARTED: "build_started",
  BUILD_FAILED: "build_failed",
  BUILD_PASSED: "build_passed",
  REPAIR_STARTED: "repair_started",
  PREVIEW_UPDATED: "preview_updated",
  PACKAGING_STARTED: "packaging_started",
  PACKAGING_COMPLETE: "packaging_complete",
  QUESTION: "question",
  APPROVAL_REQUIRED: "approval_required",
  COMPLETED: "completed",
  ERROR: "error"
});

function createAgentEvent(type, data = {}) {
  return {
    type,
    timestamp: new Date().toISOString(),
    ...data
  };
}

module.exports = {
  EVENT_TYPES,
  createAgentEvent
};
