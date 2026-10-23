const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const DATA_DIR = path.join(__dirname, "../../data");
const DB_FILE = path.join(DATA_DIR, "images.json");

fs.mkdirSync(DATA_DIR, { recursive: true });

function loadDB() {
  if (!fs.existsSync(DB_FILE)) {
    const initial = { images: {} };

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

function addImage(userId, data) {
  const db = loadDB();

  const image = {
    id: crypto.randomUUID(),
    userId,
    name: String(data.name || "Generated Image"),
    path: String(data.path || ""),
    url: String(data.url || ""),
    prompt: String(data.prompt || ""),
    model: String(data.model || ""),
    mimeType: String(data.mimeType || "image/png"),
    createdAt: new Date().toISOString()
  };

  db.images[image.id] = image;
  saveDB(db);

  return image;
}

function listImages(userId) {
  const db = loadDB();

  return Object.values(db.images)
    .filter(image => image.userId === userId)
    .sort(
      (a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
    );
}

function deleteImage(imageId, userId) {
  const db = loadDB();
  const image = db.images[imageId];

  if (!image || image.userId !== userId) {
    return false;
  }

  delete db.images[imageId];
  saveDB(db);

  return true;
}

module.exports = {
  addImage,
  listImages,
  deleteImage
};
