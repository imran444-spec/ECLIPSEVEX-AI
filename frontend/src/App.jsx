import { createPortal as eclipseCreatePortal } from "react-dom";
import { memo as eclipseMemo } from "react";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import mermaid from "mermaid";
import { marked } from "marked";
import DOMPurify from "dompurify";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import "./index.css";
import "./App.css";

const API_BASE = "";

const features = [
  {
    icon: "💬",
    name: "Chat",
    description: "Talk with ECLIPSEVEX AI",
  },
  {
    icon: "💻",
    name: "Coding",
    description: "Build and debug code",
  },
  {
    icon: "🎨",
    name: "Image",
    description: "Create AI images",
  },
  {
    icon: "🎬",
    name: "Video",
    description: "Create AI videos",
  },
  {
    icon: "📁",
    name: "Files",
    description: "Analyze your files",
  },
  {
    icon: "🔎",
    name: "Research",
    description: "Research with AI",
  },
];

import EclipseArtifactPanel from "./EclipseArtifactPanel.jsx";

// ECLIPSE_FIX6
try {
  const eclipseNav = performance.getEntriesByType("navigation")[0];
  const eclipseWhy = document.wasDiscarded
    ? "tab was discarded by Android"
    : eclipseNav && eclipseNav.type === "reload"
      ? "browser reload"
      : "";
  if (eclipseWhy) {
    setTimeout(() => {
      const pill = document.createElement("div");
      pill.textContent = "Page reloaded: " + eclipseWhy;
      pill.style.cssText = "position:fixed;left:50%;bottom:96px;transform:translateX(-50%);background:#111;color:#fff;padding:8px 14px;border-radius:999px;font-size:13px;z-index:99999;";
      document.body.appendChild(pill);
      setTimeout(() => pill.remove(), 8000);
    }, 600);
  }
} catch {}

// ECLIPSE_PREVIEW_GATE
function eclipseHasLocalAssetsFe(html) {
  const isLocal = (u) => u && !/^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(u) && !/^(?:data|blob|mailto|tel|javascript):/i.test(u);
  for (const tag of String(html || "").match(/<link\b[^>]*>/gi) || []) {
    if (!/rel\s*=\s*["']?stylesheet/i.test(tag)) continue;
    const m = tag.match(/href\s*=\s*["']([^"']+)["']/i);
    if (m && isLocal(m[1])) return true;
  }
  for (const tag of String(html || "").match(/<script\b[^>]*>/gi) || []) {
    const m = tag.match(/\bsrc\s*=\s*["']([^"']+)["']/i);
    if (m && isLocal(m[1])) return true;
  }
  return false;
}

function eclipseFileWriteArtifact(event) {
  try {
    const toolName = event.tool || event.tool_name || event.name || "file_write";
    if (toolName !== "file_write" || event.success === false) return null;
    let args = event.arguments || (event.metadata && event.metadata.arguments) || null;
    if (typeof args === "string") {
      try { args = JSON.parse(args); } catch { return null; }
    }
    if (!args || typeof args !== "object") return null;
    const path = [args.path, args.file_path, args.filepath, args.filename, args.file]
      .find((v) => typeof v === "string" && v.length > 0) || "";
    const html = [args.content, args.contents, args.text, args.data]
      .find((v) => typeof v === "string" && v.length > 0) || "";
    if (!/\.html?$/i.test(path) || !html) return null;
    if (html.length > 200000) return null;
    if (!/<(html|body|div|script|canvas|svg|main|section|h1|button)\b/i.test(html)) return null;
    if (eclipseHasLocalAssetsFe(html)) return null;
    const m = html.match(/<title>([^<]*)<\/title>/i);
    const base = path.split("/").pop();
    const title = ((m && m[1].trim()) || base).slice(0, 160);
    return { id: "file-" + path, title, kind: "html", html, mimeType: "text/html", fromFile: true };
  } catch {
    return null;
  }
}

const ECLIPSE_ARTIFACT_CSP =
  '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; font-src data:; media-src data: blob:">';

function eclipseSandboxHtmlBase(html) {
  const raw = typeof html === "string" ? html : "";
  if (/<head[^>]*>/i.test(raw)) {
    return raw.replace(/<head[^>]*>/i, (m) => m + ECLIPSE_ARTIFACT_CSP);
  }
  if (/<html[^>]*>/i.test(raw)) {
    return raw.replace(/<html[^>]*>/i, (m) => m + "<head>" + ECLIPSE_ARTIFACT_CSP + "</head>");
  }
  return ECLIPSE_ARTIFACT_CSP + raw;
}

function Icon({ name, size = 20 }) {
  const icons = {
    home: (
      <>
        <path d="m3 10 9-7 9 7" />
        <path d="M5 9v11h14V9" />
        <path d="M9 20v-6h6v6" />
      </>
    ),
    chat: (
      <>
        <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H7l-4 2 1.4-4.1A7.5 7.5 0 1 1 20 11.5Z" />
        <path d="M8 10h8M8 13.5h5" />
      </>
    ),
    history: (
      <>
        <path d="M3 12a9 9 0 1 0 2.7-6.4L3 8" />
        <path d="M3 3v5h5" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    code: (
      <>
        <path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />
      </>
    ),
    image: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <path d="m21 15-5-5L5 21" />
      </>
    ),
    video: (
      <>
        <rect x="3" y="5" width="13" height="14" rx="3" />
        <path d="m16 10 5-3v10l-5-3" />
      </>
    ),
    files: (
      <>
        <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H11l2 2h4.5A2.5 2.5 0 0 1 20 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5Z" />
        <path d="M4 10h16" />
      </>
    ),
    research: (
      <>
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m16 16 5 5M8 10.5h5M10.5 8v5" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-2 .9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-2-.9l-1.7.6-1.4-2.4 1.4-1.1a8 8 0 0 1 0-2.2l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 2-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 2 .9l1.7-.6 1.4 2.4-1.4 1.1a8 8 0 0 1 0 2.1Z" transform="translate(-1 -1) scale(1.08)" />
      </>
    ),
    dashboardMenu: (
      <>
        <path d="M4 7h16M4 12h16M4 17h16" />
        <circle cx="6" cy="7" r=".5" />
      </>
    ),
    logout: (
      <>
        <path d="M10 17l5-5-5-5M15 12H3" />
        <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
      </>
    ),

    back: (
      <>
        <path d="M19 12H5" />
        <path d="m12 19-7-7 7-7" />
      </>
    ),

    plus: (
      <>
        <path d="M12 5v14" />
        <path d="M5 12h14" />
      </>
    ),

    send: (
      <>
        <path d="M22 2 11 13" />
        <path d="m22 2-7 20-4-9-9-4Z" />
      </>
    ),

    paperclip: (
      <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 1 1-2.83-2.83l8.49-8.48" />
    ),

    mic: (
      <>
        <rect x="9" y="2" width="6" height="12" rx="3" />
        <path d="M5 10a7 7 0 0 0 14 0" />
        <path d="M12 21v-4" />
        <path d="M8 21h8" />
      </>
    ),

    copy: (
      <>
        <rect x="9" y="9" width="11" height="11" rx="2" />
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
      </>
    ),

    refresh: (
      <>
        <path d="M20 11a8.1 8.1 0 0 0-15.5-2" />
        <path d="M4 4v5h5" />
        <path d="M4 13a8.1 8.1 0 0 0 15.5 2" />
        <path d="M20 20v-5h-5" />
      </>
    ),

    chevron: <path d="m6 9 6 6 6-6" />,

    sparkles: (
      <>
        <path d="m12 3-1.2 4.3a3 3 0 0 1-2.1 2.1L4.5 10.5l4.2 1.2a3 3 0 0 1 2.1 2.1L12 18l1.2-4.2a3 3 0 0 1 2.1-2.1l4.2-1.2-4.2-1.1a3 3 0 0 1-2.1-2.1Z" />
        <path d="m19 3-.5 1.8a1.5 1.5 0 0 1-1 1L16 6.2l1.5.4a1.5 1.5 0 0 1 1 1L19 9l.5-1.4a1.5 1.5 0 0 1-1-1l-1.5-.4 1.5-.4a1.5 1.5 0 0 1 1-1Z" />
      </>
    ),
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  );
}

function Logo({ small = false }) {
  return (
    <div className={small ? "mini-avatar" : "logo-mark"}>
      E
    </div>
  );
}

/* =========================
   AUTH
========================= */

function AuthPage({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleGoogleCredential = async (credential) => {
    setError("");
    setGoogleLoading(true);

    try {
      const response = await fetch(`${API_BASE}/api/auth/google`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          idToken: credential,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Google authentication failed"
        );
      }

      localStorage.setItem(
        "eclipsevex_session",
        data.token
      );

      localStorage.setItem(
        "eclipsevex_user",
        JSON.stringify(data.user)
      );

      onLogin(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setGoogleLoading(false);
    }
  };

  const startGoogleLogin = () => {
    setError("");

    if (!window.google?.accounts?.id) {
      setError("Google Sign-In is still loading. Please try again.");
      return;
    }

    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

    if (!clientId) {
      setError("Google Sign-In is not configured in the frontend.");
      return;
    }

    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: (response) => {
        if (!response?.credential) {
          setError("Google did not return an ID token.");
          return;
        }

        handleGoogleCredential(response.credential);
      },
    });

    window.google.accounts.id.prompt();
  };

  const submit = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const endpoint =
        mode === "login"
          ? "/api/auth/login"
          : "/api/auth/register";

      const body =
        mode === "login"
          ? { email, password }
          : { name, email, password };

      const response = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Authentication failed"
        );
      }

      if (mode === "login") {
        localStorage.setItem(
          "eclipsevex_session",
          data.token
        );

        localStorage.setItem(
          "eclipsevex_user",
          JSON.stringify(data.user)
        );

        onLogin(data.user);
      } else {
        setMode("login");
        setPassword("");
        setError(
          "Account created successfully. Please sign in."
        );
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <Logo />
        </div>

        <h1>ECLIPSEVEX AI</h1>

        <p className="auth-subtitle">
          {mode === "login"
            ? "Sign in to your AI workspace"
            : "Create your ECLIPSEVEX AI account"}
        </p>

        {error && (
          <div className="auth-message">
            {error}
          </div>
        )}

        <form onSubmit={submit}>
          {mode === "register" && (
            <label>
              Name
              <input
                type="text"
                value={name}
                onChange={(event) =>
                  setName(event.target.value)
                }
                placeholder="Your name"
                autoComplete="name"
                required
              />
            </label>
          )}

          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              placeholder="At least 8 characters"
              autoComplete={
                mode === "login"
                  ? "current-password"
                  : "new-password"
              }
              minLength={8}
              required
            />
          </label>

          <button
            className="auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : mode === "login"
                ? "Sign in"
                : "Create account"}
          </button>
        </form>

        {mode === "login" && (
          <>
            <div className="auth-divider">
              <span>OR</span>
            </div>

            <button
              type="button"
              className="auth-google-button"
              onClick={startGoogleLogin}
              disabled={loading || googleLoading}
            >
              {googleLoading
                ? "Signing in with Google..."
                : "Continue with Google"}
            </button>
          </>
        )}

        <div className="auth-switch">
          {mode === "login" ? (
            <>
              Don't have an account?{" "}
              <button
                onClick={() => {
                  setMode("register");
                  setError("");
                }}
              >
                Create one
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
              >
                Sign in
              </button>
            </>
          )}
        </div>

        <p className="auth-security">
          Your password is never stored by the frontend.
        </p>
      </div>
    </div>
  );
}

/* =========================
   HOME
========================= */

