import React from 'react';

export default function EclipseToolStream({ steps }) {
  // Graceful fallback guards to prevent any runtime white-screen crashes
  const safeSteps = Array.isArray(steps) ? steps : (steps ? [steps] : []);
  if (safeSteps.length === 0) return null;

  return (
    <div className="flex flex-col gap-1.5 my-3 py-2 px-3.5 rounded-2xl bg-slate-900/90 dark:bg-[#0F1117]/90 border border-indigo-500/30 backdrop-blur-md shadow-lg text-xs font-mono max-w-lg">
      <div className="flex items-center justify-between pb-1.5 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
          </span>
          <span className="font-bold text-indigo-400 uppercase tracking-wider text-[10px]">ECLIPSEVEX Agent Telemetry</span>
        </div>
        <span className="text-[10px] text-slate-400">{safeSteps.length} operation(s)</span>
      </div>
      <div className="flex flex-col gap-1.5 pt-1">
        {safeSteps.map((st, idx) => {
          const label = typeof st === 'string' ? st : (st?.text || st?.name || st?.status || "Processing tool call...");
          const isDone = typeof st === 'object' && (st.status === "completed" || st.done || st.completed);
          return (
            <div key={idx} className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-slate-800/60 dark:bg-slate-900/80 border border-slate-700/50 text-[11px]">
              <div className="flex items-center gap-2 truncate">
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isDone ? "bg-emerald-400" : "bg-amber-400 animate-pulse"}`}></span>
                <span className="text-slate-200 truncate">{label}</span>
              </div>
              <span className={`text-[9px] px-1.5 py-0.5 rounded font-semibold shrink-0 ${isDone ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-400"}`}>
                {isDone ? "SUCCESS" : "RUNNING"}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
