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

function Icon({ name, size = 20 }) {
  const icons = {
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

  const code = String(children ?? "").replace(/\n$/, "");
  const match = /language-([^\s]+)/.exec(className || "");
  const isBlock = Boolean(match);

  if (!isBlock) {
    return (
      <code className="message-inline-code">
        {children}
      </code>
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

        <button onClick={copyCode} type="button">
          {copied ? "Copied" : "Copy"}
        </button>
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

function MarkdownRenderer({ text, streaming = false }) {
  return (
    <ReactMarkdown
      components={{
        code({ className, children }) {
          const match = /language-([^\\s]+)/.exec(className || "");
          const language = match?.[1]?.toLowerCase();
          const chart = String(children ?? "").replace(/\\n$/, "");

          // Wait for the assistant to finish before rendering a diagram.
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
            fileName: item.fileName || null,
          }));

        setMessages(restoredMessages);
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

  const sendMessage = async () => {
    const text = message.trim();
    const file = selectedFile;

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
      text: text || `Analyze this file: ${file.name}`,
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
      formData.append("file", file);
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
        status: "Thinking through your request…",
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

    activityLog = [
      ...activityLog,
      {
        id: `${Date.now()}-${Math.random()}`,
        phase: succeeded ? "completed" : "error",
        status:
          event.status ||
          (succeeded
            ? "✓ Completed"
            : "✕ Failed"),
        tool: event.tool || null,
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
            ☰
          </button>

          {dashboardMenuOpen && (
            <div className="chat-dashboard-dropdown">
              <button
                onClick={() => {
                  goHome();
                  setDashboardMenuOpen(false);
                }}
              >
                <span>⌂</span>
                <span>Home</span>
              </button>

              <button
                onClick={() => {
                  openPage("Chat");
                  setDashboardMenuOpen(false);
                }}
              >
                <span>◉</span>
                <span>Chat</span>
              </button>

              <button
                onClick={() => {
                  setHistoryPanelOpen(true);
                  setDashboardMenuOpen(false);
                }}
              >
                <span>↶</span>
                <span>History</span>
              </button>

              <button
                onClick={() => {
                  openPage("Coding");
                  setDashboardMenuOpen(false);
                }}
              >
                <span>&lt;/&gt;</span>
                <span>Coding</span>
              </button>

              <button
                onClick={() => {
                  openPage("Image");
                  setDashboardMenuOpen(false);
                }}
              >
                <span>▧</span>
                <span>Image</span>
              </button>

              <button
                onClick={() => {
                  openPage("Video");
                  setDashboardMenuOpen(false);
                }}
              >
                <span>▶</span>
                <span>Video</span>
              </button>

              <button
                onClick={() => {
                  openPage("Files");
                  setDashboardMenuOpen(false);
                }}
              >
                <span>□</span>
                <span>Files</span>
              </button>

              <button
                onClick={() => {
                  openPage("Research");
                  setDashboardMenuOpen(false);
                }}
              >
                <span>⌕</span>
                <span>Research</span>
              </button>

              <button
                onClick={() => {
                  openPage("Account Settings");
                  setDashboardMenuOpen(false);
                }}
              >
                <span>⚙</span>
                <span>Account Settings</span>
              </button>

              <div className="chat-dashboard-divider" />

              <button
                onClick={() => {
                  newChat();
                  setDashboardMenuOpen(false);
                }}
              >
                <span>＋</span>
                <span>New Chat</span>
              </button>

              <button
                className="chat-dashboard-logout"
                onClick={() => {
                  setDashboardMenuOpen(false);
                  handleLogout();
                }}
              >
                <span>↪</span>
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

                  {item.role === "user" && item.attachment && (
                    <div className="message-attachment">
                      {item.attachment.previewUrl &&
                      item.attachment.type.startsWith("image/") ? (
                        <img
                          src={item.attachment.previewUrl}
                          alt={item.attachment.name}
                          className="message-attachment-image"
                        />
                      ) : (
                        <div className="message-attachment-file">
                          <span className="message-attachment-icon">
                            📎
                          </span>
                          <div>
                            <strong>{item.attachment.name}</strong>
                            <small>
                              {item.attachment.type || "File"} ·{" "}
                              {Math.max(
                                1,
                                Math.round(item.attachment.size / 1024)
                              )} KB
                            </small>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  {item.role === "assistant" &&
                    item.activity?.length > 0 && (
                    <div className="agent-workflow">
                      {item.activity.map((activity, index) => {
                        const isLast =
                          index === item.activity.length - 1;

                        return (
                          <div
                            className={`agent-workflow-line agent-workflow-${activity.phase || "agent"}${isLast && item.streaming ? " agent-workflow-active" : ""}`}
                            key={`${activity.timestamp || index}-${index}`}
                          >
                            <span className="agent-workflow-marker" />
                            <span className="agent-workflow-text">
                              {activity.status}
                              {activity.tool &&
                              activity.status?.toLowerCase().indexOf(activity.tool.toLowerCase()) === -1
                                ? ` · ${activity.tool}`
                                : ""}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}


                  <div className="message-text">
                    {item.role === "assistant" ? (
                      <MarkdownRenderer text={item.text} streaming={Boolean(item.streaming)} />
                    ) : (
                      item.text
                    )}
                  </div>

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

            {loading && (
              <div className="message-row assistant-row">
                <div className="message-bubble assistant-bubble">
                  <div className="message-text">
                    <span className="typing">
                      <i />
                      <i />
                      <i />
                    </span>
                  </div>
                </div>
              </div>
            )}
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


        <div className={`composer${selectedFile || message.length > LARGE_TEXT_THRESHOLD ? " composer-expanded" : ""}`}>
          {selectedFile && (
            <button
              type="button"
              className="composer-micro-preview"
              onClick={() => setAttachmentPreviewOpen(true)}
              title="Open preview"
              aria-label="Open attachment preview"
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
                   "TXT"}
                </span>
              )}
            </button>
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
              </button>
            )}

          {(selectedFile || message.length > LARGE_TEXT_THRESHOLD) && (
            <button
              type="button"
              className="composer-micro-remove"
              onClick={() => {
                if (selectedFile) {
                  setSelectedFile(null);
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
            type="file"
            accept="image/*,.pdf,.doc,.docx,.csv,.txt"
            style={{ display: "none" }}
            onChange={(event) => {
              const file = event.target.files?.[0];

              if (file) {
                setSelectedFile(file);
              }

              event.target.value = "";
            }}
          />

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
            value={message}
            rows="1"
            onChange={(event) => {
              const value = event.target.value;
              setMessage(value);

              const textarea = event.target;
              textarea.style.height = "auto";
              textarea.style.height = `${Math.min(
                textarea.scrollHeight,
                260
              )}px`;
              textarea.style.overflowY =
                textarea.scrollHeight > 260
                  ? "auto"
                  : "hidden";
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

  if (!isCoding) {
    const descriptions = {
      Image: "Create and manage AI image generation workflows.",
      Video: "Create and manage AI video generation workflows.",
      Files: "Upload and analyze documents and files.",
      Research: "Research topics and organize useful information.",
    };

    return (
      <section className="coming-soon">
        <div className="orb">
          <Icon name="sparkles" size={30} />
        </div>
        <h1>{name}</h1>
        <p>
          {descriptions[name] ||
            `${name} workspace is being built for ECLIPSEVEX AI.`}
        </p>
        <button className="start-button" onClick={goHome}>
          ← Back to Home
        </button>
      </section>
    );
  }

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
