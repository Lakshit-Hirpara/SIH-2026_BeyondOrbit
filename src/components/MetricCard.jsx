import React from 'react';
import { HelpCircle, CheckCircle, AlertTriangle } from 'lucide-react';

export default function MetricCard({
  title,
  value,
  unit = '',
  formula,
  interpretation,
  status = 'verified', // 'verified', 'flagged', 'neutral', 'na'
  naReason,
  benchmark
}) {
  const isNA = status === 'na' || value === null || value === undefined;

  return (
    <div className="bg-space-950 border border-space-800 rounded-xl p-4 shadow-lg hover:border-space-700 transition-all flex flex-col justify-between group">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-xs font-mono font-medium text-slate-400 group-hover:text-slate-300 transition-colors">
            {title}
          </span>
          {isNA ? (
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-space-850 text-slate-400 border border-space-800">
              N/A (Multi-Band)
            </span>
          ) : status === 'verified' ? (
            <span className="flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded bg-signal-green/10 text-signal-green border border-signal-green/30">
              <CheckCircle className="w-2.5 h-2.5" /> Nominal
            </span>
          ) : status === 'flagged' ? (
            <span className="flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded bg-flagged-amber/10 text-flagged-amber border border-flagged-amber/30">
              <AlertTriangle className="w-2.5 h-2.5" /> Flagged
            </span>
          ) : null}
        </div>

        {/* Value */}
        <div className="flex items-baseline gap-1 my-1">
          {isNA ? (
            <span className="text-xl font-bold font-mono text-slate-500">—</span>
          ) : (
            <>
              <span className="text-2xl font-bold font-mono tracking-tight text-white group-hover:text-signal-cyan transition-colors">
                {typeof value === 'number' ? value.toLocaleString() : value}
              </span>
              {unit && <span className="text-xs font-mono text-slate-400">{unit}</span>}
            </>
          )}
        </div>

        {/* NA explanation or Benchmark */}
        {isNA ? (
          <p className="text-[11px] text-slate-400 italic mt-1 leading-tight">
            {naReason || 'Requires 4-band MSI reference (B02/B03/B04/B08).'}
          </p>
        ) : benchmark ? (
          <p className="text-[11px] font-mono text-slate-400 mt-1">
            Ref Benchmark: <span className="text-slate-300 font-semibold">{benchmark}</span>
          </p>
        ) : null}
      </div>

      {/* Footer / Formula info */}
      <div className="mt-3 pt-2.5 border-t border-space-850 flex items-center justify-between text-[10px] text-slate-400 font-mono">
        <span className="truncate pr-1">{formula}</span>
        {interpretation && (
          <span className="text-slate-400 text-right shrink-0">{interpretation}</span>
        )}
      </div>
    </div>
  );
}
