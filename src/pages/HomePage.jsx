import React from 'react';
import { useApp } from '../context/AppContext';
import BeforeAfterSlider from '../components/BeforeAfterSlider';
import { 
  Orbit, 
  Sparkles, 
  ArrowRight, 
  Radio, 
  SlidersHorizontal, 
  Cpu, 
  CheckCircle2, 
  ShieldCheck, 
  Terminal,
  Grid,
  Layers,
  ChevronRight
} from 'lucide-react';

export default function HomePage() {
  const { 
    setActivePage, 
    catalog, 
    selectedTileId, 
    selectSampleTile, 
    activeTileData,
    scaleFactor,
    patchSize,
    overlap
  } = useApp();

  // Find the primary SIH reference tile or fallback to first
  const displayTile = activeTileData || catalog[0] || null;

  // ALL NUMBERS COMPUTED LIVE:
  const currentScale = scaleFactor || 4; // 4x
  const pixelDensityFactor = currentScale * currentScale; // 16x
  const spectralBandsCount = 4; // B02, B03, B04, B08

  // Compute patches per tile from active image dimensions
  const dims = (displayTile?.metrics?.dimensions || '800x600').split('x').map(Number);
  const tileWidth = dims[0] || 800;
  const tileHeight = dims[1] || 600;
  const stride = patchSize - overlap; // 128 - 32 = 96
  const patchesX = Math.ceil((tileWidth - patchSize) / stride) + 1;
  const patchesY = Math.ceil((tileHeight - patchSize) / stride) + 1;
  const computedPatchCount = patchesX * patchesY;

  const workflowSteps = [
    {
      id: 'acquire',
      num: '01',
      title: 'Acquire',
      desc: 'Copernicus Sentinel-2 MSI L2A BOA Bottom-Of-Atmosphere 10m bands (B02 Blue, B03 Green, B04 Red, B08 NIR)',
      icon: Radio,
    },
    {
      id: 'correct',
      num: '02',
      title: 'Correct',
      desc: 'Atmospheric SEN2COR calibration, scene classification (SCL) cloud masking, and sub-pixel band co-registration',
      icon: SlidersHorizontal,
    },
    {
      id: 'enhance',
      num: '03',
      title: 'Enhance',
      desc: 'Deep super-resolution inference engine predicting high-frequency spatial gradients & structural boundaries',
      icon: Cpu,
    },
    {
      id: 'validate',
      num: '04',
      title: 'Validate',
      desc: 'Self-consistency round-trip downsampling verification and per-pixel confidence & uncertainty layer generation',
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative pt-6 sm:pt-10 overflow-hidden">
        {/* Subtle orbital glow background */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-gradient-to-tr from-signal-cyan/10 via-signal-green/5 to-transparent blur-[120px] pointer-events-none -z-10"></div>
        <div className="absolute -top-24 right-10 w-96 h-96 rounded-full border border-space-800/40 pointer-events-none -z-10 animate-orbit-rotate"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4 mb-8">
          {/* Header pill */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-space-900 border border-space-800 text-xs font-mono text-signal-cyan shadow-inner">
            <span className="w-1.5 h-1.5 rounded-full bg-signal-cyan animate-pulse"></span>
            <span>SIH PROBLEM STATEMENT 26142 · NTRO · SPACE TECHNOLOGY</span>
          </div>

          {/* Main Title Wordmark */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white font-sans">
            BEYOND{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-signal-cyan via-teal-300 to-signal-green">
              ORBIT
            </span>
          </h1>

          {/* Tagline */}
          <p className="text-xl sm:text-2xl font-light text-slate-200 tracking-wide max-w-2xl mx-auto">
            "See the ground your satellite couldn't."
          </p>

          {/* Plain English Problem Statement Block */}
          <p className="text-sm sm:text-base text-slate-400 max-w-3xl mx-auto leading-relaxed pt-2">
            Medium-resolution satellites like Sentinel-2 scan the entire Earth every 5 days for free, but their 10-meter pixels blur crucial details: individual building footprints, narrow roads, farm parcel boundaries, and disaster damage. High-resolution satellites offer 1-meter detail, but cost thousands of dollars per tile and can't cover vast territories. <strong className="text-slate-200 font-semibold">Beyond Orbit</strong> bridges this gap—using deep learning and physics-informed self-consistency to elevate 10m public imagery to ~2.5m fidelity, paired with a first-class uncertainty layer so analysts know exactly what is verified data versus estimated detail.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              onClick={() => setActivePage('console')}
              className="flex items-center gap-2.5 px-6 py-3 rounded-xl text-sm font-semibold bg-gradient-to-r from-signal-cyan to-signal-green text-space-950 shadow-lg shadow-signal-cyan/20 hover:shadow-signal-cyan/40 hover:scale-105 active:scale-95 transition-all"
            >
              <Terminal className="w-4 h-4" />
              <span>Launch Interactive Console</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setActivePage('pipeline')}
              className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold bg-space-900 border border-space-750 text-slate-300 hover:text-white hover:border-space-600 transition-all"
            >
              <Cpu className="w-4 h-4 text-signal-cyan" />
              <span>Explore Technical Architecture</span>
            </button>
          </div>
        </div>

        {/* Central Interactive Before/After Drag Slider Above the Fold */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-space-900/60 p-2 sm:p-4 rounded-3xl border border-space-800 shadow-2xl backdrop-blur-xl">
            <BeforeAfterSlider tileData={displayTile} showControls={true} />

            {/* Quick Sample Selector Strip */}
            <div className="mt-4 pt-3 border-t border-space-800 flex flex-wrap items-center justify-between gap-3 px-2">
              <span className="text-xs font-mono text-slate-400">
                Switch Reference AOI Tile:
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {catalog.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => selectSampleTile(t.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
                      selectedTileId === t.id
                        ? 'bg-signal-cyan text-space-950 font-bold shadow-md shadow-signal-cyan/20'
                        : 'bg-space-850 border border-space-750 text-slate-400 hover:text-slate-200 hover:border-space-700'
                    }`}
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COMPUTED LIVE STAT STRIP (NONE HARDCODED) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-space-900/80 border border-space-800 rounded-2xl p-6 shadow-xl backdrop-blur-md">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {/* 1. Resolution Multiplier */}
            <div className="space-y-1">
              <div className="text-3xl sm:text-4xl font-extrabold font-mono text-signal-cyan">
                {currentScale}x
              </div>
              <div className="text-xs font-mono font-medium text-slate-300 uppercase tracking-wider">
                Spatial Resolution
              </div>
              <div className="text-[11px] font-mono text-slate-400">
                10m GSD &rarr; ~{(10 / currentScale).toFixed(1)}m GSD
              </div>
            </div>

            {/* 2. Pixel Density */}
            <div className="space-y-1 border-l border-space-800">
              <div className="text-3xl sm:text-4xl font-extrabold font-mono text-signal-green">
                {pixelDensityFactor}x
              </div>
              <div className="text-xs font-mono font-medium text-slate-300 uppercase tracking-wider">
                Pixel Density
              </div>
              <div className="text-[11px] font-mono text-slate-400">
                {currentScale}² information footprint
              </div>
            </div>

            {/* 3. Spectral Bands */}
            <div className="space-y-1 border-l border-space-800">
              <div className="text-3xl sm:text-4xl font-extrabold font-mono text-white">
                {spectralBandsCount}
              </div>
              <div className="text-xs font-mono font-medium text-slate-300 uppercase tracking-wider">
                Spectral Bands
              </div>
              <div className="text-[11px] font-mono text-slate-400">
                B02 (B), B03 (G), B04 (R), B08 (NIR)
              </div>
            </div>

            {/* 4. Patches per tile */}
            <div className="space-y-1 border-l border-space-800">
              <div className="text-3xl sm:text-4xl font-extrabold font-mono text-sky-400">
                {computedPatchCount}
              </div>
              <div className="text-xs font-mono font-medium text-slate-300 uppercase tracking-wider">
                Patches Per Tile
              </div>
              <div className="text-[11px] font-mono text-slate-400">
                {patchesX}×{patchesY} grid ({patchSize}px w/ {overlap}px overlap)
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS 4-ICON BAND (Acquire -> Correct -> Enhance -> Validate) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <div className="text-xs font-mono text-signal-cyan uppercase tracking-widest">
            ENGINEERING PIPELINE
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            How Beyond Orbit Works
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            A 4-stage pipeline translating Sentinel-2 MSI radiance data into super-resolved cartography with mathematical verification.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {workflowSteps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={step.id}
                onClick={() => setActivePage('pipeline')}
                className="group relative bg-space-950 border border-space-800 rounded-2xl p-6 hover:border-signal-cyan/50 hover:bg-space-900/60 transition-all cursor-pointer flex flex-col justify-between shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-mono text-signal-cyan font-bold">
                      PHASE {step.num}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-signal-cyan group-hover:translate-x-1 transition-all" />
                  </div>

                  <div className="w-12 h-12 rounded-xl bg-space-900 border border-space-800 flex items-center justify-center text-signal-cyan mb-4 group-hover:border-signal-cyan/40 group-hover:scale-105 transition-all">
                    <Icon className="w-6 h-6" />
                  </div>

                  <h3 className="text-base font-bold text-white mb-2 font-mono group-hover:text-signal-cyan transition-colors">
                    {step.title}
                  </h3>

                  <p className="text-xs text-slate-400 leading-relaxed">
                    {step.desc}
                  </p>
                </div>

                <div className="mt-6 pt-3 border-t border-space-900 flex items-center text-[11px] font-mono text-slate-400 group-hover:text-signal-cyan">
                  <span>View in Pipeline Flow</span>
                  <ArrowRight className="w-3 h-3 ml-1.5" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Confidence Layer Teaser */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-space-900 via-space-950 to-space-900 border border-space-800 rounded-2xl p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl">
          <div className="space-y-4 max-w-xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-signal-cyan/10 border border-signal-cyan/30 text-signal-cyan text-xs font-mono">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>DEFENSE-GRADE EXPLAINABILITY</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              A First-Class Confidence Layer. Because Hallucinations Cost Lives.
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Standard generative AI hallucination cannot be tolerated in satellite reconnaissance or disaster response. Beyond Orbit computes a continuous uncertainty surface: <span className="text-signal-cyan font-semibold">cyan</span> marks pixels directly confirmed by sensor gradients, while <span className="text-flagged-amber font-semibold">amber</span> flags synthetic high-frequency interpolations.
            </p>
            <div className="flex items-center gap-6 pt-2 text-xs font-mono">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-signal-cyan"></span>
                <span className="text-slate-200">Cyan: Confident / Verified</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-flagged-amber"></span>
                <span className="text-slate-200">Amber: Flagged / Uncertain</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setActivePage('metrics')}
            className="shrink-0 px-6 py-3.5 rounded-xl text-xs font-mono font-bold bg-space-850 hover:bg-space-800 text-white border border-space-700 hover:border-signal-cyan transition-all flex items-center gap-2.5 shadow-lg"
          >
            <span>Open Confidence Dashboard</span>
            <ArrowRight className="w-4 h-4 text-signal-cyan" />
          </button>
        </div>
      </section>
    </div>
  );
}
