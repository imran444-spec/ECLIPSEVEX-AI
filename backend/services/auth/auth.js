const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const { OAuth2Client } = require("google-auth-library");

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const DATA_DIR = path.join(__dirname, "../../data");
const DB_FILE = path.join(DATA_DIR, "users.json");

fs.mkdirSync(DATA_DIR, { recursive: true });

function loadDB() {
  if (!fs.existsSync(DB_FILE)) {
    const initial = {
      users: [],
      sessions: []
    };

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
    throw new Error("Authentication database is corrupted");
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

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    emailVerified: user.emailVerified,
    role: user.role,
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt
  };
}

async function register({ name, email, password }) {
  name = String(name || "").trim();
  email = normalizeEmail(email);
  password = String(password || "");

  if (!name) {
    throw new Error("Name is required");
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Enter a valid email address");
  }

  if (password.length < 8) {
    throw new Error("Password must be at least 8 characters");
  }

  const db = loadDB();

  if (db.users.some(user => user.email === email)) {
    throw new Error("An account with this email already exists");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = {
    id: crypto.randomUUID(),
    name,
    email,
    passwordHash,
    emailVerified: false,
    role: "user",
    createdAt: new Date().toISOString(),
    lastLoginAt: null
  };

  db.users.push(user);
  saveDB(db);

  return publicUser(user);
}

async function login({ email, password }) {
  email = normalizeEmail(email);
  password = String(password || "");

  const db = loadDB();

  const user = db.users.find(
    candidate => candidate.email === email
  );

  if (!user) {
    throw new Error("Invalid email or password");
  }

  const valid = await bcrypt.compare(
    password,
    user.passwordHash
  );

  if (!valid) {
    throw new Error("Invalid email or password");
  }

  user.lastLoginAt = new Date().toISOString();

  const sessionToken = crypto.randomBytes(48).toString("hex");

  const expiresAt = new Date(
    Date.now() + 30 * 24 * 60 * 60 * 1000
  ).toISOString();

  db.sessions = db.sessions.filter(
    session => new Date(session.expiresAt) > new Date()
  );

  db.sessions.push({
    id: crypto.randomUUID(),
    tokenHash: crypto
      .createHash("sha256")
      .update(sessionToken)
      .digest("hex"),
    userId: user.id,
    createdAt: new Date().toISOString(),
    expiresAt
  });

  saveDB(db);

  return {
    token: sessionToken,
    expiresAt,
    user: publicUser(user)
  };
}


async function googleLogin({ idToken }) {
  idToken = String(idToken || "").trim();

  if (!idToken) {
    throw new Error("Google ID token is required");
  }

  if (!process.env.GOOGLE_CLIENT_ID) {
    throw new Error("Google authentication is not configured");
  }

  const ticket = await googleClient.verifyIdToken({
    idToken,
    audience: process.env.GOOGLE_CLIENT_ID
  });

  const payload = ticket.getPayload();

  if (!payload || !payload.sub || !payload.email) {
    throw new Error("Invalid Google account information");
  }

  if (payload.email_verified !== true) {
    throw new Error("Google email is not verified");
  }

  const email = normalizeEmail(payload.email);
  const db = loadDB();

  let user = db.users.find(candidate => candidate.email === email);

  if (user) {
    user.emailVerified = true;
    user.googleSub = payload.sub;
    user.authProvider = user.passwordHash ? "local+google" : "google";
    user.lastLoginAt = new Date().toISOString();
  } else {
    user = {
      id: crypto.randomUUID(),
      name: String(payload.name || payload.email.split("@")[0]).trim(),
      email,
      passwordHash: null,
      emailVerified: true,
      role: "user",
      authProvider: "google",
      googleSub: payload.sub,
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString()
    };

    db.users.push(user);
  }

  const sessionToken = crypto.randomBytes(48).toString("hex");

  const expiresAt = new Date(
    Date.now() + 30 * 24 * 60 * 60 * 1000
  ).toISOString();

  db.sessions = db.sessions.filter(
    session => new Date(session.expiresAt) > new Date()
  );

  db.sessions.push({
    id: crypto.randomUUID(),
    tokenHash: crypto
      .createHash("sha256")
      .update(sessionToken)
      .digest("hex"),
    userId: user.id,
    createdAt: new Date().toISOString(),
    expiresAt
  });

  saveDB(db);

  return {
    token: sessionToken,
    expiresAt,
    user: publicUser(user)
  };
}

function getUserFromToken(token) {
  if (!token) {
    return null;
  }

  const db = loadDB();

  const tokenHash = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  const session = db.sessions.find(
    item => item.tokenHash === tokenHash
  );

  if (!session) {
    return null;
  }

  if (new Date(session.expiresAt) <= new Date()) {
    db.sessions = db.sessions.filter(
      item => item.id !== session.id
    );

    saveDB(db);
    return null;
  }

  const user = db.users.find(
    item => item.id === session.userId
  );

  return user ? publicUser(user) : null;
}

function logout(token) {
  if (!token) return;

  const db = loadDB();

  const tokenHash = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  db.sessions = db.sessions.filter(
    session => session.tokenHash !== tokenHash
  );

  saveDB(db);
}

function getTokenFromRequest(req) {
  const header = req.headers.authorization || "";

  if (header.startsWith("Bearer ")) {
    return header.slice(7).trim();
  }

  return null;
}

function requireAuth(req, res, next) {
  const token = getTokenFromRequest(req);
  const user = getUserFromToken(token);

  if (!user) {
    return res.status(401).json({
      success: false,
      error: "Authentication required"
    });
  }

  req.user = user;
  req.authToken = token;

  next();
}

module.exports = {
  register,
  login,
  googleLogin,
  logout,
  getUserFromToken,
  requireAuth,
  getTokenFromRequest
};