function Home({ openPage }) {
  return (
    <>
      <section className="hero">
        <div className="orb">
          <Icon name="sparkles" size={30} />
        </div>

        <p className="eyebrow">
          YOUR INTELLIGENT AI PLATFORM
        </p>

        <h1>
          Welcome to
          <br />
          <span>ECLIPSEVEX AI</span>
        </h1>

        <p className="subtitle">
          Chat, code, create, research and work with your files
          <br />
          through one intelligent AI workspace.
        </p>

        <button
          className="start-button"
          onClick={() => openPage("Chat")}
        >
          Start a conversation
          <span>→</span>
        </button>
      </section>

      <section className="workspace">
        <div className="section-title">
          <h2>AI Workspace</h2>
          <p>Choose what you want to do</p>
        </div>

        <div className="cards">
          {features.map((feature) => (
            <button
              className="feature-card"
              key={feature.name}
              onClick={() => openPage(feature.name)}
            >
              <div className="feature-icon">
                {feature.icon}
              </div>

              <div className="feature-text">
                <h3>{feature.name}</h3>
                <p>{feature.description}</p>
              </div>

              <span className="arrow">→</span>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}

/* =========================
   CHAT
========================= */

function MarkdownCodeBlock({ className, children }) {
  const [copied, setCopied] = useState(false);
  const [eclipsePreviewOpen, setEclipsePreviewOpen] = useState(false);

  const code = String(children ?? "").replace(/\n$/, "");
  const match = /language-([^\s]+)/.exec(className || "");
  const isBlock = Boolean(match);

  if (!isBlock) {
    const eclipseCmd = eclipseSingleCommand(String(children ?? ""));
    return (
      <>
        <code className="message-inline-code">{children}</code>
        {eclipseCmd && (
          <button
            type="button"
            className="eclipse-inline-run"
            title={"Run: " + eclipseCmd}
            aria-label={"Run " + eclipseCmd}
            onClick={() =>
              window.dispatchEvent(new CustomEvent("eclipse-run-command", { detail: { command: eclipseCmd } }))
            }
          >
            ▶
          </button>
        )}
      </>
    );
  }

  const languageKey = match[1].toLowerCase();

  const languageMap = {
    js: "JavaScript",
    javascript: "JavaScript",
    jsx: "JSX",
    ts: "TypeScript",
    typescript: "TypeScript",
    tsx: "TSX",
    py: "Python",
    python: "Python",
    html: "HTML",
    xml: "HTML",
    css: "CSS",
    json: "JSON",
    bash: "Bash",
    sh: "Shell",
    shell: "Shell",
    sql: "SQL",
    java: "Java",
    cpp: "C++",
    c: "C",
    go: "Go",
    rust: "Rust",
    php: "PHP",
    text: "Code",
  };

  const language = languageMap[languageKey] || languageKey;

  const cleanCode =
    code.length >= 2 &&
    code.startsWith("`") &&
    code.endsWith("`")
      ? code.slice(1, -1)
      : code;


  const eclipseIsHtml =
    languageKey === "html" &&
    /<(html|body|div|script|canvas|svg|main|section|h1|button)\b/i.test(cleanCode);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(cleanCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      // Clipboard unavailable.
    }
  };

  return (
    <div className="markdown-code-block">
      <div className="code-block-toolbar">
        <span>{language}</span>

        <span style={{ display: "flex", gap: 8 }}>
          {eclipseIsHtml && (
            <button
              onClick={() => setEclipsePreviewOpen((v) => !v)}
              type="button"
            >
              {eclipsePreviewOpen ? "Hide" : "Preview"}
            </button>
          )}
          {(["bash", "sh", "shell", "zsh"].includes(String(languageKey).toLowerCase()) || eclipseSingleCommand(cleanCode)) &&
            !String(cleanCode).trim().includes("\n") && (
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(
                  new CustomEvent("eclipse-run-command", { detail: { command: String(cleanCode).trim() } })
                )
              }
            >
              Run
            </button>
          )}
          <button onClick={copyCode} type="button">
            {copied ? "Copied" : "Copy"}
          </button>
        </span>
      </div>

      <div className="markdown-code-scroll">
        <SyntaxHighlighter
          style={oneDark}
          language={languageKey}
          PreTag="div"
          customStyle={{
            margin: 0,
            padding: "14px 16px",
            background: "transparent",
            minWidth: "max-content",
            fontSize: "13px",
            lineHeight: 1.65,
          }}
        >
          {cleanCode}
        </SyntaxHighlighter>
      </div>

      {eclipseIsHtml && eclipsePreviewOpen && (
        <iframe
          title="HTML preview"
          sandbox="allow-scripts"
          srcDoc={eclipseSandboxHtml(cleanCode)}
          style={{ width: "100%", height: 380, border: 0, background: "#fff", borderRadius: 8 }}
        />
      )}
    </div>
  );
}


function normalizeMarkdown(text) {
  let value = String(text ?? "");

  // Repair malformed fenced code where the language and code
  // were returned on the same line.
  value = value.replace(
    /```([A-Za-z0-9_+-]+)[ \t]+([^\r\n`]+(?:\r?\n[^\r\n`]*)*)```?/g,
    (_, language, code) => {
      const clean = code.trim();
      return "```" + language + "\n" + clean + "\n```";
    }
  );

  return value;
}


let eclipsevexMermaidInitialized = false;

function MermaidDiagram({ chart }) {
  const containerRef = useRef(null);
  const renderIdRef = useRef(
    "eclipsevex-mermaid-" + Math.random().toString(36).slice(2)
  );
  const [svg, setSvg] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function renderDiagram() {
      setSvg("");
      setFailed(false);

      try {
        if (!eclipsevexMermaidInitialized) {
          mermaid.initialize({
            startOnLoad: false,
            securityLevel: "strict",
            theme: "dark",
            flowchart: {
              htmlLabels: false,
              curve: "linear",
              useMaxWidth: true,
            },
            themeVariables: {
              background: "#11111a",
              primaryColor: "#24243a",
              primaryTextColor: "#f1f1f7",
              primaryBorderColor: "#8b7cff",
              lineColor: "#aaa0ff",
              secondaryColor: "#1c2938",
              tertiaryColor: "#202033",
              fontFamily: "system-ui, sans-serif",
            },
          });

          eclipsevexMermaidInitialized = true;
        }

        const result = await mermaid.render(
          renderIdRef.current,
          chart
        );

        if (!cancelled) {
          setSvg(result.svg);
        } else if (result.bindFunctions) {
          // No bindings are attached to a stale render.
        }
      } catch {
        if (!cancelled) setFailed(true);
      }
    }

    if (chart.trim()) renderDiagram();
    else setFailed(true);

    return () => {
      cancelled = true;
    };
  }, [chart]);

  if (failed) {
    return (
      <div className="eclipsevex-mermaid-fallback">
        <p>Diagram could not be rendered. Showing the Mermaid source:</p>
        <MarkdownCodeBlock className="language-mermaid">
          {chart}
        </MarkdownCodeBlock>
      </div>
    );
  }

  if (!svg) {
    return (
      <div className="eclipsevex-mermaid-loading" role="status">
        Rendering architecture diagram…
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="eclipsevex-mermaid"
      role="img"
      aria-label="Rendered Mermaid diagram"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

function MarkdownRendererBase({ text, streaming = false }) {
  return (
    <ReactMarkdown
      components={{
        code({ className, children }) {
          const match = /language-([^\\s]+)/.exec(className || "");
          const language = match?.[1]?.toLowerCase();
          const chart = String(children ?? "").replace(/\\n$/, "");

          // Wait for the assistant to finish before rendering a diagram.
          if (language === "chart" && !streaming) {
            const eclipseSpec = eclipseParseChart(chart);
            if (eclipseSpec) return <EclipseChart spec={eclipseSpec} />;
          }
          if (language === "mermaid" && !streaming) {
            return <MermaidDiagram chart={chart} />;
          }

          return (
            <MarkdownCodeBlock className={className}>
              {children}
            </MarkdownCodeBlock>
          );
        },
      }}
    >
      {normalizeMarkdown(text)}
    </ReactMarkdown>
  );
}

// ECLIPSE_MEMO_MD
const MarkdownRenderer = eclipseMemo(MarkdownRendererBase);

// ECLIPSE_SCROLL_SEND
import { useEffect as eclipseUseEffect, useRef as eclipseUseRef } from "react";
import EclipseToolStream from './EclipseToolStream';

function EclipseScrollOnSend({ count }) {
  const prev = eclipseUseRef(0);
  eclipseUseEffect(() => {
    const before = prev.current;
    prev.current = count;
    if (count <= before || count - before > 2) return;
    const id = requestAnimationFrame(() => {
      const rows = document.querySelectorAll(".message-row.user-row");
      const row = rows[rows.length - 1];
      if (!row) return;
      let box = row.parentElement;
      while (box && box !== document.body) {
        const oy = getComputedStyle(box).overflowY;
        if ((oy === "auto" || oy === "scroll") && box.scrollHeight > box.clientHeight) break;
        box = box.parentElement;
      }
      const top = row.getBoundingClientRect().top;
      if (box && box !== document.body) {
        box.scrollTo({ top: box.scrollTop + top - box.getBoundingClientRect().top - 128, behavior: "smooth" });
      } else {
        window.scrollTo({ top: window.scrollY + top - 90, behavior: "smooth" });
      }
    });
    return () => cancelAnimationFrame(id);
  }, [count]);
  return null;
}

// ECLIPSE_FOLLOW_STREAM
function EclipseFollowStream({ last }) {
  const pinned = eclipseUseRef(true);
  eclipseUseEffect(() => {
    const box = document.querySelector(".chat-messages");
    if (!box) return;
    const check = () => {
      const rows = box.querySelectorAll(".message-row");
      const row = rows[rows.length - 1];
      if (!row) return;
      pinned.current =
        row.getBoundingClientRect().bottom - box.getBoundingClientRect().bottom < 80;
    };
    box.addEventListener("scroll", check, { passive: true });
    return () => box.removeEventListener("scroll", check);
  }, []);
  eclipseUseEffect(() => {
    if (!last || !last.streaming || !pinned.current) return;
    const box = document.querySelector(".chat-messages");
    const rows = box ? box.querySelectorAll(".message-row") : [];
    const row = rows[rows.length - 1];
    if (!box || !row) return;
    const over = row.getBoundingClientRect().bottom - box.getBoundingClientRect().bottom;
    if (over > -24) box.scrollTop += over + 24;
  }, [last]);
  return null;
}

// ECLIPSE_DEDUPE_PANELS
function eclipseDedupeArtifacts(list) {
  const sig = (a) => {
    const h = String((a && a.html) || "");
    const i = h.search(/<body/i);
    return h.slice(i < 0 ? 0 : i).replace(/\s+/g, "").slice(0, 600);
  };
  const out = [];
  for (const a of list || []) {
    if (!a) continue;
    const t = String(a.title || "").trim().toLowerCase();
    const sg = sig(a);
    const at = out.findIndex((x) => (t && x._t === t) || (sg && x._s === sg));
    const rec = Object.assign({}, a, { _t: t, _s: sg });
    if (at >= 0) out[at] = rec;
    else out.push(rec);
  }
  return out;
}

// ECLIPSE_FIX9
function EclipsePasteGuard({ inputRef, onFile }) {
  eclipseUseEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    const handler = (e) => {
      if (!e.cancelable) return;
      const txt = e.data || (e.dataTransfer && e.dataTransfer.getData("text/plain")) || "";
      if (txt.length < 1200 && txt.split("\n").length < 25) return;
      e.preventDefault();
      onFile(new File([txt], `pasted_code_${Date.now()}.txt`, { type: "text/plain" }));
    };
    el.addEventListener("beforeinput", handler);
    return () => el.removeEventListener("beforeinput", handler);
  }, [inputRef, onFile]);
  return null;
}

// ECLIPSE_FIX13
const ECLIPSE_TV_ICONS = {
  copy: (<><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 0 1 2-2h8" /></>),
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  download: <path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14" />,
  wrap: <path d="M4 6h16M4 12h13a3 3 0 0 1 0 6h-4m0 0 2-2m-2 2 2 2M4 18h3" />,
  lines: <path d="M9 4 7.5 20M16.5 4 15 20M4 9h16M3.5 15h16" />,
  search: (<><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></>),
  up: <path d="m6 15 6-6 6 6" />,
  down: <path d="m6 9 6 6 6-6" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
};

function EclipseTvIcon({ name }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ECLIPSE_TV_ICONS[name]}
    </svg>
  );
}

function EclipseTvBtn({ icon, label, onClick, active }) {
  return (
    <button type="button" className={"eclipse-tv-btn" + (active ? " on" : "")} onClick={onClick} title={label} aria-label={label}>
      <EclipseTvIcon name={icon} />
      <span>{label}</span>
    </button>
  );
}

function EclipseTextPreview({ file, onClose }) {
  const [text, setText] = useState("");
  const [cut, setCut] = useState(false);
  const [wrap, setWrap] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [size, setSize] = useState(13);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [hit, setHit] = useState(0);
  const [copied, setCopied] = useState(false);

  eclipseUseEffect(() => {
    let live = true;
    setText("");
    setCut(false);
    if (file && file.text) {
      file.text().then((v) => {
        if (!live) return;
        setCut(v.length > 300000);
        setText(v.slice(0, 300000));
      }).catch(() => {});
    }
    return () => { live = false; };
  }, [file]);

  eclipseUseEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  eclipseUseEffect(() => {
    if (!query.trim()) return;
    const body = document.getElementById("eclipse-tv-body");
    const el = body && body.querySelector(".eclipse-tv-hit-cur");
    if (el) el.scrollIntoView({ block: "center", inline: "nearest" });
  }, [query, hit, text]);

  if (!file) return null;

  const ql = query.trim().toLowerCase();
  const lines = text.split("\n");
  let total = 0;
  if (ql) {
    const lower = text.toLowerCase();
    let at = lower.indexOf(ql);
    while (at !== -1 && total < 5000) {
      total++;
      at = lower.indexOf(ql, at + ql.length);
    }
  }
  const cur = total ? ((hit % total) + total) % total : 0;

  let seen = 0;
  const rows = lines.map((line, i) => {
    let content = line || "\u00a0";
    if (ql && line) {
      const ll = line.toLowerCase();
      let at = ll.indexOf(ql);
      if (at !== -1) {
        const parts = [];
        let last = 0;
        while (at !== -1 && seen < 5000) {
          parts.push(line.slice(last, at));
          parts.push(
            <mark key={at} className={seen === cur ? "eclipse-tv-hit eclipse-tv-hit-cur" : "eclipse-tv-hit"}>
              {line.slice(at, at + ql.length)}
            </mark>
          );
          seen++;
          last = at + ql.length;
          at = ll.indexOf(ql, last);
        }
        parts.push(line.slice(last));
        content = parts;
      }
    }
    return (
      <div className="eclipse-tv-line" key={i}>
        {numbers && <span className="eclipse-tv-no">{i + 1}</span>}
        <span className="eclipse-tv-code">{content}</span>
      </div>
    );
  });

  const flash = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };
  const legacyCopy = () => {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); flash(); } catch (e) {}
    document.body.removeChild(ta);
  };
  const copyAll = () => {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(flash).catch(legacyCopy);
    } else {
      legacyCopy();
    }
  };
  const download = () => {
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name || "file.txt";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const ext = ((file.name || "").split(".").pop() || "TXT").slice(0, 4).toUpperCase();
  const kb = Math.max(1, Math.round(file.size / 1024));
  const sizeLabel = kb >= 1024 ? (kb / 1024).toFixed(1) + " MB" : kb + " KB";

  return eclipseCreatePortal(
    <div className="eclipse-tv-backdrop" onClick={onClose}>
      <div className="eclipse-tv" role="dialog" aria-modal="true" aria-label={file.name} onClick={(e) => e.stopPropagation()}>
        <div className="eclipse-tv-head">
          <div className="eclipse-tv-badge">{ext}</div>
          <div className="eclipse-tv-title">
            <strong title={file.name}>{file.name}</strong>
            <span>{lines.length.toLocaleString()} lines · {text.length.toLocaleString()} characters · {sizeLabel}</span>
          </div>
          <button type="button" className="eclipse-tv-close" onClick={onClose} aria-label="Close">
            <EclipseTvIcon name="close" />
          </button>
        </div>

        <div className="eclipse-tv-tools">
          <EclipseTvBtn icon={copied ? "check" : "copy"} label={copied ? "Copied" : "Copy"} onClick={copyAll} active={copied} />
          <EclipseTvBtn icon="download" label="Download" onClick={download} />
          <EclipseTvBtn icon="search" label="Find" onClick={() => setSearchOpen((v) => !v)} active={searchOpen} />
          <EclipseTvBtn icon="wrap" label="Wrap" onClick={() => setWrap((v) => !v)} active={wrap} />
          <EclipseTvBtn icon="lines" label="Lines" onClick={() => setNumbers((v) => !v)} active={numbers} />
          <span className="eclipse-tv-sep" />
          <button type="button" className="eclipse-tv-btn eclipse-tv-size" onClick={() => setSize((v) => Math.max(10, v - 1))} aria-label="Smaller text">A−</button>
          <button type="button" className="eclipse-tv-btn eclipse-tv-size" onClick={() => setSize((v) => Math.min(22, v + 1))} aria-label="Larger text">A+</button>
        </div>

        {searchOpen && (
          <div className="eclipse-tv-search">
            <EclipseTvIcon name="search" />
            <input
              autoFocus
              value={query}
              onChange={(e) => { setQuery(e.target.value); setHit(0); }}
              onKeyDown={(e) => { if (e.key === "Enter") setHit((h) => h + (e.shiftKey ? -1 : 1)); }}
              placeholder="Find in file"
            />
            <span className="eclipse-tv-count">{ql ? (total ? `${cur + 1}/${total}` : "0") : ""}</span>
            <button type="button" onClick={() => setHit((h) => h - 1)} aria-label="Previous match"><EclipseTvIcon name="up" /></button>
            <button type="button" onClick={() => setHit((h) => h + 1)} aria-label="Next match"><EclipseTvIcon name="down" /></button>
          </div>
        )}

        {cut && <div className="eclipse-tv-note">Showing the first 300,000 characters. Download gets the full file.</div>}

        <div id="eclipse-tv-body" className={"eclipse-tv-body" + (wrap ? " wrap" : "")} style={{ fontSize: size + "px" }}>
          <div className="eclipse-tv-lines">{rows}</div>
        </div>
      </div>
    </div>,
    document.body
  );
}

// ECLIPSE_FIX12
// ECLIPSE_FIX16
function EclipseExtraCard({ file, onRemove, onOpen }) {
  const [url, setUrl] = useState(null);
  eclipseUseEffect(() => {
    if (!file || !(file.type || "").startsWith("image/")) { setUrl(null); return; }
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);
  const ext = ((file.name || "").split(".").pop() || "TXT").slice(0, 4).toUpperCase();
  return (
    <div
      className="eclipse-extra-card"
      title={file.name}
      data-name={file.name}
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(e) => { if (e.key === "Enter") onOpen(); }}
    >
      {url ? <img src={url} alt="" /> : <span>{ext}</span>}
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onRemove(); }}
        aria-label={"Remove " + file.name}
      >×</button>
    </div>
  );
}

