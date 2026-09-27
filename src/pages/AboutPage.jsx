import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  Info, 
  Orbit, 
  Award, 
  Building, 
  CheckCircle2, 
  Users, 
  Compass, 
  ArrowRight,
  ShieldCheck,
  Calendar
} from 'lucide-react';

export default function AboutPage() {
  const { setActivePage } = useApp();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Title */}
      <div className="border-b border-space-850 pb-6">
        <div className="flex items-center gap-2 text-xs font-mono text-signal-cyan mb-1">
          <Info className="w-4 h-4" />
          <span>PROJECT METADATA & COMPETITION SUBMISSION</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-sans tracking-tight">
          About Project Beyond Orbit
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Smart India Hackathon (SIH) — National Technical Research Organisation (NTRO).
        </p>
      </div>

      {/* 1. VERBATIM PROBLEM STATEMENT CARD */}
      <section className="bg-space-950 border border-space-800 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden font-mono text-xs space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-space-850">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-signal-cyan" />
            <span className="font-bold text-white uppercase tracking-wider">
              Smart India Hackathon Problem Statement 26142 (Verbatim)
            </span>
          </div>
          <span className="text-[10px] text-signal-cyan bg-signal-cyan/10 border border-signal-cyan/30 px-2 py-0.5 rounded">
            Verified Record
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-slate-300">
          <div className="bg-space-900 border border-space-800 p-3.5 rounded-xl">
            <div className="text-[10px] text-slate-400 uppercase">PROBLEM STATEMENT ID</div>
            <div className="text-sm font-bold text-white mt-0.5">SIH PS 26142</div>
          </div>
          <div className="bg-space-900 border border-space-800 p-3.5 rounded-xl">
            <div className="text-[10px] text-slate-400 uppercase">ORGANIZATION</div>
            <div className="text-sm font-bold text-signal-cyan mt-0.5">NTRO</div>
            <div className="text-[10px] text-slate-400 truncate">National Technical Research Organisation</div>
          </div>
          <div className="bg-space-900 border border-space-800 p-3.5 rounded-xl">
            <div className="text-[10px] text-slate-400 uppercase">CATEGORY</div>
            <div className="text-sm font-bold text-white mt-0.5">Software</div>
          </div>
          <div className="bg-space-900 border border-space-800 p-3.5 rounded-xl">
            <div className="text-[10px] text-slate-400 uppercase">THEME</div>
            <div className="text-sm font-bold text-signal-green mt-0.5">Space Technology</div>
          </div>
        </div>

        <div className="bg-space-900 border-l-4 border-signal-cyan p-4 rounded-r-xl space-y-1.5 font-sans">
          <div className="font-mono text-xs font-bold text-signal-cyan uppercase tracking-wide">
            Problem Statement Scope:
          </div>
          <p className="text-xs text-slate-200 leading-relaxed">
            "Development of Deep-Learning based Super-Resolution mapping algorithm for multi-spectral satellite imagery (Sentinel-2 MSI) to enhance spatial resolution from 10m to ~2.5m, with incorporated uncertainty metrics, self-consistency validation, and edge-preserving reconstruction for intelligence reconnaissance and national infrastructure mapping."
          </p>
        </div>
      </section>

      {/* 2. TEAM BEYOND ORBIT APPROACH */}
      <section className="bg-space-950 border border-space-800 rounded-2xl p-6 sm:p-8 shadow-xl space-y-4 font-sans text-xs">
        <div className="flex items-center gap-2 font-mono font-bold text-white text-base">
          <Users className="w-5 h-5 text-signal-cyan" />
          Team Beyond Orbit & Engineering Approach
        </div>
        <p className="text-slate-300 leading-relaxed text-sm">
          Team Beyond Orbit approaches satellite super-resolution not merely as a perceptual image-sharpening task, but as a rigorous, physics-informed inverse problem. Rather than treating deep neural networks as black boxes prone to dangerous synthetic hallucinations, we anchor every prediction in multi-spectral optical coherence: four spectral bands (Blue, Green, Red, Near-Infrared) are processed concurrently to exploit the rich vegetation and edge contrast inherent in NIR reflectance. By pairing spatial upscaling with a first-class, mathematically computed per-pixel confidence layer and round-trip self-consistency verification, we ensure that intelligence analysts, defense planners, and disaster responders can immediately distinguish verified sensor ground data from estimated interpolations.
        </p>
      </section>

      {/* 3. EXPLICIT STATUS STATEMENT (MANDATORY INSTRUCTION) */}
      <section className="bg-gradient-to-r from-space-900 via-space-950 to-space-900 border-2 border-signal-cyan/50 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-3 font-mono text-xs">
        <div className="flex items-center gap-2 text-signal-cyan font-bold text-sm uppercase tracking-wider">
          <Calendar className="w-4 h-4" />
          Current Project Status & Roadmap Milestone
        </div>
        <div className="p-4 rounded-xl bg-space-900/80 border border-space-800 text-slate-200 font-sans text-sm leading-relaxed">
          <strong className="text-signal-green font-mono">Explicit Milestone Status:</strong> "This milestone represents the full end-to-end engineering pipeline, client-side interactive multi-band console, self-consistency mathematical framework, and benchmarked candidate architecture plan; training and validating the production deep-learning model on a broader Indian sub-continental dataset is the next development milestone."
        </div>
        <div className="flex items-center justify-between pt-2 text-[11px] text-slate-400">
          <span>Submission Phase: Hackathon Evaluation Beta</span>
          <span className="text-signal-cyan font-semibold">Ready for Live Jury Demonstration</span>
        </div>
      </section>

      {/* Quick Launch CTA */}
      <div className="flex items-center justify-center pt-4">
        <button
          onClick={() => setActivePage('console')}
          className="flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-mono font-bold bg-gradient-to-r from-signal-cyan to-signal-green text-space-950 hover:brightness-110 shadow-lg shadow-signal-cyan/20 transition-all"
        >
          <span>Return to Interactive Console</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
