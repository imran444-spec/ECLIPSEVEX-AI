const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const DATA_DIR = path.join(__dirname, "../../data");
const DB_FILE = path.join(DATA_DIR, "projects.json");
const WORKSPACE_ROOT = path.resolve(
  process.env.ECLIPSEVEX_WORKSPACE || path.join(__dirname, "../../../workspace")
);

fs.mkdirSync(DATA_DIR, { recursive: true });

function loadDB() {
  if (!fs.existsSync(DB_FILE)) {
    const initial = { projects: {} };

    fs.writeFileSync(
      DB_FILE,
      JSON.stringify(initial, null, 2),
      { mode: 0o600 }
    );

    return initial;
  }

  return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
}

function saveDB(db) {
  const temp = `${DB_FILE}.tmp`;

  fs.writeFileSync(
    temp,
    JSON.stringify(db, null, 2),
    { mode: 0o600 }
  );

  fs.renameSync(temp, DB_FILE);
}

function createProject(userId, name, description = "") {
  const cleanName = String(name || "").trim();

  if (!cleanName) {
    throw new Error("Project name is required");
  }

  const db = loadDB();
  const now = new Date().toISOString();

  const project = {
    id: crypto.randomUUID(),
    userId,
    name: cleanName,
    description: String(description || "").trim(),
    files: [],
    createdAt: now,
    updatedAt: now
  };

  db.projects[project.id] = project;
  saveDB(db);

  // Initialize the isolated workspace for this project.
  const projectWorkspace = path.join(WORKSPACE_ROOT, "projects", project.id);
  fs.mkdirSync(projectWorkspace, { recursive: true });

  return project;
}

function listProjects(userId) {
  const db = loadDB();

  return Object.values(db.projects)
    .filter(project => project.userId === userId)
    .sort(
      (a, b) =>
        new Date(b.updatedAt) - new Date(a.updatedAt)
    );
}

function getProject(projectId, userId) {
  const db = loadDB();
  const project = db.projects[projectId];

  if (!project || project.userId !== userId) {
    return null;
  }

  return project;
}

function deleteProject(projectId, userId) {
  const db = loadDB();
  const project = db.projects[projectId];

  if (!project || project.userId !== userId) {
    return false;
  }

  delete db.projects[projectId];
  saveDB(db);

  return true;
}

module.exports = {
  createProject,
  listProjects,
  getProject,
  deleteProject
};
