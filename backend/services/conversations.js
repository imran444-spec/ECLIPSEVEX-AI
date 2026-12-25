const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const DATA_DIR = path.join(__dirname, "../data");
const DB_FILE = path.join(DATA_DIR, "conversations.json");

fs.mkdirSync(DATA_DIR, { recursive: true });

function loadDB() {
  if (!fs.existsSync(DB_FILE)) {
    const initial = { conversations: {} };

    fs.writeFileSync(
      DB_FILE,
      JSON.stringify(initial, null, 2),
      { mode: 0o600 }
    );

    return initial;
  }

  try {
    return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
  } catch {
    throw new Error("Conversation database is corrupted");
  }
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

function createConversation(userId, model = null) {
  const db = loadDB();
  const conversationId = crypto.randomUUID();
  const now = new Date().toISOString();

  db.conversations[conversationId] = {
    id: conversationId,
    userId,
    model: model || null,
    messages: [],
    createdAt: now,
    updatedAt: now
  };

  saveDB(db);

  return db.conversations[conversationId];
}

function getConversation(conversationId, userId) {
  const db = loadDB();
  const conversation = db.conversations[conversationId];

  if (!conversation || conversation.userId !== userId) {
    return null;
  }

  return conversation;
}

function addMessage(
  conversationId,
  userId,
  role,
  content,
  metadata = {}
) {
  const db = loadDB();
  const conversation = db.conversations[conversationId];

  if (!conversation || conversation.userId !== userId) {
    throw new Error("Conversation not found");
  }

  const message = {
    id: crypto.randomUUID(),
    role,
    content: String(content || ""),
    createdAt: new Date().toISOString()
  };

  // ECLIPSE_HIST_3: attach the tool steps collected during streaming
  if (role === "assistant" && !metadata.activity) {
    try {
      const box = global.__eclipseActs && global.__eclipseActs[userId];
      if (box && box.list.length && Date.now() - box.at < 15 * 60 * 1000) {
        message.activity = box.list.slice();
        delete global.__eclipseActs[userId];
      }
    } catch (e) {}
  }

  if (metadata.model) {
    message.model = metadata.model;
    conversation.model = metadata.model;
  }

  if (metadata.provider) {
    message.provider = metadata.provider;
  }

  if (metadata.usage) {
    message.usage = metadata.usage;
  }

  if (metadata.complexity) {
    message.complexity = metadata.complexity;
  }

  if (metadata.activity) {
    message.activity = metadata.activity;
  }

  if (metadata.fileName) {
    message.fileName = metadata.fileName;
  }

  if (metadata.attachment) {
    message.attachment = metadata.attachment;
  }

  // ECLIPSE_HIST_2: keep tool rows and file cards with the message (names and status only)
  if (Array.isArray(metadata.tools) && metadata.tools.length > 0) {
    message.tools = metadata.tools.slice(0, 40).map((t) => ({
      tool: String((t && t.tool) || "").slice(0, 60),
      success: !(t && t.success === false),
      status: t && t.status ? String(t.status).slice(0, 40) : null,
      latency: t && t.latency != null && Number.isFinite(Number(t.latency)) ? Number(t.latency) : null,
      detail: t && t.detail ? String(t.detail).slice(0, 120) : ""
    })).filter((t) => t.tool);
  }

  if (Array.isArray(metadata.files) && metadata.files.length > 0) {
    message.files = metadata.files.slice(0, 20).map((x) => ({
      name: String((x && x.name) || "").slice(0, 120),
      path: String((x && x.path) || "").slice(0, 300),
      absolutePath: x && x.absolutePath ? String(x.absolutePath).slice(0, 400) : null,
      size: x && Number.isFinite(Number(x.size)) ? Number(x.size) : 0,
      mimeType: String((x && x.mimeType) || "").slice(0, 80)
    })).filter((x) => x.name);
  }

  if (metadata.artifact && typeof metadata.artifact === "object") {
    const a = metadata.artifact;
    if (
      typeof a.id === "string" && /^[a-f0-9]{32}$/i.test(a.id) &&
      typeof a.title === "string" &&
      typeof a.html === "string" && Buffer.byteLength(a.html, "utf8") <= 200000
    ) {
      message.artifact = {
        id: a.id,
        title: a.title.slice(0, 160),
        html: a.html,
        mimeType: "text/html"
      };
    }
  }

  conversation.messages.push(message);
  conversation.updatedAt = new Date().toISOString();

  saveDB(db);

  return conversation;
}

function getRecentMessages(
  conversationId,
  userId,
  limit = 20
) {
  const conversation = getConversation(
    conversationId,
    userId
  );

  if (!conversation) {
    return null;
  }

  // Artifact HTML belongs to the UI, not the model conversation history.
  return conversation.messages
    .filter((message) => message.role !== "artifact")
    .slice(-limit);
}

function listConversations(userId) {
  const db = loadDB();

  return Object.values(db.conversations)
    .filter((conversation) => conversation.userId === userId)
    .sort(
      (a, b) =>
        new Date(b.updatedAt) - new Date(a.updatedAt)
    )
    .map((conversation) => {
      const firstUserMessage =
        conversation.messages.find(
          (message) => message.role === "user"
        );

      const lastMessage =
        conversation.messages[
          conversation.messages.length - 1
        ];

      const title =
        firstUserMessage?.content?.trim() ||
        "New conversation";

      return {
        id: conversation.id,
        title:
          title.length > 70
            ? `${title.slice(0, 70)}…`
            : title,
        preview:
          lastMessage?.content?.trim() || "",
        createdAt: conversation.createdAt,
        updatedAt: conversation.updatedAt,
        messageCount: conversation.messages.length
      };
    });
}

function deleteConversation(
  conversationId,
  userId
) {
  const db = loadDB();
  const conversation =
    db.conversations[conversationId];

  if (
    !conversation ||
    conversation.userId !== userId
  ) {
    return false;
  }

  delete db.conversations[conversationId];
  saveDB(db);

  return true;
}

module.exports = {
  createConversation,
  getConversation,
  addMessage,
  getRecentMessages,
  listConversations,
  deleteConversation
};
