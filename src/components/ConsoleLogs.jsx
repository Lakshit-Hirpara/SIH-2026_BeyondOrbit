import React, { useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Terminal, Download, Trash2, CheckCircle2 } from 'lucide-react';

export default function ConsoleLogs({ maxHeight = 'h-48' }) {
  const { logs, addLog, pipelineState } = useApp();
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const getLevelBadge = (level) => {
    switch (level) {
      case 'SUCCESS':
        return <span className="text-signal-green font-bold">[SUCCESS]</span>;
      case 'ERROR':
        return <span className="text-flagged-red font-bold">[ERROR]</span>;
      case 'WARN':
        return <span className="text-flagged-amber font-bold">[WARN]</span>;
      case 'METRICS':
        return <span className="text-signal-cyan font-bold">[METRIC]</span>;
      case 'INFER':
        return <span className="text-sky-400 font-bold">[INFER]</span>;
      case 'TILING':
        return <span className="text-indigo-400 font-bold">[TILE]</span>;
      case 'PREPROC':
        return <span className="text-teal-400 font-bold">[PREPROC]</span>;
      default:
        return <span className="text-slate-400 font-bold">[{level}]</span>;
    }
  };

  const exportLogs = () => {
    const text = logs.map(l => `[${l.timestamp}] [${l.level}] ${l.message}`).join('\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `beyond_orbit_telemetry_${Date.now()}.log`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-space-950 border border-space-800 rounded-xl overflow-hidden shadow-xl flex flex-col font-mono text-xs">
      {/* Console Header */}
      <div className="bg-space-900 px-3.5 py-2 border-b border-space-800 flex items-center justify-between text-slate-300">
        <div className="flex items-center gap-2">
          <Terminal className="w-3.5 h-3.5 text-signal-cyan" />
          <span className="font-semibold text-slate-200">Mission Telemetry & Processing Console</span>
          <span className="w-1.5 h-1.5 rounded-full bg-signal-cyan animate-pulse"></span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] text-slate-400 hidden sm:inline">
            Status: {pipelineState.status}
          </span>
          <button
            onClick={exportLogs}
            className="p-1 hover:bg-space-800 rounded text-slate-400 hover:text-white transition-colors"
            title="Export session logs to file"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Terminal log feed */}
      <div
        ref={scrollRef}
        className={`${maxHeight} p-3 overflow-y-auto space-y-1.5 text-slate-300 font-mono text-[11px] leading-relaxed scrollbar-thin`}
      >
        {logs.map((log, idx) => (
          <div key={idx} className="flex items-start gap-2 hover:bg-space-900/50 px-1 py-0.5 rounded transition-colors">
            <span className="text-slate-400 shrink-0 select-none">
              [{log.timestamp}]
            </span>
            <span className="shrink-0">{getLevelBadge(log.level)}</span>
            <span className="text-slate-200 break-all">{log.message}</span>
          </div>
        ))}

        {pipelineState.status === 'running' && (
          <div className="flex items-center gap-2 text-signal-cyan animate-pulse pt-1">
            <span className="w-2 h-2 rounded-full bg-signal-cyan"></span>
            <span>{pipelineState.activeLog}</span>
          </div>
        )}
      </div>
    </div>
  );
}
