import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  Orbit, 
  Cpu, 
  GitCommit, 
  BarChart3, 
  Layers, 
  ShieldCheck, 
  Info, 
  Terminal,
  Activity
} from 'lucide-react';

export default function Navbar() {
  const { 
    activePage, 
    setActivePage, 
    sessionPixelsEnhanced,
    pipelineState
  } = useApp();

  const navItems = [
    { id: 'home', label: 'Home', icon: Orbit },
    { id: 'console', label: 'Try It / Console', icon: Terminal },
    { id: 'pipeline', label: 'Pipeline', icon: GitCommit },
    { id: 'metrics', label: 'Confidence & Metrics', icon: BarChart3 },
    { id: 'tech', label: 'Technology', icon: Cpu },
    { id: 'applications', label: 'Applications', icon: Layers },
    { id: 'governance', label: 'Data Governance', icon: ShieldCheck },
    { id: 'about', label: 'About', icon: Info },
  ];

  return (
    <header className="sticky top-0 z-50 bg-space-950/90 backdrop-blur-md border-b border-space-800">
      {/* Top telemetry ticker */}
      <div className="bg-space-900/90 border-b border-space-850 px-4 py-1 text-[11px] font-mono flex items-center justify-between text-slate-400">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 text-signal-cyan">
            <span className="w-1.5 h-1.5 rounded-full bg-signal-cyan animate-ping"></span>
            MISSION: BEYOND ORBIT
          </span>
          <span className="hidden sm:inline text-slate-500">|</span>
          <span className="hidden sm:inline">PS 26142 (NTRO) · SPACE TECH</span>
          <span className="hidden md:inline text-slate-500">|</span>
          <span className="hidden md:inline">ORBIT: SUN-SYNC 786KM · SENTINEL-2 MSI</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400">PIXELS ENHANCED:</span>
            <span className="text-signal-green font-semibold tracking-wider">
              {sessionPixelsEnhanced.toLocaleString()} px
            </span>
          </div>

          <div className="flex items-center gap-1.5 pl-2 border-l border-space-800">
            <span className={`w-2 h-2 rounded-full ${
              pipelineState.status === 'running' 
                ? 'bg-flagged-amber animate-pulse' 
                : 'bg-signal-green'
            }`}></span>
            <span className="text-[10px] uppercase font-bold text-slate-300">
              {pipelineState.status === 'running' ? 'PROCESSING' : 'NOMINAL'}
            </span>
          </div>
        </div>
      </div>

      {/* Main navigation bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & wordmark */}
          <div 
            onClick={() => setActivePage('home')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="relative w-9 h-9 rounded-lg bg-gradient-to-br from-signal-cyan/20 to-space-800 border border-signal-cyan/40 flex items-center justify-center shadow-lg shadow-signal-cyan/10 group-hover:border-signal-cyan transition-colors">
              <Orbit className="w-5 h-5 text-signal-cyan group-hover:rotate-45 transition-transform duration-500" />
              <div className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-signal-green animate-pulse"></div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold tracking-tight text-white font-sans">
                  BEYOND <span className="text-transparent bg-clip-text bg-gradient-to-r from-signal-cyan to-signal-green">ORBIT</span>
                </span>
                <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-signal-cyan/10 border border-signal-cyan/30 text-signal-cyan font-mono font-medium">
                  v2.5 BETA
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono tracking-tight -mt-0.5">
                Satellite Super-Resolution & Confidence Mapping
              </p>
            </div>
          </div>

          {/* Navigation tabs */}
          <nav className="hidden lg:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActivePage(item.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-signal-cyan/10 text-signal-cyan border border-signal-cyan/30 shadow-sm shadow-signal-cyan/10'
                      : 'text-slate-300 hover:text-white hover:bg-space-850 border border-transparent'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-signal-cyan' : 'text-slate-400'}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Quick Action Button */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActivePage('console')}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-signal-cyan to-signal-green text-space-950 shadow-md shadow-signal-cyan/20 hover:shadow-signal-cyan/40 hover:brightness-110 transition-all active:scale-95"
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Launch Console</span>
            </button>
          </div>
        </div>

        {/* Mobile/Compact navigation bar */}
        <div className="lg:hidden flex items-center overflow-x-auto py-2 space-x-2 border-t border-space-850 scrollbar-none">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs whitespace-nowrap font-medium transition-colors ${
                  isActive
                    ? 'bg-signal-cyan/20 text-signal-cyan border border-signal-cyan/40'
                    : 'text-slate-400 hover:text-white bg-space-900 border border-space-800'
                }`}
              >
                <Icon className="w-3 h-3" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
