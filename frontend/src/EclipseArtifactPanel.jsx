import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./EclipseArtifactPanel.css";

const REPORTER =
  "<script>(function(){function r(m){try{parent.postMessage({__eclipseArtifactError:String(m).slice(0,140)},'*')}catch(e){}}" +
  "window.addEventListener('error',function(e){r(e.message||'Script error')});" +
  "window.addEventListener('unhandledrejection',function(e){r((e.reason&&e.reason.message)||e.reason||'Unhandled rejection')});})();</script>";

function withReporter(doc) {
  if (/<head[^>]*>/i.test(doc)) return doc.replace(/<head[^>]*>/i, (m) => m + REPORTER);
  return REPORTER + doc;
}

const ICONS = {
  refresh: "M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5",
  expand: "M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7",
  shrink: "M20 10h-6V4M4 14h6v6M14 10l7-7M3 21l7-7",
  copy: "M9 9h10v10H9zM5 15V5h10",
  check: "M5 12.5l4.5 4.5L19 7.5",
  download: "M12 4v11M7.5 11 12 15.5 16.5 11M5 20h14",
  close: "M6 6l12 12M18 6 6 18",
};

function ArtIcon({ name }) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

export default function EclipseArtifactPanel({ artifact, srcDoc }) {
  const rootRef = useRef(null);
  const frameRef = useRef(null);
  const [tab, setTab] = useState("preview");
  const [expanded, setExpanded] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const doc = useMemo(() => withReporter(srcDoc || ""), [srcDoc]);
  const sizeKb = useMemo(
    () => Math.max(1, Math.round(new Blob([artifact.html || ""]).size / 1024)),
    [artifact.html]
  );

  useEffect(() => { setError(""); }, [doc, reloadKey]);

  useEffect(() => {
    const onMessage = (event) => {
      const frame = frameRef.current;
      if (!frame || event.source !== frame.contentWindow) return;
      const msg = event.data && event.data.__eclipseArtifactError;
      if (typeof msg === "string") setError(msg.slice(0, 140));
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    const onFs = () => setExpanded(document.fullscreenElement === rootRef.current);
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  useEffect(() => {
    if (!expanded) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape" && !document.fullscreenElement) setExpanded(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [expanded]);

  const toggleExpand = () => {
    const el = rootRef.current;
    if (document.fullscreenElement) { document.exitFullscreen?.(); return; }
    if (expanded) { setExpanded(false); return; }
    if (el && el.requestFullscreen) {
      el.requestFullscreen().catch(() => setExpanded(true));
    } else {
      setExpanded(true);
    }
  };

  const copyCode = useCallback(async () => {
    const text = artifact.html || "";
    let ok = true;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      try {
        const t = document.createElement("textarea");
        t.value = text; t.style.position = "fixed"; t.style.opacity = "0";
        document.body.appendChild(t); t.select();
        ok = document.execCommand("copy");
        document.body.removeChild(t);
      } catch { ok = false; }
    }
    if (ok) { setCopied(true); setTimeout(() => setCopied(false), 1500); }
  }, [artifact.html]);

  const download = () => {
    const name = (artifact.title || "artifact").toLowerCase()
      .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "artifact";
    const url = URL.createObjectURL(new Blob([artifact.html || ""], { type: "text/html" }));
    const a = document.createElement("a");
    a.href = url; a.download = `${name}.html`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <section ref={rootRef} className={`ex-art${expanded ? " is-expanded" : ""}`} aria-label={artifact.title}>
      <header className="ex-art-head">
        <span className="ex-art-dot" aria-hidden="true" />
        <div className="ex-art-title">
          <strong>{artifact.title}</strong>
          <span>Live preview · {sizeKb} KB · network blocked</span>
        </div>
        <div className="ex-art-tabs" role="tablist">
          <button type="button" role="tab" className="ex-art-tab" aria-selected={tab === "preview"} onClick={() => setTab("preview")}>Preview</button>
          <button type="button" role="tab" className="ex-art-tab" aria-selected={tab === "code"} onClick={() => setTab("code")}>Code</button>
        </div>
        <div className="ex-art-actions">
          <button type="button" className="ex-art-btn" title="Reload" aria-label="Reload preview" onClick={() => setReloadKey((v) => v + 1)}><ArtIcon name="refresh" /></button>
          <button type="button" className="ex-art-btn" title="Copy code" aria-label="Copy code" onClick={copyCode}><ArtIcon name={copied ? "check" : "copy"} /></button>
          <button type="button" className="ex-art-btn" title="Download HTML" aria-label="Download HTML" onClick={download}><ArtIcon name="download" /></button>
          <button type="button" className="ex-art-btn" title={expanded ? "Exit full screen" : "Full screen"} aria-label="Toggle full screen" onClick={toggleExpand}><ArtIcon name={expanded ? "shrink" : "expand"} /></button>
        </div>
      </header>
      {error && (
        <div className="ex-art-error" role="status">
          <span>JS error: {error}</span>
          <button type="button" aria-label="Dismiss" onClick={() => setError("")}><ArtIcon name="close" /></button>
        </div>
      )}
      <div className="ex-art-body">
        <iframe
          key={reloadKey}
          ref={frameRef}
          className={`ex-art-frame${tab === "preview" ? "" : " is-hidden"}`}
          title={artifact.title}
          srcDoc={doc}
          sandbox="allow-scripts"
          referrerPolicy="no-referrer"
        />
        <pre className={`ex-art-code${tab === "code" ? "" : " is-hidden"}`}><code>{artifact.html}</code></pre>
      </div>
    </section>
  );
}
