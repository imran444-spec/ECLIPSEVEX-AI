const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const DATA_DIR = path.join(__dirname, "../../data");
const DB_FILE = path.join(DATA_DIR, "research.json");

fs.mkdirSync(DATA_DIR, { recursive: true });

function loadDB() {
  if (!fs.existsSync(DB_FILE)) {
    const initial = { research: {} };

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

function createResearch(userId, query) {
  const cleanQuery = String(query || "").trim();

  if (!cleanQuery) {
    throw new Error("Research query is required");
  }

  const db = loadDB();

  const item = {
    id: crypto.randomUUID(),
    userId,
    query: cleanQuery,
    status: "created",
    createdAt: new Date().toISOString()
  };

  db.research[item.id] = item;
  saveDB(db);

  return item;
}

function listResearch(userId) {
  const db = loadDB();

  return Object.values(db.research)
    .filter(item => item.userId === userId)
    .sort(
      (a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
    );
}

module.exports = {
  createResearch,
  listResearch
};
