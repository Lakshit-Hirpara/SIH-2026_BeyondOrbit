import React from 'react';
import { useApp } from '../context/AppContext';
import { Orbit, Shield, Cpu, ExternalLink, Heart } from 'lucide-react';

export default function Footer() {
  const { setActivePage } = useApp();

  return (
    <footer className="bg-space-950 border-t border-space-850 mt-20 relative z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand and Mission */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2">
              <Orbit className="w-5 h-5 text-signal-cyan" />
              <span className="text-base font-bold text-white tracking-wide">
                BEYOND <span className="text-signal-cyan">ORBIT</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Deep-Learning Satellite Super-Resolution Mapping Platform turning 10m Sentinel-2 imagery into ~2.5m enhanced imagery with a first-class uncertainty/confidence layer.
            </p>
            <div className="pt-2 text-[11px] font-mono text-signal-cyan/80 bg-space-900 border border-space-800 p-2.5 rounded-lg">
              <div>TAGLINE: "See the ground your satellite couldn't."</div>
              <div className="text-slate-400 mt-1">SIH PS 26142 · Space Technology Theme</div>
            </div>
          </div>

          {/* Quick Nav */}
          <div>
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-4 font-mono">
              Mission Console
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => setActivePage('home')} className="text-slate-400 hover:text-signal-cyan transition-colors">
                  Overview & Split-Slider
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('console')} className="text-slate-400 hover:text-signal-cyan transition-colors">
                  Try It / Upload Console
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('pipeline')} className="text-slate-400 hover:text-signal-cyan transition-colors">
                  End-to-End Pipeline
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('metrics')} className="text-slate-400 hover:text-signal-cyan transition-colors">
                  Confidence & Metrics Dashboard
                </button>
              </li>
            </ul>
          </div>

          {/* Technical Architecture */}
          <div>
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-4 font-mono">
              Architecture & Data
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => setActivePage('tech')} className="text-slate-400 hover:text-signal-cyan transition-colors">
                  Candidate Architectures & Patch Math
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('applications')} className="text-slate-400 hover:text-signal-cyan transition-colors">
                  Operational Defense & Civilian Use Cases
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('governance')} className="text-slate-400 hover:text-signal-cyan transition-colors">
                  Data Governance & AOI Privacy
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('about')} className="text-slate-400 hover:text-signal-cyan transition-colors">
                  NTRO Problem Statement & Team
                </button>
              </li>
            </ul>
          </div>

          {/* Governance & Confidence Legend */}
          <div>
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-4 font-mono">
              Confidence Key Legend
            </h4>
            <div className="space-y-3 bg-space-900 border border-space-800 p-3.5 rounded-lg text-xs">
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full bg-signal-cyan shadow-sm shadow-signal-cyan/50"></span>
                <span className="text-slate-300 font-medium">Confident / Verified</span>
                <span className="text-[10px] text-slate-400 ml-auto font-mono">&gt;0.80</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full bg-flagged-amber shadow-sm shadow-flagged-amber/50"></span>
                <span className="text-slate-300 font-medium">Uncertain / Interpolated</span>
                <span className="text-[10px] text-slate-400 ml-auto font-mono">&lt;0.40</span>
              </div>
              <p className="text-[10px] text-slate-400 leading-tight pt-1 border-t border-space-800">
                Overlay computed from original edge density vs post-enhancement contrast gradient.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-space-850 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <div className="flex items-center gap-2">
            <span>Team Beyond Orbit · SIH PS 26142 · NTRO</span>
          </div>
          <div className="flex items-center gap-4 text-[11px] font-mono">
            <span>Copernicus Sentinel-2 Open Data</span>
            <span>•</span>
            <span className="text-signal-green">Client-Side Canvas Engine Active</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