function EclipseFilePreview({ file, onClose }) {
  const [url, setUrl] = useState(null);
  eclipseUseEffect(() => {
    if (!file) return;
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);
  eclipseUseEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);
  if (!file) return null;
  const type = file.type || "";
  const isImg = type.startsWith("image/");
  const isPdf = type.includes("pdf") || /\.pdf$/i.test(file.name || "");
  const ext = ((file.name || "").split(".").pop() || "FILE").slice(0, 4).toUpperCase();
  const kb = Math.max(1, Math.round(file.size / 1024));
  const sizeLabel = kb >= 1024 ? (kb / 1024).toFixed(1) + " MB" : kb + " KB";
  const download = () => {
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name || "file";
    document.body.appendChild(a);
    a.click();
    a.remove();
  };
  return eclipseCreatePortal(
    <div className="eclipse-tv-backdrop" onClick={onClose}>
      <div className="eclipse-tv" role="dialog" aria-modal="true" aria-label={file.name} onClick={(e) => e.stopPropagation()}>
        <div className="eclipse-tv-head">
          <div className="eclipse-tv-badge">{ext}</div>
          <div className="eclipse-tv-title">
            <strong title={file.name}>{file.name}</strong>
            <span>{type || "Unknown type"} · {sizeLabel}</span>
          </div>
          <button type="button" className="eclipse-tv-close" onClick={onClose} aria-label="Close">
            <EclipseTvIcon name="close" />
          </button>
        </div>
        <div className="eclipse-tv-tools">
          <EclipseTvBtn icon="download" label="Download" onClick={download} />
          {(isImg || isPdf) && (
            <EclipseTvBtn icon="search" label="Open" onClick={() => url && window.open(url, "_blank")} />
          )}
        </div>
        <div className="eclipse-fp-body">
          {isImg && url && <img src={url} alt={file.name} />}
          {isPdf && url && <iframe src={url} title={file.name} />}
          {!isImg && !isPdf && (
            <div className="eclipse-fp-info">
              <div className="eclipse-tv-badge">{ext}</div>
              <div>No preview is available for this file type.</div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

// ECLIPSE_FIX18
const ECLIPSE_SB_BASE = API_BASE;

async function eclipseSandboxApi(url, body) {
  const session = localStorage.getItem("eclipsevex_session") || "";
  const res = await fetch(ECLIPSE_SB_BASE + url, {
    method: body === undefined ? "GET" : "POST",
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(session ? { Authorization: "Bearer " + session } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) throw new Error(data.error || "Request failed (" + res.status + ")");
  return data;
}

// ECLIPSE_FIX24
function eclipseSafeCommand(cmd) {
  const t = String(cmd || "").trim();
  if (!t || /[|&;<>`$()\n]/.test(t)) return false;
  const parts = t.split(/\s+/);
  const bin = parts[0];
  if (["ls", "pwd", "cat", "head", "tail", "wc", "echo", "grep"].includes(bin)) return true;
  if (bin === "node") {
    return (parts.length === 2 && ["-v", "--version"].includes(parts[1])) ||
      (parts.length === 3 && parts[1] === "--check");
  }
  if (bin === "npm") return parts.length === 2 && ["-v", "--version"].includes(parts[1]);
  if (bin === "python" || bin === "python3") return parts.length === 2 && ["--version", "-V"].includes(parts[1]);
  return false;
}

function EclipseTerminalPanel({ projectId }) { // ECLIPSE_FIX21
  const [open, setOpen] = useState(false);
  const [job, setJob] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [auto, setAuto] = useState(() => {
    try { return localStorage.getItem("eclipse_sb_auto") !== "0"; } catch (e) { return true; }
  });
  const [clock, setClock] = useState(0);

  eclipseUseEffect(() => {
    const onRun = async (e) => {
      const command = String((e.detail && e.detail.command) || "").trim();
      if (!command) return;
      setOpen(true);
      setJob(null);
      setError("");
      setBusy(true);
      try {
        const data = await eclipseSandboxApi("/api/sandbox/commands", { command, scope: projectId ? "project" : "general", projectId: projectId || undefined });
        setJob(data.job);
        let autoOn = true;
        try { autoOn = localStorage.getItem("eclipse_sb_auto") !== "0"; } catch (e2) {}
        if (autoOn && eclipseSafeCommand(command)) {
          const ap = await eclipseSandboxApi("/api/sandbox/commands/" + data.job.id + "/approve", {});
          setJob(ap.job);
        }
      } catch (err) {
        setError(err.message);
      }
      setBusy(false);
    };
    window.addEventListener("eclipse-run-command", onRun);
    return () => window.removeEventListener("eclipse-run-command", onRun);
  }, [projectId]);

  const jobId = job ? job.id : null;
  const status = job ? job.status : "";
  const running = status === "running";

  eclipseUseEffect(() => {
    if (!jobId || !running) return;
    let live = true;
    const tick = async () => {
      try {
        const data = await eclipseSandboxApi("/api/sandbox/commands/" + jobId);
        if (live) setJob(data.job);
      } catch (err) {
        if (live) setError(err.message);
      }
    };
    const timer = setInterval(tick, 700);
    return () => { live = false; clearInterval(timer); };
  }, [jobId, running]);

  eclipseUseEffect(() => {
    if (!running) return;
    const id = setInterval(() => setClock((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  const outText = job ? job.output : "";
  eclipseUseEffect(() => {
    const el = document.getElementById("eclipse-term-out");
    if (el) el.scrollTop = el.scrollHeight;
  }, [outText]);

  if (!open) return null;

  const act = async (name) => {
    if (!jobId) return;
    setBusy(true);
    setError("");
    try {
      const data = await eclipseSandboxApi("/api/sandbox/commands/" + jobId + "/" + name, {});
      setJob(data.job);
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  };

  const copyOut = () => {
    const done = () => { setCopied(true); setTimeout(() => setCopied(false), 1600); };
    const legacy = () => {
      const ta = document.createElement("textarea");
      ta.value = outText;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); done(); } catch (e) {}
      document.body.removeChild(ta);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(outText).then(done).catch(legacy);
    } else {
      legacy();
    }
  };

  const sendToAi = () => {
    // ECLIPSE_FIX28
    const rawOut = String(job.output || "");
    const out = rawOut.length > 20000 ? rawOut.slice(0, 4000) + "\n...[middle omitted]...\n" + rawOut.slice(-16000) : rawOut;
    const text = "I ran `" + job.command + "` in " + job.cwd + ". Result: " + job.status +
      (job.exitCode != null ? ", exit code " + job.exitCode : "") + ".\n\nOutput:\n" + (out || "(no output)") +
      "\n\nContinue from this result. If it failed, first read the files named in the errors with file_read, fix only those files by writing each complete corrected file, and give me the next command.";
    window.dispatchEvent(new CustomEvent("eclipse-send-to-ai", { detail: { text } }));
    setOpen(false);
  };
  const finished = job && ["done", "failed", "timeout", "stopped"].includes(job.status);

  const pending = status === "pending";
  const elapsed = job && job.startedAt ? Math.max(0, Math.round(((job.finishedAt || Date.now()) - job.startedAt) / 1000)) : 0;
  const statusLabel = { pending: "Waiting for approval", running: "Running", done: "Done", failed: "Failed", timeout: "Timed out", stopped: "Stopped", denied: "Denied" }[status] || status;
  const sub = job
    ? statusLabel + (job.startedAt ? " · " + elapsed + "s" : "") + (job.exitCode != null ? " · exit " + job.exitCode : "") + " · " + job.cwd
    : busy ? "Starting sandbox…" : "";

  return eclipseCreatePortal(
    <div className="eclipse-tv-backdrop" onClick={() => { if (!running) setOpen(false); }}>
      <div className="eclipse-tv eclipse-term" data-status={status} role="dialog" aria-label="Sandbox terminal" onClick={(e) => e.stopPropagation()}>
        <div className="eclipse-tv-head">
          <div className="eclipse-tv-badge">&gt;_</div>
          <div className="eclipse-tv-title">
            <strong title={job ? job.command : ""}>{job ? job.command : "Sandbox"}</strong>
            <span>{sub}</span>
          </div>
          <button type="button" className="eclipse-tv-close" onClick={() => setOpen(false)} aria-label="Close">
            <EclipseTvIcon name="close" />
          </button>
        </div>

        {(running || (!job && busy)) && <div className="eclipse-term-bar" />}

        {error && <div className="eclipse-term-error">{error}</div>}

        {pending && (
          <div className="eclipse-term-warn">
            <p>This command will run on your phone inside <b>{job.cwd}</b>. Approve only if you trust it.</p>
            <div className="eclipse-term-actions">
              <button type="button" className="eclipse-term-approve" disabled={busy} onClick={() => act("approve")}>Approve and run</button>
              <button type="button" className="eclipse-term-deny" disabled={busy} onClick={() => act("deny")}>Deny</button>
            </div>
          </div>
        )}

        <div className="eclipse-tv-tools">
          {running && <EclipseTvBtn icon="close" label="Stop" onClick={() => act("stop")} />}
          {finished && <EclipseTvBtn icon="up" label="Send to AI" onClick={sendToAi} active />}
          <EclipseTvBtn icon={copied ? "check" : "copy"} label={copied ? "Copied" : "Copy output"} onClick={copyOut} active={copied} />
          <button
            type="button"
            className={"eclipse-tv-btn" + (auto ? " on" : "")}
            onClick={() => {
              const v = !auto;
              setAuto(v);
              try { localStorage.setItem("eclipse_sb_auto", v ? "1" : "0"); } catch (e) {}
            }}
          >
            {auto ? "Auto-run safe: on" : "Auto-run safe: off"}
          </button>
        </div>

        <pre id="eclipse-term-out" className="eclipse-term-out">
          {job && job.truncated ? "[earlier output hidden]\n" : ""}
          {outText || (job && !pending ? (running ? "Running… waiting for output" : "No output") : !job && busy ? "Starting sandbox…" : "")}
        </pre>
      </div>
    </div>,
    document.body
  );
}

// ECLIPSE_FIX20
const ECLIPSE_RUN_BINS = ["ls", "pwd", "cat", "head", "tail", "wc", "grep", "find", "echo", "mkdir", "touch", "cp", "mv", "node", "npm", "npx", "python", "python3", "pip", "git", "tsc", "eclipse-newapp", "eclipse-build"];
function eclipseSingleCommand(text) {
  const t = String(text || "")
    .trim()
    .replace(/^```[a-z]*\s*|\s*```$/gi, "")
    .replace(/^`+|`+$/g, "")
    .replace(/^\$\s+/, "")
    .trim();
  if (!t || t.length > 300 || /[\n|&;<>`$()]/.test(t)) return "";
  // ECLIPSE_PLAY_ARGS
  const parts = t.split(/\s+/);
  if (!ECLIPSE_RUN_BINS.includes(parts[0])) return "";
  if (["eclipse-newapp", "eclipse-build"].includes(parts[0]) && parts.length < 2) return "";
  return t;
}

// ECLIPSE_FIX22
function eclipseInlineCommands(text) {
  const raw = String(text || "");
  const found = [];
  if (!raw.includes("```")) {
    const whole = eclipseSingleCommand(raw);
    if (whole) found.push(whole);
  }
  const noFences = raw.replace(/```[\s\S]*?```/g, " ");
  const rx = /`([^`\n]+)`/g;
  let m;
  while ((m = rx.exec(noFences)) !== null) {
    const cmd = eclipseSingleCommand(m[1]);
    if (cmd && !found.includes(cmd)) found.push(cmd);
  }
  return found.slice(0, 4);
}

// ECLIPSE_FIX25
const ECLIPSE_PV_REPORTER = '<script>(function(){function s(m){try{parent.postMessage({eclipseErr:String(m)},"*")}catch(e){}}window.addEventListener("error",function(e){s((e.message||"Error")+" (line "+(e.lineno||"?")+")")});window.addEventListener("unhandledrejection",function(e){s("Promise rejected: "+((e.reason&&e.reason.message)||e.reason))});var oe=console.error;console.error=function(){s("console.error: "+Array.prototype.join.call(arguments," "));oe.apply(console,arguments)};})();<\/script>';

function eclipseWithReporter(html) {
  const raw = typeof html === "string" ? html : "";
  if (/<head[^>]*>/i.test(raw)) return raw.replace(/<head[^>]*>/i, (m) => m + ECLIPSE_PV_REPORTER);
  if (/<html[^>]*>/i.test(raw)) return raw.replace(/<html[^>]*>/i, (m) => m + "<head>" + ECLIPSE_PV_REPORTER + "</head>");
  return ECLIPSE_PV_REPORTER + raw;
}

function EclipsePreviewPanel({ projectId }) {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState([]);
  const [device, setDevice] = useState("phone");
  const [tick, setTick] = useState(0);

  const load = async () => {
    setLoading(true);
    setError("");
    setErrors([]);
    try {
      const q = projectId ? "scope=project&projectId=" + encodeURIComponent(projectId) : "scope=general";
      const res = await eclipseSandboxApi("/api/sandbox/preview?" + q);
      setData(res);
      setTick((n) => n + 1);
    } catch (err) {
      setError(err.message);
      setData(null);
    }
    setLoading(false);
  };

  eclipseUseEffect(() => {
    const onOpen = () => { setOpen(true); load(); };
    window.addEventListener("eclipse-open-preview", onOpen);
    return () => window.removeEventListener("eclipse-open-preview", onOpen);
  }, [projectId]);

  eclipseUseEffect(() => {
    if (!open) return;
    const onMsg = (e) => {
      const frame = document.getElementById("eclipse-pv-frame");
      if (!frame || e.source !== frame.contentWindow) return;
      if (e.data && typeof e.data.eclipseErr === "string") {
        setErrors((list) => (list.length >= 20 ? list : [...list, e.data.eclipseErr.slice(0, 300)]));
      }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [open]);

  if (!open) return null;

  const sendErrors = () => {
    const text = "The live preview of " + (data ? data.entry : "the page") + " shows these JavaScript errors:\n\n" +
      errors.map((x, i) => (i + 1) + ". " + x).join("\n") +
      "\n\nFind the cause in the project files, fix them with file_write, then tell me to run /preview again.";
    window.dispatchEvent(new CustomEvent("eclipse-send-to-ai", { detail: { text } }));
    setOpen(false);
  };

  const widths = { phone: "390px", tablet: "768px", full: "100%" };
  const sub = loading
    ? "Loading…"
    : data
      ? data.entry + " · " + (errors.length ? errors.length + " error" + (errors.length > 1 ? "s" : "") : "no errors") + " · " + Math.round(data.bytes / 1024) + " KB"
      : "";

  return eclipseCreatePortal(
    <div className="eclipse-tv-backdrop" onClick={() => setOpen(false)}>
      <div className="eclipse-tv eclipse-pv" role="dialog" aria-label="Site preview" onClick={(e) => e.stopPropagation()}>
        <div className="eclipse-tv-head">
          <div className="eclipse-tv-badge">WEB</div>
          <div className="eclipse-tv-title">
            <strong>Site preview</strong>
            <span>{sub}</span>
          </div>
          <button type="button" className="eclipse-tv-close" onClick={() => setOpen(false)} aria-label="Close">
            <EclipseTvIcon name="close" />
          </button>
        </div>
        {loading && <div className="eclipse-term-bar" />}
        <div className="eclipse-tv-tools">
          <button type="button" className="eclipse-tv-btn" onClick={load}>Reload</button>
          <span className="eclipse-tv-sep" />
          {["phone", "tablet", "full"].map((d) => (
            <button key={d} type="button" className={"eclipse-tv-btn" + (device === d ? " on" : "")} onClick={() => setDevice(d)}>
              {d === "phone" ? "Phone" : d === "tablet" ? "Tablet" : "Full"}
            </button>
          ))}
        </div>
        {error && <div className="eclipse-term-error">{error}</div>}
        {data && data.missing && data.missing.length > 0 && (
          <div className="eclipse-tv-note">Files not found: {data.missing.join(", ")}</div>
        )}
        {errors.length > 0 && (
          <div className="eclipse-pv-errors">
            {errors.map((x, i) => <div key={i}>{x}</div>)}
            <button type="button" className="eclipse-term-approve" onClick={sendErrors}>Send errors to AI</button>
          </div>
        )}
        <div className="eclipse-pv-stage">
          {data && (
            <iframe
              id="eclipse-pv-frame"
              key={tick}
              title="Site preview"
              sandbox="allow-scripts"
              srcDoc={eclipseSandboxHtml(eclipseWithReporter(data.html))}
              style={{ width: widths[device] }}
            />
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

// ECLIPSE_FIX26
function eclipseSplitAttachments(content) {
  const raw = String(content || "").replace(/\r\n/g, "\n");
  const m = raw.match(/(?:^|\n)\s*(?:Attached files:|Please analyze the attached files:)[ \t]*\n((?:[ \t]*\d+\.[ \t]+[^\n]+(?:\n|$))+)/);
  if (!m) return null;
  const files = [];
  for (const line of m[1].split("\n")) {
    const mm = line.match(/^\s*\d+\.\s+(.+?)\s+\(([^,()]*),\s*(\d+)\s*bytes\)\s*$/);
    if (mm) files.push({ name: mm[1], type: mm[2].trim() || "application/octet-stream", size: Number(mm[3]) });
  }
  if (!files.length) return null;
  return { text: raw.slice(0, m.index).trim(), files };
}

// ECLIPSE_FIX33
function eclipseFilesDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("eclipse-sent-files", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("f");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
function eclipseFileKey(a) {
  return (a.name || "file") + "|" + (a.size || 0);
}
async function eclipsePutSentFile(a) {
  try {
    if (!a.file || a.file.size > 25 * 1024 * 1024) return;
    const db = await eclipseFilesDb();
    await new Promise((resolve) => {
      const tx = db.transaction("f", "readwrite");
      tx.objectStore("f").put(a.file, eclipseFileKey(a));
      tx.oncomplete = resolve;
      tx.onerror = resolve;
      tx.onabort = resolve;
    });
  } catch {}
}
async function eclipseGetSentFile(a) {
  try {
    const db = await eclipseFilesDb();
    return await new Promise((resolve) => {
      const rq = db.transaction("f").objectStore("f").get(eclipseFileKey(a));
      rq.onsuccess = () => resolve(rq.result || null);
      rq.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

function EclipseSentCards({ items }) {
  const [restored, setRestored] = useState({});
  const list = Array.isArray(items) ? items.filter(Boolean) : [];
  const sig = list.map(eclipseFileKey).join("~");
  eclipseUseEffect(() => {
    let alive = true;
    list.forEach((a) => {
      if (a.file) {
        eclipsePutSentFile(a);
        return;
      }
      eclipseGetSentFile(a).then((f) => {
        if (!f || !alive) return;
        const url = (f.type || a.type || "").startsWith("image/") ? URL.createObjectURL(f) : null;
        setRestored((prev) => ({ ...prev, [eclipseFileKey(a)]: { file: f, previewUrl: url } }));
      });
    });
    return () => { alive = false; };
  }, [sig]);
  if (!list.length) return null;
  return (
    <div className="eclipse-sent-row">
      {list.map((a, i) => {
        const r = restored[eclipseFileKey(a)];
        const file = a.file || (r && r.file) || null;
        const previewUrl = a.previewUrl || (r && r.previewUrl) || null;
        const type = a.type || (file && file.type) || "";
        const ext = ((a.name || "").split(".").pop() || "FILE").slice(0, 4).toUpperCase();
        const canOpen = !!file;
        return (
          <div
            key={(a.name || "file") + i}
            className={"eclipse-sent-card" + (canOpen ? " open" : "")}
            data-name={a.name}
            title={a.name}
            role={canOpen ? "button" : undefined}
            tabIndex={canOpen ? 0 : undefined}
            onClick={() => {
              if (!canOpen) {
                eclipseToast("Preview not saved for this file");
                return;
              }
              const tt = ((file && file.type) || type || "").toLowerCase();
              const nm = (a.name || "").toLowerCase();
              const viewable = tt.startsWith("text/") || /\.(txt|md|csv|json|js|jsx|py|html|css|log)$/.test(nm);
              window.dispatchEvent(new CustomEvent(viewable ? "eclipse-open-viewer" : "eclipse-open-file", { detail: { file } }));
            }}
          >
            {previewUrl && type.startsWith("image/") ? <img src={previewUrl} alt="" /> : <span>{ext}</span>}
          </div>
        );
      })}
    </div>
  );
}

// ECLIPSE_FIX34
function eclipseToast(msg) {
  try {
    const el = document.createElement("div");
    el.textContent = msg;
    el.style.cssText = "position:fixed;left:50%;bottom:110px;transform:translateX(-50%);background:#111;color:#fff;padding:9px 16px;border-radius:999px;font-size:13px;z-index:2147483600;max-width:88vw;text-align:center;";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  } catch {}
}

function EclipseFileViewer() {
  const [file, setFile] = useState(null);
  const [text, setText] = useState("");
  eclipseUseEffect(() => {
    const on = (e) => setFile((e.detail && e.detail.file) || null);
    window.addEventListener("eclipse-open-viewer", on);
    return () => window.removeEventListener("eclipse-open-viewer", on);
  }, []);
  eclipseUseEffect(() => {
    let live = true;
    setText("");
    if (file && file.text) {
      file.text().then((v) => { if (live) setText(v.slice(0, 300000)); }).catch(() => {});
    }
    return () => { live = false; };
  }, [file]);
  if (!file) return null;
  const close = () => setFile(null);
  return eclipseCreatePortal(
    <div className="eclipse-textview-backdrop" onClick={close}>
      <div className="eclipse-textview" onClick={(e) => e.stopPropagation()}>
        <div className="eclipse-textview-head">
          <div>
            <strong>{file.name}</strong>
            <span>{text.length.toLocaleString()} characters · {Math.max(1, Math.round(file.size / 1024))} KB</span>
          </div>
          <button type="button" onClick={close} aria-label="Close">×</button>
        </div>
        <pre className="eclipse-textview-body">{text}</pre>
      </div>
    </div>,
    document.body
  );
}

// ECLIPSE_FIX37
const ECLIPSE_STORAGE_SHIM = "<script>(function(){function mk(){var d={};return{getItem:function(k){return Object.prototype.hasOwnProperty.call(d,k)?d[k]:null},setItem:function(k,v){d[k]=String(v)},removeItem:function(k){delete d[k]},clear:function(){d={}},key:function(i){return Object.keys(d)[i]||null},get length(){return Object.keys(d).length}}};['localStorage','sessionStorage'].forEach(function(n){var ok=true;try{window[n].getItem('x')}catch(e){ok=false}if(!ok){try{Object.defineProperty(window,n,{value:mk(),configurable:true})}catch(e){}}})})();<\/script>";
function eclipseSandboxHtml(html) {
  const out = eclipseSandboxHtmlBase(html);
  if (/<head[^>]*>/i.test(out)) return out.replace(/<head[^>]*>/i, (m) => m + ECLIPSE_STORAGE_SHIM);
  return ECLIPSE_STORAGE_SHIM + out;
}

// ECLIPSE_FIX40
const ECLIPSE_CHART_COLORS = ["#38bdf8", "#34d399", "#fbbf24", "#f87171", "#a78bfa", "#94a3b8"];

function eclipseParseChart(text) {
  try {
    const spec = JSON.parse(String(text || "").trim());
    if (!spec || typeof spec !== "object") return null;
    const hasSeries = Array.isArray(spec.series) && spec.series.length > 0;
    const hasValues = Array.isArray(spec.values) && spec.values.length > 0;
    return hasSeries || hasValues ? spec : null;
  } catch {
    return null;
  }
}

function eclipseFmt(v) {
  return Number(v).toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function EclipseChart({ spec }) {
  const type = String(spec.type || "bar").toLowerCase();
  const isPie = type === "pie" || type === "donut";
  const labels = Array.isArray(spec.labels) ? spec.labels.map(String) : [];
  let series = Array.isArray(spec.series) ? spec.series : [];
  if (!series.length && Array.isArray(spec.values)) {
    series = [{ name: spec.title || "", values: spec.values }];
  }
  series = series
    .filter((x) => x && Array.isArray(x.values))
    .map((x) => ({ name: String(x.name || ""), values: x.values.map((v) => Number(v) || 0) }));
  const n = Math.max(labels.length, ...series.map((x) => x.values.length), 0);
  if (!n || !series.length) return null;
  const names = Array.from({ length: n }, (_, i) => (labels[i] !== undefined ? labels[i] : String(i + 1)));
  const title = spec.title ? String(spec.title) : "";
  const W = isPie ? 400 : 640;
  const H = 320;
  const color = (i) => ECLIPSE_CHART_COLORS[i % ECLIPSE_CHART_COLORS.length];
  let body = null;
  let legend = [];

  if (isPie) {
    const vals = series[0].values.slice(0, n).map((v) => Math.max(0, v));
    const total = vals.reduce((a, b) => a + b, 0);
    if (!total) return null;
    const cx = 200;
    const cy = 160;
    const r = 120;
    let a0 = -Math.PI / 2;
    body = vals.map((v, i) => {
      if (v === total) return <circle key={i} cx={cx} cy={cy} r={r} fill={color(i)} />;
      if (!v) return null;
      const a1 = a0 + (v / total) * Math.PI * 2;
      const large = a1 - a0 > Math.PI ? 1 : 0;
      const d =
        "M" + cx + " " + cy +
        " L" + (cx + r * Math.cos(a0)) + " " + (cy + r * Math.sin(a0)) +
        " A" + r + " " + r + " 0 " + large + " 1 " + (cx + r * Math.cos(a1)) + " " + (cy + r * Math.sin(a1)) + " Z";
      a0 = a1;
      return <path key={i} d={d} fill={color(i)} stroke="rgba(127,127,127,0.35)" strokeWidth="1" />;
    });
    legend = vals.map((v, i) => ({ color: color(i), text: names[i] + " (" + Math.round((v / total) * 100) + "%)" }));
  } else {
    const all = series.flatMap((x) => x.values);
    const max0 = Math.max(...all, 0);
    const min = Math.min(...all, 0);
    const max = max0 === min ? min + 1 : max0;
    const L = 52;
    const R = 14;
    const T = 14;
    const B = 46;
    const iw = W - L - R;
    const ih = H - T - B;
    const y = (v) => T + ih - ((v - min) / (max - min)) * ih;
    const ticks = Array.from({ length: 5 }, (_, i) => min + ((max - min) * i) / 4);
    const step = Math.ceil(n / 8);
    const grid = ticks.map((tv, i) => (
      <g key={"t" + i}>
        <line x1={L} x2={W - R} y1={y(tv)} y2={y(tv)} stroke="currentColor" strokeOpacity="0.14" />
        <text x={L - 6} y={y(tv) + 4} textAnchor="end" fontSize="11" fill="currentColor" fillOpacity="0.7">{eclipseFmt(tv)}</text>
      </g>
    ));
    const xl = names.map((nm, i) =>
      i % step === 0 ? (
        <text key={"x" + i} x={L + (iw / n) * (i + 0.5)} y={H - B + 18} textAnchor="middle" fontSize="11" fill="currentColor" fillOpacity="0.7">
          {nm.length > 9 ? nm.slice(0, 8) + "…" : nm}
        </text>
      ) : null
    );
    let marks;
    if (type === "line" || type === "area") {
      marks = series.map((x, si) => {
        const pts = x.values.slice(0, n).map((v, i) => [L + (iw / n) * (i + 0.5), y(v)]);
        return (
          <g key={"s" + si}>
            <polyline points={pts.map((q) => q[0] + "," + q[1]).join(" ")} fill="none" stroke={color(si)} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
            {pts.map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r="3.5" fill={color(si)} />)}
          </g>
        );
      });
    } else {
      const gw = iw / n;
      const bw = Math.max(4, (gw * 0.7) / series.length);
      const zero = y(0);
      marks = series.map((x, si) => (
        <g key={"s" + si}>
          {x.values.slice(0, n).map((v, i) => {
            const bx = L + gw * i + (gw - bw * series.length) / 2 + bw * si;
            const by = y(v);
            return <rect key={i} x={bx} y={Math.min(by, zero)} width={bw - 2} height={Math.max(1, Math.abs(zero - by))} rx="3" fill={color(si)} />;
          })}
        </g>
      ));
    }
    body = (
      <>
        {grid}
        <line x1={L} x2={W - R} y1={y(0)} y2={y(0)} stroke="currentColor" strokeOpacity="0.35" />
        {marks}
        {xl}
      </>
    );
    legend = series.length > 1 ? series.map((x, si) => ({ color: color(si), text: x.name || "Series " + (si + 1) })) : [];
  }

  return (
    <div className="eclipse-chart">
      {title ? <div className="eclipse-chart-title">{title}</div> : null}
      <svg viewBox={"0 0 " + W + " " + H} role="img" aria-label={title || "Chart"} style={{ width: "100%", height: "auto" }}>
        {body}
      </svg>
      {legend.length ? (
        <div className="eclipse-chart-legend">
          {legend.map((l, i) => (
            <span key={i}><i style={{ background: l.color }} />{l.text}</span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function MessageActions({ text }) {
  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard may be unavailable.
    }
  };

  return (
    <div className="message-actions">
      <button onClick={copyMessage} title="Copy">
        <Icon name="copy" size={15} />
      </button>

      <button title="Regenerate">
        <Icon name="refresh" size={15} />
      </button>
    </div>
  );
}

function Chat({
  goHome,
  openPage,
  handleLogout,
  user,
  conversationId,
  onConversationIdChange,
}) {
  const conversationStorageKey =
    `eclipsevex_conversation_${user.id}`;

  const [message, setMessage] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [extraFiles, setExtraFiles] = useState([]);
  const [previewFile, setPreviewFile] = useState(null);
  eclipseUseEffect(() => {
    const onOpenFile = (e) => {
      const f = e.detail && e.detail.file;
      if (f) setPreviewFile(f);
    };
    window.addEventListener("eclipse-open-file", onOpenFile);
    return () => window.removeEventListener("eclipse-open-file", onOpenFile);
  }, []);
  const [eclipseTextOpen, setEclipseTextOpen] = useState(false);
  const [attachmentPreviewUrl, setAttachmentPreviewUrl] = useState("");
  const [attachmentPreviewOpen, setAttachmentPreviewOpen] = useState(false);
  const [textEditorOpen, setTextEditorOpen] = useState(false);
  const messageInputRef = useRef(null);

  const LARGE_TEXT_THRESHOLD = 12000;

  useEffect(() => {
    if (!selectedFile || !selectedFile.type?.startsWith("image/")) {
      setAttachmentPreviewUrl("");
      return;
    }

    const url = URL.createObjectURL(selectedFile);
    setAttachmentPreviewUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  const [messages, setMessages] = useState([]);

  // Prevent the conversation loader from clearing the live first message
  // while a brand-new conversation is being created by the first request.
  const creatingConversationRef = useRef(false);

  const [modelOpen, setModelOpen] = useState(false);
  const [dashboardMenuOpen, setDashboardMenuOpen] = useState(false);
  // ECLIPSE_THEME
  const [eclipseTheme, setEclipseTheme] = useState(() => {
    try { return localStorage.getItem("eclipse-theme") || "dark"; } catch { return "dark"; }
  });
  eclipseUseEffect(() => {
    document.documentElement.setAttribute("data-theme", eclipseTheme);
    // ECLIPSE_FIX38
    try {
      let tc = document.querySelector('meta[name=theme-color]');
      if (!tc) {
        tc = document.createElement("meta");
        tc.setAttribute("name", "theme-color");
        document.head.appendChild(tc);
      }
      tc.setAttribute("content", eclipseTheme === "light" ? "#ffffff" : "#000000");
    } catch {}
    try { localStorage.setItem("eclipse-theme", eclipseTheme); } catch {}
  }, [eclipseTheme]);

  const [historyPanelOpen, setHistoryPanelOpen] = useState(false);
  const [model, setModel] =
    useState("ECLIPSEVEX Auto");

  // Real ECLIPSEVEX dashboard projects.
  const [projects, setProjects] = useState([]);
  const [projectId, setProjectId] = useState(() => {
    return localStorage.getItem(
      `eclipsevex_active_project_${user.id}`
    ) || "";
  });
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [projectMenuOpen, setProjectMenuOpen] = useState(false);
  const [projectCreating, setProjectCreating] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token =
      localStorage.getItem("eclipsevex_session");

    if (!token) {
      setProjects([]);
      setProjectsLoading(false);
      return;
    }

    let cancelled = false;

    setProjectsLoading(true);

    fetch(`${API_BASE}/api/projects`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.error || "Failed to load projects"
          );
        }

        return data.projects || [];
      })
      .then((loadedProjects) => {
        if (cancelled) return;

        setProjects(loadedProjects);

        const savedProjectId = localStorage.getItem(
          `eclipsevex_active_project_${user.id}`
        );

        const savedExists = loadedProjects.some(
          (project) => project.id === savedProjectId
        );

        if (savedExists) {
          setProjectId(savedProjectId);
          return;
        }

        if (loadedProjects.length > 0) {
          const firstProject = loadedProjects[0];

          setProjectId(firstProject.id);

          localStorage.setItem(
            `eclipsevex_active_project_${user.id}`,
            firstProject.id
          );
        } else {
          setProjectId("");
        }
      })
      .catch((error) => {
        if (!cancelled) {
          console.error(
            "Project load error:",
            error
          );
          setProjects([]);
          setProjectId("");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setProjectsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [user.id]);

  const selectProject = (id) => {
    const project = projects.find(
      (item) => item.id === id
    );

    if (!project) return;

    setProjectId(project.id);

    localStorage.setItem(
      `eclipsevex_active_project_${user.id}`,
      project.id
    );

    setProjectMenuOpen(false);
  };

  const createProject = async () => {
    const token =
      localStorage.getItem("eclipsevex_session");

    if (!token || projectCreating) return;

    const name = window.prompt(
      "Enter a name for your ECLIPSEVEX project:"
    );

    if (!name?.trim()) return;

    setProjectCreating(true);

    try {
      const response = await fetch(
        `${API_BASE}/api/projects`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: name.trim(),
            description:
              "ECLIPSEVEX AI project",
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Failed to create project"
        );
      }

      const createdProject = data.project;

      setProjects((current) => [
        createdProject,
        ...current,
      ]);

      setProjectId(createdProject.id);

      localStorage.setItem(
        `eclipsevex_active_project_${user.id}`,
        createdProject.id
      );

      setProjectMenuOpen(false);
    } catch (error) {
      window.alert(
        error.message ||
        "Failed to create project"
      );
    } finally {
      setProjectCreating(false);
    }
  };

  useEffect(() => {
    if (!conversationId) {
      if (!creatingConversationRef.current) {
        setMessages([]);
      }
      return;
    }

    const token =
      localStorage.getItem("eclipsevex_session");

    if (!token) {
      return;
    }

    // A new conversation has just been created by the current
    // send request. Do not replace the live messages with a
    // second asynchronous history load.
    if (creatingConversationRef.current) {
      creatingConversationRef.current = false;
      return;
    }

    let cancelled = false;

    fetch(
      `${API_BASE}/api/conversations/${encodeURIComponent(
        conversationId
      )}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error ||
            "Failed to load conversation"
          );
        }

        return data;
      })
      .then((data) => {
        if (cancelled) return;

        if (!data.conversation) {
          return;
        }

        if (data.conversation.model) {
          setModel(data.conversation.model);
        }

        const restoredMessages =
          (data.conversation.messages || []).map((item) => ({
            id: item.id,
            role: item.role,
            text: item.content,
            model: item.model || data.conversation.model || null,
            provider: item.provider || null,
            usage: item.usage || null,
            complexity: item.complexity || null,
            activity: item.activity || [],
            attachment: item.attachment || null,
            fileName: item.fileName || null, artifact: item.artifact || item.metadata?.artifact || null,
          }));

        // ECLIPSE_FIX26
        for (const rm of restoredMessages) {
          if (rm.role !== "user" || typeof rm.text !== "string") continue;
          const sp = eclipseSplitAttachments(rm.text);
          if (!sp) continue;
          rm.text = sp.text || (sp.files.length > 1 ? "Analyze these " + sp.files.length + " files" : "Analyze this file: " + sp.files[0].name);
          if (!rm.attachment) rm.attachment = { name: sp.files[0].name, type: sp.files[0].type, size: sp.files[0].size };
          if (!rm.fileName) rm.fileName = sp.files[0].name;
          rm.attachments = sp.files.map((f) => ({ name: f.name, type: f.type, size: f.size, previewUrl: null }));
          if (sp.files.length > 1) rm.extraAttachments = sp.files.slice(1);
        }

        // ECLIPSE_RESTORE_ARTIFACTS
        const eclipseMerged = [];
        for (const m of restoredMessages) {
          if (m.role === "artifact") {
            const art = m.artifact;
            const host = [...eclipseMerged].reverse().find((x) => x.role === "assistant");
            if (art && typeof art.html === "string" && host) {
              const list = host.artifacts || [];
              if (!list.some((x) => x.id === art.id)) host.artifacts = [...list, art];
            }
            continue;
          }
          eclipseMerged.push(m);
        }
        setMessages(eclipseMerged);
      })
      .catch((error) => {
        if (!cancelled) {
          console.error(
            "Conversation load error:",
            error
          );
          // Do not erase the current chat when history loading fails.
        }
      });

    return () => {
      cancelled = true;
    };
  }, [conversationId]);

  const eclipseAddFiles = (incoming) => {
    let list = Array.from(incoming || []).filter(Boolean);
    const big = list.filter((f) => f.size > 10 * 1024 * 1024);
    if (big.length) {
      alert("Files over 10 MB were skipped.");
      list = list.filter((f) => f.size <= 10 * 1024 * 1024);
    }
    if (!list.length) return;
    const all = [selectedFile, ...extraFiles].filter(Boolean).concat(list).slice(0, 10);
    setSelectedFile(all[0] || null);
    setExtraFiles(all.slice(1));
  };

  // ECLIPSE_FIX23
  const [eclipseAutoSend, setEclipseAutoSend] = useState(false);
  eclipseUseEffect(() => {
    const onSend = (e) => {
      const t = String((e.detail && e.detail.text) || "").trim();
      if (!t) return;
      setMessage(t);
      setEclipseAutoSend(true);
    };
    window.addEventListener("eclipse-send-to-ai", onSend);
    return () => window.removeEventListener("eclipse-send-to-ai", onSend);
  }, []);
  eclipseUseEffect(() => {
    if (eclipseAutoSend && message.trim()) {
      setEclipseAutoSend(false);
      sendMessage();
    }
  }, [eclipseAutoSend, message]);

  const sendMessage = async () => {
    const text = message.trim();
    const file = selectedFile;
    // ECLIPSE_FIX19
    // ECLIPSE_FIX25
    if (/^\/preview\b/i.test(text) && !file) {
      window.dispatchEvent(new CustomEvent("eclipse-open-preview"));
      setMessage("");
      if (messageInputRef.current) messageInputRef.current.style.height = "auto";
      return;
    }
    
    if (/^\/run\s+\S/i.test(text) && !file) {
      window.dispatchEvent(
        new CustomEvent("eclipse-run-command", { detail: { command: text.replace(/^\/run\s+/i, "") } })
      );
      setMessage("");
      if (messageInputRef.current) messageInputRef.current.style.height = "auto";
      return;
    }

    const extras = extraFiles;

    if ((!text && !file) || loading) return;

    let previewUrl = null;

    if (file && file.type.startsWith("image/")) {
      previewUrl = await new Promise((resolve) => {
        const reader = new FileReader();

        reader.onload = () =>
          resolve(
            typeof reader.result === "string"
              ? reader.result
              : null
          );

        reader.onerror = () => resolve(null);
        reader.readAsDataURL(file);
      });
    }

    const userMessage = {
      id: `${Date.now()}-user`,
      role: "user",
      attachments: file
        ? [file, ...extras].map((f) => ({
            name: f.name,
            type: f.type || "application/octet-stream",
            size: f.size,
            file: f,
            previewUrl: (f.type || "").startsWith("image/") ? URL.createObjectURL(f) : null,
          }))
        : null,
      text: text || (extras.length ? `Analyze these ${extras.length + 1} files` : `Analyze this file: ${file.name}`),
      fileName: file?.name || null,
      attachment: file
        ? {
            name: file.name,
            type: file.type || "application/octet-stream",
            size: file.size,
            previewUrl,
          }
        : null,
    };

    setMessages((current) => [
      ...current,
      userMessage,
    ]);

    setMessage("");
    setSelectedFile(null);
    setExtraFiles([]);

    if (messageInputRef.current) {
      messageInputRef.current.style.height = "auto";
      messageInputRef.current.style.overflowY = "hidden";
    }

    setLoading(true);

    // The first message of a New Chat creates the conversation.
    // Mark it so the conversation loader does not overwrite the
    // live message state when the new conversation ID arrives.
    if (!conversationId) {
      creatingConversationRef.current = true;
    }

    const formData = new FormData();

    if (text) {
      formData.append("message", text);
    }

    formData.append("model", model);

    if (projectId) {
      formData.append("projectId", projectId);
    }

    if (conversationId) {
      formData.append(
        "conversationId",
        conversationId
      );
    }

    if (file) {
      if (extras.length) {
        [file, ...extras].forEach((f) => formData.append("files", f));
      } else {
        formData.append("file", file);
      }
    }

    const sessionToken =
      localStorage.getItem("eclipsevex_session");

    const useStreaming =
      model === "ECLIPSEVEX Fast" ||
      model === "OpenJarvis" ||
      model === "ECLIPSEVEX Code" ||
      model === "ECLIPSEVEX Debug" ||
      model === "ECLIPSEVEX Builder";

    try {
      if (!useStreaming) {
        const response = await fetch(
          `${API_BASE}/api/chat`,
          {
            method: "POST",
            headers: sessionToken
              ? {
                  Authorization:
                    `Bearer ${sessionToken}`,
                }
              : {},
            body: formData,
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error ||
            "Backend request failed"
          );
        }

        if (data.conversationId) {
          onConversationIdChange(
            data.conversationId
          );
        }

        setMessages((current) => [
          ...current,
          {
            id: `${Date.now()}-assistant`,
            role: "assistant",
            text: data.response,
            provider: data.provider || null,
            usage: data.usage || null,
            complexity: data.complexity || null,
          },
        ]);

        return;
      }

      const response = await fetch(
        `${API_BASE}/api/chat/stream`,
        {
          method: "POST",
          headers: sessionToken
            ? {
                Authorization:
                  `Bearer ${sessionToken}`,
              }
            : {},
          body: formData,
        }
      );

      if (!response.ok || !response.body) {
        let data = {};

        try {
          data = await response.json();
        } catch {}

        throw new Error(
          data.error ||
          "Streaming backend request failed"
        );
      }

      const reader =
        response.body.getReader();

      const decoder = new TextDecoder();

      let buffer = "";
      let assistantText = "";
      let assistantId =
        `${Date.now()}-assistant-stream`;

      setMessages((current) => [
        ...current,
        {
          id: assistantId,
          role: "assistant",
          text: "",
          provider: null,
          usage: null,
          complexity: null,
          activity: [],
          streaming: true,
        },
      ]);

      const updateAssistant = (patch) => {
        setMessages((current) =>
          current.map((item) =>
            item.id === assistantId
              ? {
                  ...item,
                  ...patch,
                }
              : item
          )
        );
      };

      let activityLog = [];
    let artifactLog = [];
  let pendingAgentActivity = null;

      const processEvent = (payload) => {
        if (!payload) return;

        let event;

        try {
          event = JSON.parse(payload);
        } catch {
          return;
        }

        if (event.type === "start") {
          if (event.conversationId) {
            onConversationIdChange(
              event.conversationId
            );
          }

          updateAssistant({
            provider:
              event.provider || null,
          });

          return;
        }

        if (event.type === "activity") {
    const phase = event.phase || "agent";
    const tool = event.tool || null;

    /*
     * Keep planning available, but don't immediately render it.
     * If the agent never uses a real tool (for example, "Hi"),
     * the planning event is discarded.
     */
    if (phase === "planning") {
      pendingAgentActivity = {
        id: `${Date.now()}-${Math.random()}`,
        phase: "planning",
        status: "Planning…",
        tool: null,
        timestamp: Date.now()
      };

      return;
    }

    /*
     * Inference/thinking events are internal progress signals.
     * Do not expose them as repetitive chat messages.
     */
    if (phase === "thinking") {
      const thinkingActivity = {
        id: `${Date.now()}-${Math.random()}`,
        phase: "thinking",
        status: "Streaming tool execution & workspace analysis…",
        tool: null,
        timestamp: Date.now()
      };

      const previousActivity =
        activityLog[activityLog.length - 1];

      if (
        !previousActivity ||
        previousActivity.phase !== "thinking"
      ) {
        activityLog = [
          ...activityLog,
          thinkingActivity
        ];

        updateAssistant({
          activity: activityLog,
          streaming: true
        });
      }

      return;
    }

    /*
     * Show buffered planning only when the agent actually starts
     * doing useful work.
     */
    if (phase === "tool" || tool) {
      if (pendingAgentActivity) {
        activityLog = [
          ...activityLog,
          pendingAgentActivity
        ];

        pendingAgentActivity = null;
      }

      const nextActivity = {
        id: `${Date.now()}-${Math.random()}`,
        phase,
        status: event.status || "Working…",
        tool,
        arguments: event.arguments || null,
        timestamp: Date.now()
      };

      const previousActivity =
        activityLog[activityLog.length - 1];

      if (
        !previousActivity ||
        previousActivity.phase !== nextActivity.phase ||
        previousActivity.status !== nextActivity.status ||
        previousActivity.tool !== nextActivity.tool
      ) {
        activityLog = [
          ...activityLog,
          nextActivity
        ];
      }

      updateAssistant({
        activity: activityLog,
        streaming: true
      });

      return;
    }

    /*
     * Keep only meaningful error/security activity visible.
     */
    if (phase === "error") {
      if (pendingAgentActivity) {
        activityLog = [
          ...activityLog,
          pendingAgentActivity
        ];

        pendingAgentActivity = null;
      }

      activityLog = [
        ...activityLog,
        {
          id: `${Date.now()}-${Math.random()}`,
          phase: "error",
          status: event.status || "Agent encountered an error",
          tool,
          timestamp: Date.now()
        }
      ];

      updateAssistant({
        activity: activityLog,
        streaming: true
      });

      return;
    }

    return;
  }

  if (event.type === "tool_result") {
    if (pendingAgentActivity) {
      activityLog = [
        ...activityLog,
        pendingAgentActivity
      ];

      pendingAgentActivity = null;
    }

    const succeeded = event.success !== false;
    const toolName = event.tool || null;
    const isHtmlTool = toolName === "render_html";
    const failureDetail =
      typeof event.result === "string"
        ? event.result
        : event.result
          ? JSON.stringify(event.result)
          : "";

    const fileArtifact = eclipseFileWriteArtifact(event);
    if (
      fileArtifact &&
      !artifactLog.some((item) => !item.fromFile && item.title === fileArtifact.title)
    ) {
      const at = artifactLog.findIndex((item) => item.id === fileArtifact.id);
      artifactLog =
        at >= 0
          ? artifactLog.map((item, i) => (i === at ? fileArtifact : item))
          : [...artifactLog, fileArtifact];
      updateAssistant({ artifacts: artifactLog, streaming: true });
    }

    const activityStatus = !succeeded && isHtmlTool
      ? `✕ HTML preview failed${failureDetail ? `: ${failureDetail.slice(0, 240)}` : ""}`
      : event.status ||
        (succeeded ? "✓ Completed" : "✕ Failed");

    activityLog = [
      ...activityLog,
      {
        id: `${Date.now()}-${Math.random()}`,
        phase: succeeded ? "completed" : "error",
        status: activityStatus,
        tool: toolName,
        result: event.result || null,
        arguments: event.arguments || null,
        timestamp: Date.now()
      }
    ];

    updateAssistant({
      activity: activityLog,
      streaming: true
    });

    return;
  }

  if (event.type === "artifact") {
      const nestedArtifact =
        event.artifact && typeof event.artifact === "object"
          ? event.artifact
          : event.metadata?.artifact &&
              typeof event.metadata.artifact === "object"
            ? event.metadata.artifact
            : {};

      const artifactData = {
        ...nestedArtifact,
        ...event,
      };

      const validArtifact =
        artifactData.kind === "html" &&
        typeof artifactData.id === "string" &&
        /^[a-f0-9]{32}$/i.test(artifactData.id) &&
        typeof artifactData.title === "string" &&
        typeof artifactData.html === "string" &&
        artifactData.html.length <= 200000;

      if (!validArtifact) {
        console.warn(
          "ECLIPSEVEX: Ignored invalid HTML artifact event.",
          {
            hasNestedArtifact: Object.keys(nestedArtifact).length > 0,
            kind: artifactData.kind,
            hasId: typeof artifactData.id === "string",
            hasTitle: typeof artifactData.title === "string",
            hasHtml: typeof artifactData.html === "string",
            htmlLength:
              typeof artifactData.html === "string"
                ? artifactData.html.length
                : 0,
          }
        );
        return;
      }

      const artifact = {
        id: artifactData.id,
        title: artifactData.title.slice(0, 160),
        kind: "html",
        html: artifactData.html,
        mimeType: "text/html",
      };

      artifactLog = artifactLog.filter(
        (item) => !(item.fromFile && item.title === artifact.title)
      );

      const existingIndex = artifactLog.findIndex(
        (item) => item.id === artifact.id
      );

      if (existingIndex >= 0) {
        artifactLog = artifactLog.map((item) =>
          item.id === artifact.id ? artifact : item
        );
      } else {
        artifactLog = [...artifactLog, artifact];
      }

      updateAssistant({
        artifacts: artifactLog,
        streaming: true,
      });
      return;
    }

    if (event.type === "content") {
          assistantText +=
            event.content || "";

          updateAssistant({
            text: assistantText,
            streaming: true,
          });

          return;
        }

        if (event.type === "done") {
          if (event.conversationId) {
            onConversationIdChange(
              event.conversationId
            );
          }

          assistantText =
            event.response || assistantText;

          updateAssistant({
            text: assistantText,
            provider:
              event.provider || null,
            usage:
              event.usage || null,
            complexity:
              event.complexity || null,
            /* ECLIPSE_CLEAR_THINKING */
            ...(typeof activityLog !== "undefined"
              ? { activity: activityLog.filter((a) => a.phase !== "thinking") }
              : {}),
            streaming: false,
          });

          return;
        }

        if (event.type === "error") {
          throw new Error(
            event.error ||
            "Streaming backend failed"
          );
        }
      };

      while (true) {
        const { value, done } =
          await reader.read();

        if (done) break;

        buffer += decoder.decode(
          value,
          { stream: true }
        );

        const lines =
          buffer.split(/\r?\n/);

        buffer =
          lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data:")) {
            continue;
          }

          processEvent(
            line.slice(5).trim()
          );
        }
      }

      const remaining = buffer.trim();

      if (remaining.startsWith("data:")) {
        processEvent(
          remaining.slice(5).trim()
        );
      }
    } catch (error) {
      console.error(
        "ECLIPSEVEX backend error:",
        error
      );

      setMessages((current) => {
        const hasStreamingAssistant =
          current.some(
            (item) =>
              item.role === "assistant" &&
              item.streaming === true
          );

        if (hasStreamingAssistant) {
          return current.map((item) =>
            item.role === "assistant" &&
            item.streaming === true
              ? {
                  ...item,
                  streaming: false,
                  activity: (item.activity || []).filter((x) => x.phase !== "thinking"),
                  text:
                    item.text ||
                    `I couldn't process the request: ${error.message}`,
                }
              : item
          );
        }

        return [
          ...current,
          {
            id: `${Date.now()}-assistant-error`,
            role: "assistant",
            text:
              `I couldn't process the request: ${error.message}`,
          },
        ];
      });
    } finally {
      setLoading(false);
    }
  };

  const newChat = () => {
    creatingConversationRef.current = false;
    setMessages([]);
    setMessage("");
    setLoading(false);

    try {
      localStorage.removeItem(conversationStorageKey);
    } catch {
      // Ignore localStorage failures.
    }

    onConversationIdChange("");
  };

  const useSuggestion = (text) => {
    setMessage(text);
  };

  return (
    <section className="chat-page">
      <div className="chat-header">
        <button
          className="icon-button"
          onClick={goHome}
          title="Back"
        >
          <Icon name="back" />
        </button>

        <div className="chat-brand">
          <Logo small />

          <div>
            <div className="chat-title">
              ECLIPSEVEX AI
            </div>

            <div
              className="chat-project-selector"
              style={{
                position: "relative",
                marginTop: "4px",
              }}
            >
              <button
                type="button"
                className="model-selector"
                onClick={() =>
                  setProjectMenuOpen(!projectMenuOpen)
                }
                title="Select project"
                aria-label="Select project"
                aria-expanded={projectMenuOpen}
              >
                <span className="model-dot" />

                <span
                  style={{
                    maxWidth: "180px",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {projectsLoading
                    ? "Loading projects..."
                    : projects.find(
                        (project) =>
                          project.id === projectId
                      )?.name || "Select Project"}
                </span>

                <Icon
                  name="chevron"
                  size={14}
                />
              </button>

              {projectMenuOpen && (
                <div
                  className="model-menu"
                  style={{
                    minWidth: "250px",
                    maxHeight: "320px",
                    overflowY: "auto",
                  }}
                >
                  <div
                    style={{
                      padding: "8px 12px",
                      fontSize: "11px",
                      opacity: 0.65,
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                    }}
                  >
                    ECLIPSEVEX Projects
                  </div>

                  {projects.map((project) => (
                    <button
                      key={project.id}
                      type="button"
                      onClick={() =>
                        selectProject(project.id)
                      }
                      style={{
                        width: "100%",
                        textAlign: "left",
                      }}
                    >
                      <span
                        className="model-dot"
                        style={{
                          opacity:
                            project.id === projectId
                              ? 1
                              : 0.45,
                        }}
                      />

                      <span
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          minWidth: 0,
                        }}
                      >
                        <span
                          style={{
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {project.name}
                        </span>

                        {project.description && (
                          <small>
                            {project.description}
                          </small>
                        )}
                      </span>
                    </button>
                  ))}

                  {!projectsLoading &&
                    projects.length === 0 && (
                      <div
                        style={{
                          padding: "14px 12px",
                          fontSize: "13px",
                          opacity: 0.7,
                        }}
                      >
                        No projects yet.
                      </div>
                    )}

                  <div
                    style={{
                      height: "1px",
                      margin: "6px 0",
                      background:
                        "rgba(255,255,255,0.08)",
                    }}
                  />

                  <button
                    type="button"
                    onClick={createProject}
                    disabled={projectCreating}
                    style={{
                      width: "100%",
                      textAlign: "left",
                      opacity:
                        projectCreating ? 0.6 : 1,
                    }}
                  >
                    <span>＋</span>
                    <span>
                      {projectCreating
                        ? "Creating project..."
                        : "New Project"}
                    </span>
                  </button>
                </div>
              )}
            </div>

            <button
              className="model-selector"
              onClick={() =>
                setModelOpen(!modelOpen)
              }
            >
              <span className="model-dot" />
              {model}
              <Icon
                name="chevron"
                size={14}
              />
            </button>

            {modelOpen && (
              <div className="model-menu">
                <button
                  onClick={() => {
                    setModel(
                      "ECLIPSEVEX Auto"
                    );
                    setModelOpen(false);
                  }}
                >
                  <span className="model-dot" />
                  <span>
                    ECLIPSEVEX Auto
                  </span>
                  <small>
                    Automatic model routing
                  </small>
                </button>

                <button
                  onClick={() => {
                    setModel(
                      "ECLIPSEVEX Fast"
                    );
                    setModelOpen(false);
                  }}
                >
                  <span className="model-dot purple" />
                  <span>
                    ECLIPSEVEX Fast
                  </span>
                  <small>
                    Fast responses
                  </small>
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="chat-dashboard-menu">
          <button
            className="icon-button new-chat-button"
            onClick={() =>
              setDashboardMenuOpen(
                !dashboardMenuOpen
              )
            }
            title="Dashboard menu"
            aria-label="Dashboard menu"
          >
            <Icon name="dashboardMenu" size={20} />
          </button>

          {dashboardMenuOpen && (
            <div className="chat-dashboard-dropdown">
              <div className="eclipse-dd-section">
                <div className="eclipse-dd-label">Model</div>
                {["ECLIPSEVEX Auto", "ECLIPSEVEX Fast"].map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => {
                      setModel(name);
                      setDashboardMenuOpen(false);
                    }}
                  >
                    {name}{model === name ? " ✓" : ""}
                  </button>
                ))}
                <div className="eclipse-dd-label">Appearance</div>
                <button
                  type="button"
                  onClick={() => setEclipseTheme(eclipseTheme === "dark" ? "light" : "dark")}
                >
                  {eclipseTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                </button>
                <div className="eclipse-dd-label">Project</div>
                {projects.map((project) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => {
                      selectProject(project.id);
                      setDashboardMenuOpen(false);
                    }}
                  >
                    {project.name}{project.id === projectId ? " ✓" : ""}
                  </button>
                ))}
              </div>

              <button
                onClick={() => {
                  goHome();
                  setDashboardMenuOpen(false);
                }}
              >
                <span className="dashboard-menu-symbol"><Icon name="home" size={18} /></span>
                <span>Home</span>
              </button>

              <button
                onClick={() => {
                  openPage("Chat");
                  setDashboardMenuOpen(false);
                }}
              >
                <span className="dashboard-menu-symbol"><Icon name="chat" size={18} /></span>
                <span>Chat</span>
              </button>

              <button
                onClick={() => {
                  setHistoryPanelOpen(true);
                  setDashboardMenuOpen(false);
                }}
              >
                <span className="dashboard-menu-symbol"><Icon name="history" size={18} /></span>
                <span>History</span>
              </button>

              <button
                onClick={() => {
                  openPage("Coding");
                  setDashboardMenuOpen(false);
                }}
              >
                <span className="dashboard-menu-symbol"><Icon name="code" size={18} /></span>
                <span>Coding</span>
              </button>

              <button
                onClick={() => {
                  openPage("Image");
                  setDashboardMenuOpen(false);
                }}
              >
                <span className="dashboard-menu-symbol"><Icon name="image" size={18} /></span>
                <span>Image</span>
              </button>

              <button
                onClick={() => {
                  openPage("Video");
                  setDashboardMenuOpen(false);
                }}
              >
                <span className="dashboard-menu-symbol"><Icon name="video" size={18} /></span>
                <span>Video</span>
              </button>

              <button
                onClick={() => {
                  openPage("Files");
                  setDashboardMenuOpen(false);
                }}
              >
                <span className="dashboard-menu-symbol"><Icon name="files" size={18} /></span>
                <span>Files</span>
              </button>

              <button
                onClick={() => {
                  openPage("Research");
                  setDashboardMenuOpen(false);
                }}
              >
                <span className="dashboard-menu-symbol"><Icon name="research" size={18} /></span>
                <span>Research</span>
              </button>

              <button
                onClick={() => {
                  openPage("Account Settings");
                  setDashboardMenuOpen(false);
                }}
              >
                <span className="dashboard-menu-symbol"><Icon name="settings" size={18} /></span>
                <span>Account Settings</span>
              </button>

              <div className="chat-dashboard-divider" />

              <button
                onClick={() => {
                  newChat();
                  setDashboardMenuOpen(false);
                }}
              >
                <span className="dashboard-menu-symbol"><Icon name="plus" size={18} /></span>
                <span>New Chat</span>
              </button>

              <button
                className="chat-dashboard-logout"
                onClick={() => {
                  setDashboardMenuOpen(false);
                  handleLogout();
                }}
              >
                <span className="dashboard-menu-symbol"><Icon name="logout" size={18} /></span>
                <span>Sign out</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="chat-messages">
        {messages.length === 0 ? (
          <div className="empty-chat">
            <div className="large-avatar">
              <span>E</span>
              <div className="avatar-glow" />
            </div>

            <h1>How can I help?</h1>

            <p>
              Ask ECLIPSEVEX AI anything, or choose a
              suggestion below.
            </p>

            <div className="suggestions">
              <button
                onClick={() =>
                  useSuggestion(
                    "Explain something to me step by step"
                  )
                }
              >
                <span className="suggestion-icon">
                  ✦
                </span>

                <span>
                  <strong>
                    Explain something
                  </strong>
                  <small>
                    Understand a topic step by step
                  </small>
                </span>
              </button>

              <button
                onClick={() =>
                  useSuggestion(
                    "Help me write and debug code"
                  )
                }
              >
                <span className="suggestion-icon">
                  {"</>"}
                </span>

                <span>
                  <strong>
                    Help me code
                  </strong>
                  <small>
                    Write, debug or explain code
                  </small>
                </span>
              </button>

              <button
                onClick={() =>
                  useSuggestion(
                    "Research this topic for me"
                  )
                }
              >
                <span className="suggestion-icon">
                  ⌕
                </span>

                <span>
                  <strong>
                    Research a topic
                  </strong>
                  <small>
                    Explore information with AI
                  </small>
                </span>
              </button>

              <button
                onClick={() =>
                  useSuggestion(
                    "Analyze this file for me"
                  )
                }
              >
                <span className="suggestion-icon">
                  □
                </span>

                <span>
                  <strong>
                    Analyze a file
                  </strong>
                  <small>
                    Work with your documents
                  </small>
                </span>
              </button>
            </div>
          </div>
        ) : (
          <div className="conversation">
            <EclipseScrollOnSend count={messages.length} />
            <EclipseFileViewer />
            <EclipseFollowStream last={messages[messages.length - 1]} />
            {messages.map((item) => (
              <div
                className={`message-row ${
                  item.role === "user"
                    ? "user-row"
                    : "assistant-row"
                }`}
                key={item.id}
              >
<div
                  className={`message-bubble ${
                    item.role === "user"
                      ? "user-bubble"
                      : "assistant-bubble"
                  }`}
                >
                  {item.role === "user" && (
                    <div className="message-label">
                      You
                    </div>
                  )}

                  {item.role === "user" && (
                    <EclipseSentCards
                      items={item.attachments || (item.attachment ? [item.attachment, ...(item.extraAttachments || [])] : [])}
                    />
                  )}
                  {/* ECLIPSE_TOOL_INDICATOR */}
                  {item.role === "assistant" && item.activity && item.activity.length > 0 && (
                    <EclipseToolIndicator
                      activity={item.activity}
                      streaming={Boolean(item.streaming)}
                      hasText={Boolean(String(item.text || "").trim())}
                    />
                  )}
                  {/* ECLIPSE_FILE_CARD */}
                  {item.role === "assistant" && item.activity && item.activity.length > 0 && (
                    <EclipseFileCards
                      activity={item.activity}
                      projectId={typeof projectId !== "undefined" ? projectId : null}
                      token={typeof token !== "undefined" ? token : null}
                    />
                  )}


                  <div className="message-text">
                    {item.role === "assistant" ? (
                      <MarkdownRenderer text={item.text} streaming={Boolean(item.streaming)} />
                    ) : (
                      item.text
                    )}
                  </div>

                                    {/* ECLIPSE_FIX25 */}
                  {item.role === "assistant" && !item.streaming && !String(item.text || "").includes("`") && eclipseSingleCommand(item.text) && (
                    <button
                      type="button"
                      className="eclipse-run-chip"
                      onClick={() =>
                        window.dispatchEvent(
                          new CustomEvent("eclipse-run-command", { detail: { command: eclipseSingleCommand(item.text) } })
                        )
                      }
                    >
                      ▶ Run: {eclipseSingleCommand(item.text)}
                    </button>
                  )}

                  {/* ECLIPSE_BUILDING_LINE */}
                  {item.role === "assistant" &&
                    item.streaming &&
                    !(item.artifacts?.length > 0) &&
                    item.activity?.some((x) => x.tool === "render_html" || x.tool === "file_write") && (
                    <div className="eclipse-building-line">
                      <span className="eclipse-building-dot" />
                      Building live preview…
                    </div>
                  )}

                  {item.role === "assistant" && item.artifacts?.length > 0 && (
                    <div className="eclipse-artifact-list">
                      {eclipseDedupeArtifacts(item.artifacts).map((artifact) => (
                        <EclipseArtifactPanel
                          key={artifact.id}
                          artifact={artifact}
                          srcDoc={eclipseSandboxHtml(artifact.html)}
                        />
                      ))}
                    </div>
                  )}

{item.role === "assistant" && (item.usage || item.complexity) && (
                    <div className="message-metadata">
                      {item.provider && (
                        <span className="message-metadata-item">
                          {item.provider}
                        </span>
                      )}
                      {item.usage?.total_tokens != null && (
                        <span className="message-metadata-item">
                          {item.usage.total_tokens} tokens
                        </span>
                      )}
                      {item.complexity?.tier && (
                        <span className="message-metadata-item">
                          {item.complexity.tier}
                        </span>
                      )}
                      {item.complexity?.score != null && (
                        <span className="message-metadata-item">
                          complexity {item.complexity.score}
                        </span>
                      )}
                    </div>
                  )}

                  {item.role === "assistant" && (
                    <MessageActions
                      text={item.text}
                    />
                  )}
                </div>
              </div>
            ))}

          </div>
        )}
      </div>

      {historyPanelOpen && (
        <div
          className="chat-history-panel"
          role="dialog"
          aria-modal="true"
          aria-label="Chat History"
        >
          <div className="chat-history-panel-header">
            <button
              type="button"
              className="chat-history-back"
              onClick={() => setHistoryPanelOpen(false)}
              title="Back to Chat"
              aria-label="Back to Chat"
            >
              <Icon name="back" size={18} />
            </button>

            <strong>Chat History</strong>
          </div>

          <div className="chat-history-panel-body">
            <History
              user={user}
              currentConversationId={conversationId}
              onOpenConversation={(id) => {
                onConversationIdChange(id);
                setHistoryPanelOpen(false);
              }}
              onDeleted={() => {
                onConversationIdChange("");
                setHistoryPanelOpen(false);
              }}
            />
          </div>
        </div>
      )}

      <div className="composer-wrapper">


        <div className={`composer${selectedFile || message.length > LARGE_TEXT_THRESHOLD ? " composer-expanded" : ""}${selectedFile ? " eclipse-has-files" : ""}`}>
          {selectedFile && (
            <button
              type="button"
              className="composer-micro-preview"
              onClick={() =>
                (selectedFile.type || "").startsWith("text/") ||
                /\.(txt|md|csv|json|js|jsx|py|html|css)$/i.test(selectedFile.name || "")
                  ? setEclipseTextOpen(true)
                  : setAttachmentPreviewOpen(true)
              }
              title="Open preview"
              aria-label="Open attachment preview"
              data-name={selectedFile.name}
            >
              {selectedFile.type?.startsWith("image/") &&
              attachmentPreviewUrl ? (
                <img
                  src={attachmentPreviewUrl}
                  alt=""
                />
              ) : (
                <span className="composer-micro-file-shape">
                  {selectedFile.type?.includes("pdf") ? "PDF" :
                   selectedFile.type?.includes("word") ||
                   selectedFile.name?.toLowerCase().endsWith(".docx") ||
                   selectedFile.name?.toLowerCase().endsWith(".doc")
                     ? "DOC" :
                   selectedFile.name?.toLowerCase().endsWith(".csv")
                     ? "CSV" :
                   ((selectedFile.name || "").split(".").pop() || "TXT").slice(0, 4).toUpperCase()}
                </span>
              )}
            </button>
          )}

          {selectedFile && (
            <div className="eclipse-extra-row">
              {[selectedFile, ...extraFiles].map((f, i) => (
                <EclipseExtraCard
                  key={f.name + i + f.size}
                  file={f}
                  onOpen={() => setPreviewFile(f)}
                  onRemove={() => {
                    const all = [selectedFile, ...extraFiles].filter((_, k) => k !== i);
                    setSelectedFile(all[0] || null);
                    setExtraFiles(all.slice(1));
                    setAttachmentPreviewOpen(false);
                  }}
                />
              ))}
            </div>
          )}
          {!selectedFile &&
            message.length > LARGE_TEXT_THRESHOLD && (
              <button
                type="button"
                className="composer-micro-preview"
                onClick={() => setTextEditorOpen(true)}
                title="Open text editor"
                aria-label="Open large text editor"
              >
                <span className="composer-micro-code-shape">
                  &lt;/&gt;
                </span>
                <span className="eclipse-chip-label">Pasted text · {message.length.toLocaleString()} characters</span>
              </button>
            )}

          {(selectedFile || message.length > LARGE_TEXT_THRESHOLD) && (
            <button
              type="button"
              className="composer-micro-remove"
              onClick={() => {
                if (selectedFile) {
                  setSelectedFile(extraFiles[0] || null);
                  setExtraFiles(extraFiles.slice(1));
                  setAttachmentPreviewOpen(false);
                } else {
                  setMessage("");
                  setTextEditorOpen(false);
                }
              }}
              title="Remove"
              aria-label="Remove preview"
            >
              ×
            </button>
          )}

          <input
            id="eclipsevex-file-input"
            multiple
            type="file"
            style={{ display: "none" }}
            onChange={(event) => {
              eclipseAddFiles(event.target.files);

              event.target.value = "";
            }}
          />

          <EclipsePasteGuard inputRef={messageInputRef} onFile={eclipseAddFiles} />
          <EclipseTerminalPanel projectId={typeof projectId !== "undefined" ? projectId : null} />
          <EclipsePreviewPanel projectId={typeof projectId !== "undefined" ? projectId : null} />
          {previewFile && (
            (previewFile.type || "").startsWith("text/") ||
            /\.(txt|md|csv|json|js|jsx|ts|tsx|py|html|css|xml|yml|yaml|log)$/i.test(previewFile.name || "")
              ? <EclipseTextPreview file={previewFile} onClose={() => setPreviewFile(null)} />
              : <EclipseFilePreview file={previewFile} onClose={() => setPreviewFile(null)} />
          )}
          {eclipseTextOpen && selectedFile && (
            <EclipseTextPreview file={selectedFile} onClose={() => setEclipseTextOpen(false)} />
          )}
          <button
            className="composer-icon"
            title="Attach file"
            type="button"
            onClick={() =>
              document
                .getElementById("eclipsevex-file-input")
                ?.click()
            }
          >
            <Icon
              name="paperclip"
              size={20}
            />
          </button>

          <textarea
            ref={messageInputRef}
            onPaste={(event) => {
              // ECLIPSE_FIX7
              // ECLIPSE_FIX17
              const eclipseClipFiles = Array.from(event.clipboardData?.files || []);
              if (eclipseClipFiles.length) {
                event.preventDefault();
                eclipseAddFiles(eclipseClipFiles);
                return;
              }
              const pasted = event.clipboardData?.getData("text") || "";
              if (pasted.length < 1200 && pasted.split("\n").length < 25) return;
              event.preventDefault();
              eclipseAddFiles([new File([pasted], `pasted_code_${Date.now()}.txt`, { type: "text/plain" })]);
            }}
            value={message}
            rows="1"
            onChange={(event) => {
              let value = event.target.value;
              // ECLIPSE_FIX8
              if (value.length - message.length >= 1200) {
                const o = message;
                const n = value;
                let i = 0;
                while (i < o.length && i < n.length && o[i] === n[i]) i++;
                let j = 0;
                while (j < o.length - i && o[o.length - 1 - j] === n[n.length - 1 - j]) j++;
                const inserted = n.slice(i, n.length - j);
                if (inserted.length >= 1200) {
                  value = n.slice(0, i) + n.slice(n.length - j);
                  event.target.value = value;
                  eclipseAddFiles([new File([inserted], `pasted_code_${Date.now()}.txt`, { type: "text/plain" })]);
                }
              }
              setMessage(value);

              const textarea = event.target;
              if (textarea.__eclipseRaf) cancelAnimationFrame(textarea.__eclipseRaf);
              textarea.__eclipseRaf = requestAnimationFrame(() => {
                textarea.style.height = "auto";
                const measuredHeight = textarea.scrollHeight;
                textarea.style.height = `${Math.min(measuredHeight, 260)}px`;
                textarea.style.overflowY = measuredHeight > 260 ? "auto" : "hidden";
              });
            }}
            onKeyDown={() => {
              // Enter always creates a new line.
              // Messages are sent using the Send button.
            }}
            placeholder="Message ECLIPSEVEX AI..."
          />

          <button
            className="composer-icon mic-button"
            title="Voice input"
          >
            <Icon name="mic" size={19} />
          </button>

          <button
            className="send-button"
            onClick={sendMessage}
            disabled={
              (!message.trim() && !selectedFile) || loading
            }
            title="Send"
          >
            <Icon name="send" size={19} />
          </button>
        </div>

        {attachmentPreviewOpen && selectedFile && (
          <div
            className="eclipsevex-modal-backdrop"
            role="presentation"
            onClick={() => setAttachmentPreviewOpen(false)}
          >
            <div
              className="eclipsevex-preview-modal"
              role="dialog"
              aria-modal="true"
              aria-label="Attachment preview"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="eclipsevex-modal-header">
                <strong>{selectedFile.name}</strong>

                <button
                  type="button"
                  onClick={() => setAttachmentPreviewOpen(false)}
                  title="Close preview"
                >
                  ×
                </button>
              </div>

              <div className="eclipsevex-modal-content">
                {selectedFile.type?.startsWith("image/") &&
                attachmentPreviewUrl ? (
                  <img
                    className="eclipsevex-expanded-image"
                    src={attachmentPreviewUrl}
                    alt={selectedFile.name}
                  />
                ) : (
                  <div className="eclipsevex-expanded-file">
                    <div className="eclipsevex-expanded-file-icon">
                      📎
                    </div>
                    <strong>{selectedFile.name}</strong>
                    <span>
                      {selectedFile.type || "Unknown file type"}
                    </span>
                    <span>
                      {Math.max(
                        1,
                        Math.round(selectedFile.size / 1024)
                      )} KB
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {textEditorOpen && (
          <div
            className="eclipsevex-modal-backdrop"
            role="presentation"
            onClick={() => setTextEditorOpen(false)}
          >
            <div
              className="eclipsevex-text-editor-modal"
              role="dialog"
              aria-modal="true"
              aria-label="Large text editor"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="eclipsevex-modal-header">
                <div>
                  <strong>Edit large text</strong>
                  <span className="eclipsevex-editor-count">
                    {message.length.toLocaleString()} characters
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setTextEditorOpen(false)}
                  title="Close editor"
                >
                  ×
                </button>
              </div>

              <textarea
                className="eclipsevex-large-text-editor"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                autoFocus
                spellCheck="false"
              />

              <div className="eclipsevex-editor-footer">
                <span>
                  Edits are kept in the message composer.
                </span>

                <button
                  type="button"
                  onClick={() => setTextEditorOpen(false)}
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="composer-tools">
          <div>
            <button>＋ Tools</button>
            <button>◈ Deep Research</button>
          </div>

          <span>
            Enter to send · Shift + Enter for new line
          </span>
        </div>

        <p className="chat-disclaimer">
          ECLIPSEVEX AI can make mistakes. Check important
          information.
        </p>
      </div>
    </section>
  );
}

/* =========================
   WORKSPACE
========================= */

function History({
  user,
  currentConversationId,
  onOpenConversation,
  onDeleted,
}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadHistory = async () => {
    const token =
      localStorage.getItem("eclipsevex_session");

    if (!token) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_BASE}/api/conversations`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
          "Failed to load conversation history"
        );
      }

      setItems(
        Array.isArray(data.conversations)
          ? data.conversations
          : []
      );
    } catch (error) {
      console.error(
        "Conversation history error:",
        error
      );

      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const formatDate = (value) => {
    if (!value) return "";

    try {
      return new Intl.DateTimeFormat(
        undefined,
        {
          dateStyle: "medium",
          timeStyle: "short",
        }
      ).format(new Date(value));
    } catch {
      return "";
    }
  };

  const openConversation = (id) => {
    onOpenConversation(id);
  };

  const deleteConversation = async (id) => {
    if (
      !window.confirm(
        "Delete this conversation permanently?"
      )
    ) {
      return;
    }

    const token =
      localStorage.getItem("eclipsevex_session");

    try {
      const response = await fetch(
        `${API_BASE}/api/conversations/${encodeURIComponent(id)}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
          "Failed to delete conversation"
        );
      }

      setItems((current) =>
        current.filter(
          (item) => item.id !== id
        )
      );

      if (id === currentConversationId) {
        onDeleted();
      }
    } catch (error) {
      console.error(
        "Conversation delete error:",
        error
      );

      setError(error.message);
    }
  };

  return (
    <section className="history-page">
      <div className="history-header">
        <div>
          <p className="history-eyebrow">
            CONVERSATIONS
          </p>

          <h1>Chat History</h1>

          <p>
            Open a previous conversation or remove
            it from your saved history.
          </p>
        </div>

        <button
          className="history-refresh"
          onClick={loadHistory}
          disabled={loading}
        >
          ↻ Refresh
        </button>
      </div>

      {loading ? (
        <div className="history-empty">
          <strong>Loading history...</strong>
          <span>Retrieving your saved conversations.</span>
        </div>
      ) : error ? (
        <div className="history-empty history-error">
          <strong>Couldn't load history</strong>
          <span>{error}</span>

          <button
            className="history-refresh"
            onClick={loadHistory}
          >
            Try again
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="history-empty">
          <strong>No saved conversations yet</strong>
          <span>
            Start a chat and it will appear here
            automatically.
          </span>
        </div>
      ) : (
        <div className="history-list">
          {items.map((item) => (
            <article
              className={
                item.id === currentConversationId
                  ? "history-card current"
                  : "history-card"
              }
              key={item.id}
            >
              <button
                className="history-card-main"
                onClick={() =>
                  openConversation(item.id)
                }
              >
                <div className="history-card-icon">
                  💬
                </div>

                <div className="history-card-content">
                  <strong>{item.title}</strong>

                  <span>
                    {item.preview ||
                      "No message preview"}
                  </span>

                  <small>
                    {formatDate(item.updatedAt)}
                    {" · "}
                    {item.messageCount}{" "}
                    {item.messageCount === 1
                      ? "message"
                      : "messages"}
                  </small>
                </div>
              </button>

              <button
                className="history-delete"
                onClick={() =>
                  deleteConversation(item.id)
                }
                aria-label="Delete conversation"
                title="Delete conversation"
              >
                🗑
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}


function FunctionalWorkspace({ name, goHome }) {
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState("");
  const [prompt, setPrompt] = useState("");
  const [selectedFile, setSelectedFile] = useState("");
  const [currentDirectory, setCurrentDirectory] = useState("");
  const [fileContent, setFileContent] = useState("");
  const [imageModel, setImageModel] = useState("flux");
  const [imageResults, setImageResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const token = () => localStorage.getItem("eclipsevex_session") || "";

  const api = async (url, options = {}) => {
    const session = token();
    const headers = {
      ...(options.body instanceof FormData
        ? {}
        : options.body
          ? { "Content-Type": "application/json" }
          : {}),
      ...(session ? { Authorization: `Bearer ${session}` } : {}),
      ...(options.headers || {}),
    };

    const response = await fetch(url, { ...options, headers });
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.error || `Request failed (${response.status})`);
    }
    return data;
  };

  const loadWorkspace = async () => {
    setLoading(true);
    setError("");
    setNotice("");

    try {
      if (name === "Image") {
        const data = await api("/api/images");
        setItems(Array.isArray(data.images) ? data.images : []);
      } else if (name === "Research") {
        const data = await api("/api/research");
        setItems(Array.isArray(data.research) ? data.research : []);
      } else if (name === "Files") {
        const data = await api(
          `/api/workspace/files?path=${encodeURIComponent(currentDirectory)}`
        );
        setItems(Array.isArray(data.files) ? data.files : []);
      }
    } catch (err) {
      setError(err.message || `Unable to load ${name.toLowerCase()}.`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkspace();
  }, [name, currentDirectory]);

  const generateImage = async (event) => {
    event.preventDefault();
    if (!prompt.trim() || busy) return;

    setBusy(true);
    setError("");
    setNotice("");

    try {
      const data = await api("/api/images/generate", {
        method: "POST",
        body: JSON.stringify({
          prompt: prompt.trim(),
          model: imageModel,
          width: 1024,
          height: 1024,
        }),
      });

      if (data.image) {
        setItems((current) => [
          data.image,
          ...current.filter((item) => item.id !== data.image.id),
        ]);
      }
      setNotice("Image generation completed and the result was saved.");
      setPrompt("");
    } catch (err) {
      setError(err.message || "Image generation failed.");
    } finally {
      setBusy(false);
    }
  };

  const deleteImage = async (id) => {
    if (!id || busy) return;
    setBusy(true);
    setError("");
    setNotice("");

    try {
      await api(`/api/images/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      setItems((current) => current.filter((item) => item.id !== id));
      setNotice("Image removed from your saved library.");
    } catch (err) {
      setError(err.message || "Unable to delete image.");
    } finally {
      setBusy(false);
    }
  };

  const createResearch = async (event) => {
    event.preventDefault();
    if (!query.trim() || busy) return;

    setBusy(true);
    setError("");
    setNotice("");

    try {
      const data = await api("/api/research", {
        method: "POST",
        body: JSON.stringify({ query: query.trim() }),
      });

      if (data.research) {
        setItems((current) => [
          data.research,
          ...current.filter((item) => item.id !== data.research.id),
        ]);
      } else {
        await loadWorkspace();
      }

      setNotice("Research query saved. This saves the query; it does not mean a full research report has been generated.");
      setQuery("");
    } catch (err) {
      setError(err.message || "Unable to save research query.");
    } finally {
      setBusy(false);
    }
  };

  const searchResearchImages = async (event) => {
    event.preventDefault();
    if (!query.trim() || busy) return;

    setBusy(true);
    setError("");
    setNotice("");
    setImageResults([]);

    try {
      const data = await api("/api/research/images", {
        method: "POST",
        body: JSON.stringify({ query: query.trim(), limit: 6 }),
      });

      const results = Array.isArray(data.images)
        ? data.images
        : Array.isArray(data.results)
          ? data.results
          : [];

      setImageResults(results);
      if (!results.length) {
        setNotice("The search completed, but returned no displayable image results.");
      }
    } catch (err) {
      setError(err.message || "Historical image search failed.");
    } finally {
      setBusy(false);
    }
  };

  const openDirectory = (directory) => {
    const path = typeof directory === "string"
      ? directory
      : directory.path || directory.relativePath || directory.name || "";
    if (!path) {
      setError("This folder entry has no readable path.");
      return;
    }
    setSelectedFile("");
    setFileContent("");
    setError("");
    setNotice("");
    setCurrentDirectory(path === "." ? "" : path);
  };

  const openFile = async (file) => {
    const path = typeof file === "string"
      ? file
      : file.path || file.relativePath || file.name || "";

    if (!path) {
      setError("This file entry has no readable path.");
      return;
    }

    setBusy(true);
    setError("");
    setNotice("");

    try {
      const data = await api(
        `/api/workspace/file?path=${encodeURIComponent(path)}`
      );
      setSelectedFile(data.path || path);
      setFileContent(typeof data.content === "string"
        ? data.content
        : JSON.stringify(data.content ?? data, null, 2));
    } catch (err) {
      setError(err.message || "Unable to open this file.");
    } finally {
      setBusy(false);
    }
  };

  const saveFile = async () => {
    if (!selectedFile || busy) return;
    setBusy(true);
    setError("");
    setNotice("");

    try {
      await api("/api/workspace/file", {
        method: "POST",
        body: JSON.stringify({
          path: selectedFile,
          content: fileContent,
        }),
      });
      setNotice("File saved to the workspace.");
      await loadWorkspace();
    } catch (err) {
      setError(err.message || "Unable to save this file.");
    } finally {
      setBusy(false);
    }
  };

  const downloadFile = async (file) => {
    const path = typeof file === "string"
      ? file
      : file.path || file.relativePath || file.name || "";

    if (!path || busy) return;
    setBusy(true);
    setError("");
    setNotice("");

    try {
      const session = token();
      const response = await fetch(
        `/api/workspace/file/download?path=${encodeURIComponent(path)}`,
        { headers: session ? { Authorization: `Bearer ${session}` } : {} }
      );

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || `Download failed (${response.status})`);
      }

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = path.split("/").pop() || "workspace-file";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      setNotice("Download started.");
    } catch (err) {
      setError(err.message || "Unable to download this file.");
    } finally {
      setBusy(false);
    }
  };

  const title = {
    Image: "Image Studio",
    Research: "Research Workspace",
    Files: "Workspace Files",
  }[name] || name;

  const subtitle = {
    Image: "Generate images and manage your saved library.",
    Research: "Save research queries and search historical images.",
    Files: "Browse, read, edit, and download workspace files.",
  }[name] || "Your ECLIPSEVEX workspace.";

  const itemPath = (item) =>
    typeof item === "string"
      ? item
      : item.path || item.relativePath || item.name || "Unnamed file";

  return (
    <section className="eclipse-tools-workspace">
      <header className="eclipse-tools-heading">
        <button className="workspace-back" onClick={goHome}>← Home</button>
        <div className="eclipse-tools-kicker">ECLIPSEVEX AI · WORKSPACE</div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
        <button
          className="eclipse-tools-refresh"
          onClick={loadWorkspace}
          disabled={loading || busy}
        >
          {loading ? "Loading…" : "↻ Refresh"}
        </button>
      </header>

      {error && (
        <div className="eclipse-tools-alert error" role="alert">
          {error}
        </div>
      )}
      {notice && (
        <div className="eclipse-tools-alert success" role="status">
          {notice}
        </div>
      )}

      {name === "Image" && (
        <>
          <form className="eclipse-tools-form" onSubmit={generateImage}>
            <label htmlFor="eclipse-image-prompt">Describe the image you want</label>
            <textarea
              id="eclipse-image-prompt"
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder="A cinematic eclipse above a futuristic city, premium lighting…"
              maxLength={4000}
              required
            />
            <div className="eclipse-tools-form-row">
              <select
                value={imageModel}
                onChange={(event) => setImageModel(event.target.value)}
                aria-label="Image generation model"
              >
                <option value="flux">Flux</option>
                <option value="turbo">Turbo</option>
              </select>
              <button className="start-button" type="submit" disabled={busy || !prompt.trim()}>
                {busy ? "Generating…" : "Generate image →"}
              </button>
            </div>
            <small>Uses the configured image-generation provider. Generation may take time or fail if the provider is unavailable.</small>
          </form>

          <div className="eclipse-tools-section-title">
            <h2>Saved images</h2><span>{items.length} items</span>
          </div>

          {loading ? (
            <div className="eclipse-tools-empty">Loading your image library…</div>
          ) : items.length === 0 ? (
            <div className="eclipse-tools-empty">Your saved images will appear here after generation.</div>
          ) : (
            <div className="eclipse-tools-image-grid">
              {items.map((item, index) => (
                <article className="eclipse-tools-image-card" key={item.id || item.url || index}>
                  {item.url ? (
                    <img src={item.url} alt={item.prompt || item.name || "Saved generated image"} loading="lazy" />
                  ) : (
                    <div className="eclipse-tools-image-missing">Image URL unavailable</div>
                  )}
                  <div className="eclipse-tools-image-info">
                    <strong>{item.name || "Generated image"}</strong>
                    <p>{item.prompt || "No prompt stored."}</p>
                    {item.model && <small>Model · {item.model}</small>}
                    {item.id && (
                      <button
                        className="eclipse-tools-danger"
                        onClick={() => deleteImage(item.id)}
                        disabled={busy}
                      >
                        Remove from library
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {name === "Research" && (
        <>
          <form className="eclipse-tools-form" onSubmit={createResearch}>
            <label htmlFor="eclipse-research-query">Save a research query</label>
            <textarea
              id="eclipse-research-query"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Enter a topic or research question…"
              maxLength={3000}
              required
            />
            <button className="start-button" type="submit" disabled={busy || !query.trim()}>
              {busy ? "Saving…" : "Save query →"}
            </button>
          </form>

          <form className="eclipse-tools-form secondary" onSubmit={searchResearchImages}>
            <label htmlFor="eclipse-research-images">Search public historical images</label>
            <div className="eclipse-tools-form-row">
              <input
                id="eclipse-research-images"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="e.g. Apollo 11 Moon landing"
                maxLength={300}
                required
              />
              <button type="submit" disabled={busy || !query.trim()}>
                {busy ? "Searching…" : "Search"}
              </button>
            </div>
            <small>This uses the existing historical-image search endpoint, not a general web-search engine.</small>
          </form>

          {imageResults.length > 0 && (
            <div className="eclipse-tools-image-grid">
              {imageResults.map((result, index) => {
                const url = result.url || result.image || result.src || result.thumbnail;
                return (
                  <article className="eclipse-tools-image-card" key={result.id || url || index}>
                    {url && <img src={url} alt={result.title || result.alt || "Historical image"} loading="lazy" />}
                    <div className="eclipse-tools-image-info">
                      <strong>{result.title || result.name || "Historical image"}</strong>
                      {result.description && <p>{result.description}</p>}
                      {url && <a href={url} target="_blank" rel="noreferrer">Open image ↗</a>}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <div className="eclipse-tools-section-title">
            <h2>Saved queries</h2><span>{items.length} items</span>
          </div>

          {loading ? (
            <div className="eclipse-tools-empty">Loading saved queries…</div>
          ) : items.length === 0 ? (
            <div className="eclipse-tools-empty">No saved research queries yet.</div>
          ) : (
            <div className="eclipse-tools-list">
              {items.map((item, index) => (
                <article className="eclipse-tools-list-card" key={item.id || item.query || index}>
                  <span className="eclipse-tools-list-mark">R</span>
                  <div>
                    <strong>{item.query || item.title || "Research query"}</strong>
                    {item.createdAt && <small>{new Date(item.createdAt).toLocaleString()}</small>}
                    {item.summary && <p>{item.summary}</p>}
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {name === "Files" && (
        <div className="eclipse-tools-files-layout">
          <section className="eclipse-tools-file-list">
            <div className="eclipse-tools-section-title">
              <h2>Workspace files</h2><span>{items.length}</span>
              <span className="eclipse-tools-current-path" title={currentDirectory || "Workspace root"}>
                {currentDirectory || "/"}
              </span>
              {currentDirectory && (
                <button
                  type="button"
                  className="eclipse-tools-icon-button"
                  onClick={() => {
                    const parts = currentDirectory.split("/").filter(Boolean);
                    setCurrentDirectory(parts.slice(0, -1).join("/"));
                    setSelectedFile("");
                    setFileContent("");
                    setError("");
                    setNotice("");
                  }}
                  disabled={busy || loading}
                  aria-label="Go to parent folder"
                  title="Up one folder"
                >↑</button>
              )}
            </div>

            {loading ? (
              <div className="eclipse-tools-empty">Loading workspace files…</div>
            ) : items.length === 0 ? (
              <div className="eclipse-tools-empty">No files were returned by the workspace API.</div>
            ) : (
              items.map((file, index) => (
                <article className="eclipse-tools-file-row" key={itemPath(file) + index}>
                  {(() => {
                    const isDirectory =
                      typeof file !== "string" && file.type === "directory";
                    return (
                      <>
                        <button
                          className={selectedFile === itemPath(file) ? "eclipse-tools-file-name selected" : "eclipse-tools-file-name"}
                          onClick={() => isDirectory ? openDirectory(file) : openFile(file)}
                          disabled={busy || loading}
                          aria-label={`${isDirectory ? "Open folder" : "Open file"} ${itemPath(file)}`}
                        >
                          <span>{isDirectory ? "▰" : "▤"}</span>
                          <span>{itemPath(file).split("/").pop()}</span>
                        </button>
                        {!isDirectory && (
                          <button
                            className="eclipse-tools-icon-button"
                            onClick={() => downloadFile(file)}
                            disabled={busy || loading}
                            aria-label={`Download ${itemPath(file)}`}
                            title="Download"
                          >
                            ↓
                          </button>
                        )}
                      </>
                    );
                  })()}
                </article>
              ))
            )}
          </section>

          <section className="eclipse-tools-file-editor">
            <div className="eclipse-tools-section-title">
              <h2>{selectedFile ? selectedFile.split("/").pop() : "File viewer"}</h2>
              {selectedFile && (
                <button onClick={saveFile} disabled={busy}>
                  {busy ? "Working…" : "Save"}
                </button>
              )}
            </div>
            {selectedFile ? (
              <textarea
                className="eclipse-tools-file-content"
                value={fileContent}
                onChange={(event) => setFileContent(event.target.value)}
                spellCheck={false}
                aria-label="Workspace file content"
              />
            ) : (
              <div className="eclipse-tools-empty">
                Select a file to read or edit its contents.
              </div>
            )}
            <small>Writes use the authenticated workspace-file API and its server-side path protections.</small>
          </section>
        </div>
      )}
    </section>
  );
}

function WorkspacePage({ name, goHome }) {
  const isCoding = name === "Coding";

  const [task, setTask] = useState("Generate code");
  const [language, setLanguage] = useState("HTML");
  const [code, setCode] = useState(
    `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>ECLIPSEVEX Preview</title>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      font-family: Arial, sans-serif;
      background: #0f172a;
      color: white;
    }

    .card {
      padding: 32px;
      border-radius: 20px;
      text-align: center;
      background: linear-gradient(135deg, #7c3aed, #2563eb);
      box-shadow: 0 25px 60px rgba(0,0,0,.35);
    }
  </style>
</head>
<body>
  <div class="card">
    <h1>ECLIPSEVEX AI</h1>
    <p>Live Preview is working.</p>
  </div>
</body>
</html>`
  );

  const [output, setOutput] = useState("");
  const [running, setRunning] = useState(false);
  const [previewKey, setPreviewKey] = useState(0);

  const tasks = [
    "Generate code",
    "Explain code",
    "Fix an error",
    "Refactor code",
  ];

  const buildPreviewDocument = () => {
    if (language === "HTML") {
      return code;
    }

    if (language === "CSS") {
      return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>${code}</style>
</head>
<body>
  <div class="preview-demo">
    <h1>ECLIPSEVEX CSS Preview</h1>
    <p>Edit the CSS in the editor to see changes live.</p>
    <button>Preview Button</button>
  </div>
</body>
</html>`;
    }

    if (language === "JavaScript") {
      return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: #0b0e17;
  color: #e5e7eb;
  font-family: Arial, sans-serif;
}
.preview {
  width: min(90%, 520px);
  padding: 28px;
  border: 1px solid rgba(139,92,246,.3);
  border-radius: 20px;
  background: #151927;
  text-align: center;
}
button {
  padding: 10px 16px;
  border: 0;
  border-radius: 10px;
  background: #7c3aed;
  color: white;
  cursor: pointer;
}
</style>
</head>
<body>
<div class="preview">
  <h2>JavaScript Live Preview</h2>
  <p id="status">Waiting for JavaScript...</p>
  <button id="run">Run JavaScript</button>
</div>

<script>
try {
${code}
} catch (error) {
  document.getElementById("status").textContent = error.message;
  console.error(error);
}
</script>
</body>
</html>`;
    }

    return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
body {
  margin: 0;
  padding: 30px;
  background: #0b0e17;
  color: #cbd5e1;
  font-family: monospace;
}
pre {
  white-space: pre-wrap;
  padding: 20px;
  border-radius: 14px;
  background: #151927;
  border: 1px solid rgba(148,163,184,.15);
}
</style>
</head>
<body>
<h2>${language} Preview</h2>
<pre>${code.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</pre>
</body>
</html>`;
  };

  const runCode = async () => {
    if (!code.trim() || running) return;

    setRunning(true);
    setOutput("Running coding analysis...");

    try {
      const sessionToken = localStorage.getItem("eclipsevex_session");

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: sessionToken
          ? {
              Authorization: `Bearer ${sessionToken}`,
              "Content-Type": "application/json",
            }
          : {
              "Content-Type": "application/json",
            },
        body: JSON.stringify({
          message:
            `You are working in the ECLIPSEVEX Coding Workspace. ` +
            `Task: ${task}. Language: ${language}. ` +
            `Analyze the following code and provide a concise result. ` +
            `Do not claim that code was executed unless execution is actually available.\n\n` +
            code,
          model: "ECLIPSEVEX Code",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Coding request failed");
      }

      setOutput(data.response || "No output returned.");
    } catch (error) {
      setOutput(
        `Error: ${error.message || "Unable to process coding request."}`
      );
    } finally {
      setRunning(false);
    }
  };

  if (!isCoding) return <FunctionalWorkspace name={name} goHome={goHome} />;

  return (
    <section className="coding-workspace">
      <div className="coding-workspace-header">
        <div>
          <button className="workspace-back" onClick={goHome}>
            ← Home
          </button>

          <h1>Coding Workspace</h1>

          <p>
            Build, edit and instantly preview your project with ECLIPSEVEX AI.
          </p>
        </div>

        <div className="coding-controls">
          <select
            value={task}
            onChange={(event) => setTask(event.target.value)}
          >
            {tasks.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
          >
            <option>HTML</option>
            <option>CSS</option>
            <option>JavaScript</option>
            <option>TypeScript</option>
            <option>Python</option>
            <option>JSON</option>
            <option>SQL</option>
          </select>
        </div>
      </div>

      <div className="coding-workspace-grid">
        <div className="coding-panel">
          <div className="coding-panel-header">
            <span>Code</span>

            <button
              className="coding-action-button"
              onClick={() => navigator.clipboard?.writeText(code)}
            >
              Copy
            </button>
          </div>

          <textarea
            className="coding-editor"
            value={code}
            onChange={(event) => {
              setCode(event.target.value);
              setPreviewKey((value) => value + 1);
            }}
            spellCheck={false}
          />
        </div>

        <div className="coding-panel coding-preview-panel">
          <div className="coding-panel-header">
            <span>Live Preview</span>

            <button
              className="coding-action-button"
              onClick={() => setPreviewKey((value) => value + 1)}
            >
              Refresh
            </button>
          </div>

          <div className="coding-preview-frame">
            <iframe
              key={previewKey}
              title="ECLIPSEVEX Live Preview"
              srcDoc={buildPreviewDocument()}
              sandbox="allow-scripts"
            />
          </div>
        </div>

        <div className="coding-panel coding-output-panel">
          <div className="coding-panel-header">
            <span>Test / Output</span>

            <button
              className="coding-run-button"
              onClick={runCode}
              disabled={running}
            >
              {running ? "Working..." : "Run / Test"}
            </button>
          </div>

          <pre className="coding-output">
            {output || "Run a coding task to see the AI result here."}
          </pre>
        </div>
      </div>
    </section>
  );
}

function AccountSettings({
  user,
  handleLogout,
  onBackToChat,
}) {
  const initial =
    user?.name?.charAt(0)?.toUpperCase() || "E";

  return (
    <section className="account-settings-page">
      <div className="account-settings-shell">

        <div className="account-settings-topbar">
          <button
            type="button"
            className="account-back-button"
            onClick={onBackToChat}
          >
            <span>←</span>
            <span>Back to Chat</span>
          </button>

          <div className="account-settings-status">
            <span className="account-status-dot" />
            <span>Account</span>
          </div>
        </div>

        <header className="account-settings-header">
          <div>
            <span className="account-settings-eyebrow">
              ECLIPSEVEX AI
            </span>

            <h1>Account Settings</h1>

            <p>
              Manage your profile, security, and account session.
            </p>
          </div>
        </header>

        <div className="account-settings-grid">

          <section className="account-profile-hero">
            <div className="account-profile-avatar">
              {initial}
            </div>

            <div className="account-profile-main">
              <span className="account-profile-label">
                ECLIPSEVEX ACCOUNT
              </span>

              <h2>
                {user?.name || "ECLIPSEVEX User"}
              </h2>

              <p>
                {user?.email || "Email not available"}
              </p>

              <div className="account-profile-badge">
                <span className="account-status-dot" />
                Authenticated
              </div>
            </div>
          </section>

          <section className="account-settings-card">
            <div className="account-settings-card-header">
              <div>
                <span className="account-section-kicker">
                  PROFILE
                </span>
                <h2>Personal information</h2>
                <p>
                  Your current ECLIPSEVEX AI account information.
                </p>
              </div>
            </div>

            <div className="account-settings-fields">

              <div className="account-settings-field">
                <div className="account-field-icon">A</div>

                <div>
                  <span>Name</span>
                  <strong>
                    {user?.name || "Not provided"}
                  </strong>
                </div>
              </div>

              <div className="account-settings-field">
                <div className="account-field-icon">@</div>

                <div>
                  <span>Email address</span>
                  <strong>
                    {user?.email || "Not provided"}
                  </strong>
                </div>
              </div>

            </div>
          </section>

          <section className="account-settings-card">
            <div className="account-settings-card-header">
              <div>
                <span className="account-section-kicker">
                  SECURITY
                </span>
                <h2>Session security</h2>
                <p>
                  Your current session is protected by the
                  ECLIPSEVEX authentication system.
                </p>
              </div>
            </div>

            <div className="account-security-panel">
              <div className="account-security-icon">
                ✓
              </div>

              <div>
                <strong>Authenticated session</strong>
                <span>
                  You are currently signed in securely.
                </span>
              </div>

              <span className="account-security-active">
                Active
              </span>
            </div>
          </section>

          <section className="account-settings-card account-actions-card">
            <div className="account-settings-card-header">
              <div>
                <span className="account-section-kicker">
                  ACCOUNT
                </span>
                <h2>Account actions</h2>
                <p>
                  Return to your workspace or sign out of this
                  ECLIPSEVEX AI session.
                </p>
              </div>
            </div>

            <div className="account-actions-row">
              <button
                type="button"
                className="account-primary-action"
                onClick={onBackToChat}
              >
                <span>←</span>
                Back to Chat
              </button>

              <button
                type="button"
                className="account-signout-button"
                onClick={handleLogout}
              >
                Sign out
              </button>
            </div>
          </section>

        </div>
      </div>
    </section>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] =
    useState(true);
  const [active, setActive] =
    useState("Home");

  const [currentConversationId, setCurrentConversationId] =
    useState("");

  const handleConversationIdChange = (id) => {
    const conversationId = id || "";
    setCurrentConversationId(conversationId);

    if (!user?.id) return;

    try {
      const key = `eclipsevex_conversation_${user.id}`;

      if (conversationId) {
        localStorage.setItem(key, conversationId);
      } else {
        localStorage.removeItem(key);
      }
    } catch {
      // Ignore localStorage failures.
    }
  };

  useEffect(() => {
    const token = localStorage.getItem(
      "eclipsevex_session"
    );

    if (!token) {
      setCheckingAuth(false);
      return;
    }

    fetch(`${API_BASE}/api/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(
            "Session expired"
          );
        }

        return response.json();
      })
      .then((data) => {
        if (!data.success) {
          throw new Error(
            "Invalid session"
          );
        }

        setUser(data.user);

        try {
          setCurrentConversationId(
            localStorage.getItem(
              `eclipsevex_conversation_${data.user.id}`
            ) || ""
          );
        } catch {
          setCurrentConversationId("");
        }

        localStorage.setItem(
          "eclipsevex_user",
          JSON.stringify(data.user)
        );
      })
      .catch(() => {
        localStorage.removeItem(
          "eclipsevex_session"
        );

        localStorage.removeItem(
          "eclipsevex_user"
        );

        setUser(null);
      })
      .finally(() => {
        setCheckingAuth(false);
      });
  }, []);

  const handleLogout = async () => {
    const token = localStorage.getItem(
      "eclipsevex_session"
    );

    try {
      await fetch(
        `${API_BASE}/api/auth/logout`,
        {
          method: "POST",
          headers: token
            ? {
                Authorization:
                  `Bearer ${token}`,
              }
            : {},
        }
      );
    } catch {
      // Local logout still happens.
    }

    localStorage.removeItem(
      "eclipsevex_session"
    );

    localStorage.removeItem(
      "eclipsevex_user"
    );

    setUser(null);
    setActive("Home");
  };

  if (checkingAuth) {
    return (
      <div className="auth-loading">
        <Logo />
        <h2>ECLIPSEVEX AI</h2>
        <p>Checking your session...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthPage
        onLogin={(loggedInUser) => {
          setUser(loggedInUser);

          try {
            setCurrentConversationId(
              localStorage.getItem(
                `eclipsevex_conversation_${loggedInUser.id}`
              ) || ""
            );
          } catch {
            setCurrentConversationId("");
          }

          setActive("Home");
        }}
      />
    );
  }

  const openPage = (page) => {
    setActive(page);
  };

  const goHome = () => {
    setActive("Home");
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo">
          <Logo />

          <div>
            <div className="logo-name">
              ECLIPSEVEX
            </div>

            <div className="logo-ai">
              AI
            </div>
          </div>
        </div>

        <nav>
          <button
            className={
              active === "Home"
                ? "nav active"
                : "nav"
            }
            onClick={goHome}
          >
            🏠 <span>Home</span>
          </button>

          <button
            className={
              active === "Chat"
                ? "nav active"
                : "nav"
            }
            onClick={() =>
              openPage("Chat")
            }
          >
            💬 <span>Chat</span>
          </button>

          <button
            className="nav"
            onClick={() =>
              openPage("Coding")
            }
          >
            💻 <span>Coding</span>
          </button>

          <button
            className="nav"
            onClick={() =>
              openPage("Image")
            }
          >
            🎨 <span>Image</span>
          </button>

          <button
            className="nav"
            onClick={() =>
              openPage("Video")
            }
          >
            🎬 <span>Video</span>
          </button>

          <button
            className="nav"
            onClick={() =>
              openPage("Files")
            }
          >
            📁 <span>Files</span>
          </button>

          <button
            className={
              active === "History"
                ? "nav active"
                : "nav"
            }
            onClick={() =>
              openPage("History")
            }
          >
            📚 <span>History</span>
          </button>

          <button
            className="nav"
            onClick={() =>
              openPage("Research")
            }
          >
            🔎 <span>Research</span>
          </button>
        </nav>

        <div className="sidebar-account">
          <div className="account-avatar">
            {user.name?.charAt(0)?.toUpperCase() ||
              "E"}
          </div>

          <div className="account-info">
            <strong>{user.name}</strong>
            <small>{user.email}</small>
          </div>
        </div>

        <button
          className="settings"
          onClick={handleLogout}
        >
          🚪 <span>Sign out</span>
        </button>
      </aside>

      <main className="main">
        {active !== "Chat" && (
          <header className="topbar">
            <div className="mobile-logo">
              <Logo />
              <strong>
                ECLIPSEVEX AI
              </strong>
            </div>

            <div className="status">
              <span className="status-dot" />
              AI System Ready
            </div>
          </header>
        )}

        {active === "Home" && (
          <Home
            openPage={openPage}
          />
        )}

        {active === "Chat" && (
          <Chat
            goHome={goHome}
            openPage={openPage}
            handleLogout={handleLogout}
            user={user}
            conversationId={currentConversationId}
            onConversationIdChange={
              handleConversationIdChange
            }
          />
        )}

        {active === "Account Settings" && (
          <AccountSettings
            user={user}
            handleLogout={handleLogout}
            onBackToChat={() => setActive("Chat")}
          />
        )}

        {active === "History" && (
          <History
            user={user}
            currentConversationId={
              currentConversationId
            }
            onOpenConversation={(id) => {
              handleConversationIdChange(id);
              setActive("Chat");
            }}
            onDeleted={() => {
              handleConversationIdChange("");
              setActive("Chat");
            }}
          />
        )}

        {active !== "Home" &&
          active !== "Chat" &&
          active !== "History" && (
            <WorkspacePage
              name={active}
              goHome={goHome}
            />
          )}
      </main>
    </div>
  );
}

export default App;


// ECLIPSE_TOOL_INDICATOR
import { useState as ecUseState, useEffect as ecUseEffect } from "react";

function ecCss() {
  return `
.ec-wrap{--ec-base:#475569;--ec-mute:#94a3b8;--ec-hi:#7c3aed;--ec-bg:rgba(248,250,252,.92);--ec-bd:rgba(148,163,184,.38);--ec-ok:#10b981;--ec-bad:#ef4444}
.dark .ec-wrap{--ec-base:#cbd5e1;--ec-hi:#c4b5fd;--ec-bg:rgba(30,41,59,.72);--ec-bd:rgba(100,116,139,.45)}
.ec-card{position:relative;overflow:hidden;display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:12px;background:var(--ec-bg);border:1px solid var(--ec-bd);box-shadow:0 1px 2px rgba(15,23,42,.06),0 8px 20px -10px rgba(124,58,237,.35);animation:ec-in .3s cubic-bezier(.2,.8,.2,1) both;font-size:12px}
.ec-dot{position:relative;width:8px;height:8px;border-radius:50%;background:linear-gradient(135deg,#6366f1,#a855f7);flex:none}
.ec-dot::after{content:"";position:absolute;inset:-4px;border-radius:50%;border:1.5px solid #8b5cf6;opacity:0;animation:ec-ring 1.6s ease-out infinite}
.ec-shim{background-image:linear-gradient(100deg,var(--ec-base) 35%,var(--ec-hi) 50%,var(--ec-base) 65%);background-size:220% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent;animation:ec-sweep 1.9s linear infinite}
.ec-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-weight:600;letter-spacing:.01em}
.ec-time{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-variant-numeric:tabular-nums;font-size:11px;color:var(--ec-mute);flex:none}
.ec-bar{position:absolute;left:0;bottom:0;height:2px;width:35%;background:linear-gradient(90deg,transparent,#8b5cf6,transparent);animation:ec-bar 1.5s ease-in-out infinite}
.ec-think{display:flex;align-items:center;gap:8px;padding:2px 4px;font-size:12px;animation:ec-in .3s ease both}
.ec-think .ec-dot{width:6px;height:6px;opacity:.8}
.ec-think .ec-shim{animation-duration:2.8s}
.ec-sum{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;padding:3px 10px;border-radius:999px;font-size:11px;color:var(--ec-mute);background:transparent;border:1px solid var(--ec-bd);cursor:pointer}
.ec-chev{display:inline-block;transition:transform .2s ease}
.ec-chev.ec-open{transform:rotate(90deg)}
.ec-list{display:flex;flex-direction:column;padding:2px 10px;border-radius:12px;border:1px solid var(--ec-bd);background:var(--ec-bg);animation:ec-in .22s ease both}
.ec-row{display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px solid var(--ec-bd);font-size:11px;color:var(--ec-base)}
.ec-row:last-child{border-bottom:0}
.ec-row .ec-d{display:inline-block;width:6px;height:6px;border-radius:50%;margin-right:8px;background:var(--ec-ok)}
.ec-row.ec-bad .ec-d{background:var(--ec-bad)}
.ec-detail{display:block;margin:2px 0 0 14px;color:var(--ec-mute);font-size:10.5px;word-break:break-word}
.ec-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}.ec-sub{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;color:var(--ec-mute);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word}.ec-res{color:var(--ec-base);opacity:.85}
@keyframes ec-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes ec-ring{0%{transform:scale(.5);opacity:.7}100%{transform:scale(1.6);opacity:0}}
@keyframes ec-sweep{0%{background-position:120% 0}100%{background-position:-120% 0}}
@keyframes ec-bar{0%{transform:translateX(-100%)}100%{transform:translateX(300%)}}
@media (prefers-reduced-motion:reduce){.ec-card,.ec-think,.ec-list{animation:none}.ec-dot::after,.ec-shim,.ec-bar{animation:none}.ec-shim{-webkit-text-fill-color:currentColor;color:var(--ec-base)}}
`;
}

function ecLabel(a) {
  if (a.tool === "retry" || a.tool === "freellmapi") return a.status || a.tool;
  return a.tool || a.status || "working";
}

// ECLIPSE_TOOL_DETAIL
function ecParse(v) {
  if (v == null) return null;
  if (typeof v === "object") return v;
  try { return JSON.parse(v); } catch (e) { return null; }
}

function ecClip(t, n) {
  const x = String(t == null ? "" : t).replace(/\s+/g, " ").trim();
  return x.length > n ? x.slice(0, n - 1) + "…" : x;
}

function ecPickLine(t, first) {
  const ls = String(t).split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
  if (!ls.length) return "";
  return ecClip(first ? ls[0] : ls[ls.length - 1], 140);
}

function ecArgLine(raw) {
  const o = ecParse(raw);
  if (o && typeof o === "object") {
    const keys = ["query", "q", "search_query", "prompt", "command", "cmd", "code", "path", "file_path", "filename", "url", "text", "input", "name"];
    for (const k of keys) {
      if (typeof o[k] === "string" && o[k].trim()) {
        const v = (k === "path" || k === "file_path" || k === "filename") ? o[k].split("/").slice(-2).join("/") : o[k];
        return ecClip(v, 160);
      }
    }
    for (const k of Object.keys(o)) {
      if (typeof o[k] === "string" && o[k].trim()) return ecClip(o[k], 160);
    }
    return "";
  }
  return typeof raw === "string" ? ecClip(raw, 160) : "";
}

function ecResLine(raw, ok) {
  // ECLIPSE_STEPTIDY
  // ECLIPSE_NOTESTRIP
  if (typeof raw === "string") {
    raw = raw.replace(/\s*\[Note for the assistant:[\s\S]*$/i, "");
    if (!raw.trim()) return "";
    const bm = raw.match(/BUILD (?:SUCCESSFUL|FAILED)[^\n]*/);
    if (bm) return ecClip(bm[0], 140);
  }
  if (typeof raw === "string" && /^\s*\[Note for the assistant/i.test(raw)) return "";
  if (raw == null || raw === "") return "";
  const o = ecParse(raw);
  if (o && typeof o === "object") {
    if (Array.isArray(o)) return o.length + " result" + (o.length === 1 ? "" : "s");
    if (!ok && (o.error || o.message)) return ecClip(o.error || o.message, 140);
    if (Array.isArray(o.results)) return o.results.length + " result" + (o.results.length === 1 ? "" : "s");
    if (typeof o.output === "string" && o.output.trim()) return ecPickLine(o.output, !ok);
    if (typeof o.stdout === "string" && o.stdout.trim()) return ecPickLine(o.stdout, !ok);
    if (typeof o.message === "string" && o.message.trim()) return ecClip(o.message, 140);
  }
  return ecPickLine(typeof raw === "string" ? raw : JSON.stringify(raw), !ok);
}

function ecDeriveSteps(activity, streaming) {
  const steps = [];
  const list = Array.isArray(activity) ? activity : [];
  let lastTs = 0;
  for (const a of list) {
    if (!a) continue;
    const ph = String(a.phase || "");
    const ts = a.timestamp || a.startedAt || 0;
    if (ts > lastTs) lastTs = ts;
    if (ph === "planning" || ph === "thinking") continue;
    if (ph === "completed" || ph === "error") {
      const ok = ph !== "error";
      const args = ecArgLine(a.arguments);
      const res = a.tool === "file_read" ? "" : ecResLine(a.result, ok);
      let idx = -1;
      for (let k = steps.length - 1; k >= 0; k--) {
        if (steps[k].end == null && (!a.tool || steps[k].tool === a.tool)) { idx = k; break; }
      }
      if (idx >= 0) {
        steps[idx].end = ts;
        steps[idx].ok = ok;
        if (args) steps[idx].args = args;
        steps[idx].res = res;
      } else if (a.tool) {
        steps.push({ id: a.id || String(ts) + "-" + steps.length, tool: a.tool, label: ecLabel(a), start: ts, end: ts, ok, args, res });
      }
      continue;
    }
    if (!a.tool && !a.status) continue;
    steps.push({ id: a.id || String(ts) + "-" + steps.length, tool: a.tool || null, label: ecLabel(a), start: ts, end: null, ok: true, args: ecArgLine(a.arguments), res: "" });
  }
  const last = steps[steps.length - 1];
  const live = streaming && last && last.end == null ? last : null;
  const done = [];
  steps.forEach((st, i) => {
    if (st === live) return;
    const next = steps[i + 1];
    const end = st.end != null ? st.end : (next ? next.start : (lastTs || st.start));
    done.push({ ...st, end });
  });
  return { done, live };
}

function EclipseLiveRow({ step }) {
  const [now, setNow] = ecUseState(Date.now());
  ecUseEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(t);
  }, []);
  const secs = step.start ? Math.max(0, (now - step.start) / 1000).toFixed(1) : "0.0";
  return (
    <div className="ec-card">
      <span className="ec-dot" />
      <div className="ec-main">
        <span className="ec-name ec-shim">{step.label}</span>
        {step.args ? <span className="ec-sub">{step.args}</span> : null}
      </div>
      <span className="ec-time">{secs}s</span>
      <span className="ec-bar" />
    </div>
  );
}

function EclipseThinkingRow() {
  return (
    <div className="ec-think">
      <span className="ec-dot" />
      <span className="ec-shim">Thinking</span>
    </div>
  );
}

function EclipseToolIndicator({ activity, streaming, hasText }) {
  const [open, setOpen] = ecUseState(false);
  const { done, live } = ecDeriveSteps(activity, streaming);
  const showThinking = Boolean(streaming) && !live && !hasText;
  if (!done.length && !live && !showThinking) return null;
  return (
    <div className="ec-wrap flex flex-col w-full my-1.5 gap-1.5">
      <style>{ecCss()}</style>
      {done.length > 0 && (
        <button type="button" className="ec-sum" onClick={() => setOpen((v) => !v)}>
          <span>{done.length} step{done.length === 1 ? "" : "s"} done</span>
          <span className={"ec-chev" + (open ? " ec-open" : "")}>›</span>
        </button>
      )}
      {open && done.length > 0 && (
        <div className="ec-list">
          {done.map((st) => (
            <div key={st.id} className={"ec-row" + (st.ok ? "" : " ec-bad")}>
              <span style={{ minWidth: 0 }}>
                <span className="ec-d" />
                <span style={{ fontFamily: "ui-monospace,monospace", fontWeight: 600 }}>{st.label}</span>
                {st.args ? <span className="ec-detail">{st.args}</span> : null}
                {st.res ? <span className="ec-detail ec-res">{"→ " + st.res}</span> : null}
              </span>
              <span className="ec-time">{st.start && st.end ? (Math.max(0, st.end - st.start) / 1000).toFixed(1) : "0.0"}s</span>
            </div>
          ))}
        </div>
      )}
      {live && <EclipseLiveRow key={live.id} step={live} />}
      {showThinking && <EclipseThinkingRow />}
    </div>
  );
}


// ECLIPSE_FILE_CARD
const EC_TEXT_EXT = /\.(md|markdown|txt|json|csv|tsv|log|yml|yaml|toml|ini|xml|html?|css|js|jsx|ts|tsx|py|kt|kts|java|gradle|properties|sh|c|cpp|h|go|rs|sql)$/i;

function ecFilePath(p) {
  let x = String(p || "").trim().replace(/\\/g, "/");
  const m = x.match(/\/projects\/[^/]+\/(.+)$/);
  if (m) x = m[1];
  return x.replace(/^\.\//, "").replace(/^\/+/, "");
}

function ecFilesFrom(activity) {
  const out = [];
  for (const a of Array.isArray(activity) ? activity : []) {
    if (!a || a.tool !== "file_write" || a.phase !== "completed") continue;
    // ECLIPSE_FILE_CARD2
    const o = ecParse(a.arguments);
    let raw = o && typeof o === "object" ? [o.path, o.file_path, o.filepath, o.filename, o.file].find((v) => typeof v === "string" && v) : null;
    if (!raw) {
      const m = String(a.result || "").match(/wrote(?:\s+[\d.,]+\s*\w+)?\s+to\s+(\S+)/i);
      if (m) raw = m[1].replace(/[.,;:'"`)]+$/, "");
    }
    if (!raw) continue;
    const path = ecFilePath(raw);
    if (path && !out.some((f) => f.path === path)) out.push({ path, name: path.split("/").pop() });
  }
  return out;
}

function ecFileCss() {
  return `
.ecf-card{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:12px;border:1px solid rgba(148,163,184,.4);background:rgba(248,250,252,.92);font-size:12px;color:#334155}
.dark .ecf-card{background:rgba(30,41,59,.72);color:#e2e8f0;border-color:rgba(100,116,139,.45)}
.ecf-ico{flex:none;font-size:16px}
.ecf-main{flex:1;min-width:0;display:flex;flex-direction:column}
.ecf-name{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ecf-path{font-family:ui-monospace,Menlo,monospace;font-size:10.5px;opacity:.6;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ecf-btn{flex:none;padding:5px 11px;border-radius:999px;border:1px solid rgba(124,58,237,.5);background:transparent;color:#7c3aed;font-size:11px;font-weight:600;cursor:pointer}
.dark .ecf-btn{color:#c4b5fd;border-color:rgba(196,181,253,.5)}
.ecf-btn[disabled]{opacity:.4;cursor:default}
.ecf-over{position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,.55);display:flex;align-items:flex-end;justify-content:center}
.ecf-sheet{width:100%;max-width:860px;height:88%;display:flex;flex-direction:column;background:#fff;color:#0f172a;border-radius:16px 16px 0 0;overflow:hidden}
.dark .ecf-sheet{background:#0f172a;color:#e2e8f0}
.ecf-head{display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid rgba(148,163,184,.35)}
.ecf-title{flex:1;min-width:0;font-weight:600;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ecf-body{flex:1;overflow:auto;padding:14px;font-size:13px;-webkit-overflow-scrolling:touch}
.ecf-pre{margin:0;white-space:pre-wrap;word-break:break-word;font-family:ui-monospace,Menlo,monospace;font-size:12px;line-height:1.5}
`;
}

// ECLIPSE_SHEET
const EC_SHEET_CSS = `
.ecf-over{position:fixed!important;inset:0!important;display:flex!important;align-items:flex-end!important;justify-content:center!important;background:rgba(0,0,0,.55)!important;z-index:9999!important}
.ecf-sheet{width:100%!important;max-width:720px!important;max-height:80dvh!important;display:flex!important;flex-direction:column!important;border-radius:20px 20px 0 0!important;animation:ecfUp .26s ease-out;padding-bottom:env(safe-area-inset-bottom)}
.ecf-body{overflow:auto!important;flex:1 1 auto!important;min-height:0}
.ecf-grab{width:44px;height:5px;border-radius:3px;background:rgba(128,128,128,.55);margin:8px auto 4px;flex:none;touch-action:none}
.ecf-grabzone{padding:6px 0;flex:none;touch-action:none}
@keyframes ecfUp{from{transform:translateY(100%)}to{transform:translateY(0)}}
`;

function EclipseFileCards({ activity, projectId, token }) {
  const [viewer, setViewer] = ecUseState(null);
  const files = ecFilesFrom(activity);
  if (!files.length) return null;
  const apiBase = typeof API_BASE !== "undefined" ? API_BASE : "";

  const load = async (f) => {
    const r = await fetch(apiBase + "/api/projects/" + encodeURIComponent(projectId) + "/file?path=" + encodeURIComponent(f.path), {
      headers: token ? { Authorization: "Bearer " + token } : {},
    });
    const d = await r.json();
    if (!d || !d.success) throw new Error((d && d.error) || "Could not read the file");
    return String(d.content == null ? "" : d.content);
  };

  const open = async (f) => {
    setViewer({ f, text: "", busy: true, err: "" });
    try {
      const text = await load(f);
      setViewer({ f, text, busy: false, err: "" });
    } catch (e) {
      setViewer({ f, text: "", busy: false, err: String((e && e.message) || e) });
    }
  };

  const download = async (f) => {
    try {
      const text = viewer && viewer.f.path === f.path && !viewer.err ? viewer.text : await load(f);
      const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = f.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch (e) {
      setViewer({ f, text: "", busy: false, err: String((e && e.message) || e) });
    }
  };

  const canText = (f) => EC_TEXT_EXT.test(f.name);
  const usable = Boolean(projectId);

  return (
    <div className="flex flex-col w-full my-1.5 gap-1.5">
      <style>{ecFileCss()}</style>
      <style>{EC_SHEET_CSS}</style>
      {files.map((f) => (
        <div key={f.path} className="ecf-card">
          <span className="ecf-ico">📄</span>
          <div className="ecf-main">
            <span className="ecf-name">{f.name}</span>
            <span className="ecf-path">{f.path}</span>
          </div>
          <button type="button" className="ecf-btn" disabled={!usable || !canText(f)} onClick={() => open(f)}>Open</button>
          <button type="button" className="ecf-btn" disabled={!usable || !canText(f)} onClick={() => download(f)}>Download</button>
        </div>
      ))}
      {viewer && (
        <div className="ecf-over" onClick={() => setViewer(null)}>
          <div className="ecf-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="ecf-grabzone" onTouchStart={(e) => { e.currentTarget.dataset.y = String(e.touches[0].clientY); }} onTouchEnd={(e) => { if (e.changedTouches[0].clientY - Number(e.currentTarget.dataset.y || 0) > 60) setViewer(null); }} onClick={() => setViewer(null)}><div className="ecf-grab" /></div>
            <div className="ecf-head">
              <span className="ecf-title">{viewer.f.path}</span>
              <button type="button" className="ecf-btn" onClick={() => { try { navigator.clipboard.writeText(viewer.text || ""); } catch (e) {} }}>Copy</button>
              <button type="button" className="ecf-btn" onClick={() => download(viewer.f)}>Download</button>
              <button type="button" className="ecf-btn" onClick={() => setViewer(null)}>Close</button>
            </div>
            <div className="ecf-body">
              {viewer.busy ? "Loading…" : viewer.err ? ("Could not open: " + viewer.err) : /\.(md|markdown)$/i.test(viewer.f.name) ? (
                <MarkdownRenderer text={viewer.text} streaming={false} />
              ) : (
                <pre className="ecf-pre">{viewer.text}</pre>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
