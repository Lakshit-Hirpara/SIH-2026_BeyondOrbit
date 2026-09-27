import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Cpu, 
  Layers, 
  Calculator, 
  Table, 
  AlertTriangle, 
  FileCheck2, 
  BookOpen, 
  CheckCircle, 
  XCircle,
  HelpCircle,
  ShieldCheck
} from 'lucide-react';

export default function TechPage() {
  const { scaleFactor } = useApp();

  // Patch calculator state
  const [calcW, setCalcW] = useState(10980); // Sentinel-2 full granule tile width
  const [calcH, setCalcH] = useState(10980); // Sentinel-2 full granule tile height
  const [calcPatch, setCalcPatch] = useState(128);
  const [calcOverlap, setCalcOverlap] = useState(32);

  // Real formula: patches_per_axis = ceil((W - patch)/(patch - overlap)) + 1
  const stride = calcPatch - calcOverlap;
  const patchesX = calcW <= calcPatch ? 1 : Math.ceil((calcW - calcPatch) / stride) + 1;
  const patchesY = calcH <= calcPatch ? 1 : Math.ceil((calcH - calcPatch) / stride) + 1;
  const totalPatches = patchesX * patchesY;

  const candidateModels = [
    {
      family: 'Deep CNN (RRDBNet / RCAN / EDSR)',
      strengths: 'Fast inference (~40ms/patch), stable deterministic gradients, strictly bounded hallucinations, easy quantization.',
      drawbacks: 'Slightly oversmoothed textures compared to generative models; lower perceptual sharpness on fine foliage.',
      latency: 'Very Fast (~45ms)',
      hallucinationRisk: 'Very Low (Safe for tactical defense mapping)',
      status: 'Primary Candidate (Production Baseline)'
    },
    {
      family: 'Generative Adversarial Networks (ESRGAN / Real-ESRGAN)',
      strengths: 'Visually crisp edge boundaries, high perceptual fidelity on rooflines and road markings.',
      drawbacks: 'Higher risk of hallucinating non-existent geometric patterns; unstable spectral balance across NIR bands.',
      latency: 'Fast (~60ms)',
      hallucinationRisk: 'Medium-High (Requires strict confidence masking)',
      status: 'Exploratory (Perceptual Enhancement)'
    },
    {
      family: 'Latent Diffusion Models (SR3 / LDM-SR)',
      strengths: 'Photorealistic synthesis of complex terrain textures; exceptional detail in agricultural parcels.',
      drawbacks: 'Slow iterative sampling (20-50 steps, ~1200ms/patch); high VRAM demand; prone to hallucinating textures in clouds.',
      latency: 'Slow (~1200ms)',
      hallucinationRisk: 'High (Stochastic sampling risk)',
      status: 'Research Milestone (Offline Batch Processing Only)'
    },
    {
      family: 'Self-Supervised Transformers (SwinIR / HAT)',
      strengths: 'Large receptive field via windowed cross-attention; captures long-range context across river deltas and highways.',
      drawbacks: 'Quadratic memory complexity on large tiles; requires massive multi-spectral pre-training datasets.',
      latency: 'Moderate (~180ms)',
      hallucinationRisk: 'Low-Medium (Context-aware)',
      status: 'Candidate (High-Precision Mapping Tier)'
    }
  ];

  const publishedBenchmarks = [
    {
      source: 'Sen2Res (Brodu, 2017 - IEEE TGRS)',
      method: 'Separation of band geometry and radiance',
      psnr: '32.4 dB',
      ssim: '0.912',
      sam: '1.92°',
      hallucinationScore: 'Minimal (Physics-based decomposition)'
    },
    {
      source: 'DSen2 (Lanaras et al., 2018 - ISPRS Journal)',
      method: 'Deep residual CNN with multi-spectral fusion',
      psnr: '34.8 dB',
      ssim: '0.941',
      sam: '1.68°',
      hallucinationScore: 'Very Low (L1 loss constrained)'
    },
    {
      source: 'SatSwin (Zhang et al., 2023 - Remote Sensing)',
      method: 'Hierarchical Vision Transformer with spectral attention',
      psnr: '35.6 dB',
      ssim: '0.958',
      sam: '1.45°',
      hallucinationScore: 'Low (Self-attention cross-checking)'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Title */}
      <div className="border-b border-space-850 pb-6">
        <div className="flex items-center gap-2 text-xs font-mono text-signal-cyan mb-1">
          <Cpu className="w-4 h-4" />
          <span>DEEP TECHNICAL SPECIFICATION</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-sans tracking-tight">
          System Architecture, Mathematical Models & Tiling Physics
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Comprehensive blueprint for operational Sentinel-2 4x super-resolution, loss functions, and patch geometry.
        </p>
      </div>

      {/* 1. CANDIDATE MODEL ARCHITECTURE COMPARISON */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-white font-mono flex items-center gap-2">
            <Cpu className="w-4 h-4 text-signal-cyan" />
            1. Candidate Model Architecture Evaluation
          </h2>
          <p className="text-xs text-slate-400">
            A plain-language, engineering-first trade-off analysis across modern super-resolution paradigms.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs font-mono bg-space-950 border border-space-800 rounded-xl overflow-hidden shadow-xl">
            <thead>
              <tr className="bg-space-900 border-b border-space-800 text-slate-300">
                <th className="p-3.5">Architecture Family</th>
                <th className="p-3.5">Core Strengths</th>
                <th className="p-3.5">Known Drawbacks</th>
                <th className="p-3.5">Latency (Patch)</th>
                <th className="p-3.5">Hallucination Risk</th>
                <th className="p-3.5">Target Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-space-850 text-slate-300">
              {candidateModels.map((m, idx) => (
                <tr key={idx} className="hover:bg-space-900/50 transition-colors">
                  <td className="p-3.5 font-bold text-white">{m.family}</td>
                  <td className="p-3.5 text-slate-300">{m.strengths}</td>
                  <td className="p-3.5 text-slate-400">{m.drawbacks}</td>
                  <td className="p-3.5 text-sky-400">{m.latency}</td>
                  <td className="p-3.5">
                    <span className={`px-2 py-0.5 rounded text-[10px] ${
                      m.hallucinationRisk.includes('Very Low') || m.hallucinationRisk.includes('Low')
                        ? 'bg-signal-green/10 text-signal-green border border-signal-green/30'
                        : 'bg-flagged-amber/10 text-flagged-amber border border-flagged-amber/30'
                    }`}>
                      {m.hallucinationRisk}
                    </span>
                  </td>
                  <td className="p-3.5 text-signal-cyan font-medium">{m.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. LIVE PATCH TILING CALCULATOR & GEOMETRY MATH */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 bg-space-950 border border-space-800 rounded-2xl p-6 shadow-xl space-y-5 font-mono text-xs">
          <div className="flex items-center justify-between pb-3 border-b border-space-850">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Calculator className="w-4 h-4 text-signal-cyan" />
              2. Live Patch Tiling Calculator
            </h2>
            <span className="text-[10px] text-slate-400">Formula: ceil((W-P)/(P-O)) + 1</span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-slate-400 block mb-1">Image Width (px):</label>
              <input
                type="number"
                value={calcW}
                onChange={(e) => setCalcW(Math.max(32, parseInt(e.target.value) || 0))}
                className="w-full bg-space-900 border border-space-750 rounded-lg p-2 text-white focus:border-signal-cyan focus:outline-none"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Image Height (px):</label>
              <input
                type="number"
                value={calcH}
                onChange={(e) => setCalcH(Math.max(32, parseInt(e.target.value) || 0))}
                className="w-full bg-space-900 border border-space-750 rounded-lg p-2 text-white focus:border-signal-cyan focus:outline-none"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Patch Size P (px):</label>
              <select
                value={calcPatch}
                onChange={(e) => setCalcPatch(parseInt(e.target.value))}
                className="w-full bg-space-900 border border-space-750 rounded-lg p-2 text-white focus:border-signal-cyan focus:outline-none"
              >
                <option value={64}>64 px (Fast/Low VRAM)</option>
                <option value={128}>128 px (Standard Nominal)</option>
                <option value={256}>256 px (High Context)</option>
                <option value={512}>512 px (Full Tile)</option>
              </select>
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Overlap O (px):</label>
              <select
                value={calcOverlap}
                onChange={(e) => setCalcOverlap(parseInt(e.target.value))}
                className="w-full bg-space-900 border border-space-750 rounded-lg p-2 text-white focus:border-signal-cyan focus:outline-none"
              >
                <option value={16}>16 px</option>
                <option value={32}>32 px (Recommended)</option>
                <option value={64}>64 px (Heavy Blend)</option>
              </select>
            </div>
          </div>

          {/* Quick preset buttons */}
          <div className="flex items-center gap-2 pt-1 text-[11px]">
            <span className="text-slate-400">Presets:</span>
            <button
              onClick={() => { setCalcW(512); setCalcH(512); setCalcPatch(128); setCalcOverlap(32); }}
              className="px-2 py-0.5 rounded bg-space-850 hover:bg-space-800 text-slate-300"
            >
              Demo Tile (512px)
            </button>
            <button
              onClick={() => { setCalcW(10980); setCalcH(10980); setCalcPatch(128); setCalcOverlap(32); }}
              className="px-2 py-0.5 rounded bg-space-850 hover:bg-space-800 text-slate-300"
            >
              Full S2 Granule (10980px)
            </button>
          </div>

          {/* Computed Results Banner */}
          <div className="bg-space-900 border border-signal-cyan/30 rounded-xl p-4 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Axis Stride (P - O):</span>
              <span className="text-white font-bold">{stride} px</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Patches per Row (X):</span>
              <span className="text-signal-cyan font-bold">{patchesX.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Patches per Column (Y):</span>
              <span className="text-signal-cyan font-bold">{patchesY.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center text-sm pt-2 border-t border-space-800">
              <span className="text-white font-bold">Total Inferences Required:</span>
              <span className="text-signal-green font-extrabold text-base">{totalPatches.toLocaleString()} Patches</span>
            </div>
          </div>
        </div>

        {/* Small Model Card Panel */}
        <div className="lg:col-span-6 bg-space-950 border border-space-800 rounded-2xl p-6 shadow-xl space-y-4 font-mono text-xs">
          <div className="flex items-center justify-between pb-3 border-b border-space-850">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-signal-cyan" />
              Beyond Orbit Model Card
            </h2>
            <span className="text-[10px] text-signal-green bg-signal-green/10 border border-signal-green/30 px-1.5 py-0.5 rounded">
              v2.5 Beta
            </span>
          </div>

          <div className="space-y-2.5 text-[11px]">
            <div className="flex justify-between py-1 border-b border-space-900">
              <span className="text-slate-400">Architecture Family:</span>
              <span className="text-slate-200 font-semibold">RRDBNet + Spectral Attention Residuals</span>
            </div>
            <div className="flex justify-between py-1 border-b border-space-900">
              <span className="text-slate-400">Input Bands:</span>
              <span className="text-slate-200">B02 (Blue), B03 (Green), B04 (Red), B08 (NIR) at 10m GSD</span>
            </div>
            <div className="flex justify-between py-1 border-b border-space-900">
              <span className="text-slate-400">Output Bands:</span>
              <span className="text-slate-200">Joint 4-Band Super-Resolved at ~2.5m GSD</span>
            </div>
            <div className="flex justify-between py-1 border-b border-space-900">
              <span className="text-slate-400">Scale Factor:</span>
              <span className="text-signal-cyan font-bold">4x spatial (16x pixel density)</span>
            </div>
            <div className="flex justify-between py-1 border-b border-space-900">
              <span className="text-slate-400">Dataset Provenance:</span>
              <span className="text-slate-200">Copernicus Sentinel-2 L2A paired with WorldView-3 / SPOT</span>
            </div>
            <div className="flex justify-between py-1 border-b border-space-900">
              <span className="text-slate-400">Quantization Target:</span>
              <span className="text-slate-200">INT8 TensorRT / ONNX Runtime for edge deployment</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-400">Licensing:</span>
              <span className="text-slate-200">Open Copernicus Attribution + SIH Academic/Gov License</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. PUBLISHED REFERENCE BENCHMARKS */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-white font-mono flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-signal-cyan" />
            3. Published Reference Literature Benchmarks
          </h2>
          <p className="text-xs text-slate-400">
            Clearly labeled external published research results (cited, not claimed as our own) illustrating the theoretical envelope for Sentinel-2 super-resolution.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs font-mono bg-space-950 border border-space-800 rounded-xl overflow-hidden shadow-xl">
            <thead>
              <tr className="bg-space-900 border-b border-space-800 text-slate-300">
                <th className="p-3.5">Published Study / Citation</th>
                <th className="p-3.5">Methodology</th>
                <th className="p-3.5">PSNR</th>
                <th className="p-3.5">SSIM</th>
                <th className="p-3.5">SAM (deg)</th>
                <th className="p-3.5">Reported Hallucination Behavior</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-space-850 text-slate-300">
              {publishedBenchmarks.map((b, idx) => (
                <tr key={idx} className="hover:bg-space-900/50 transition-colors">
                  <td className="p-3.5 font-bold text-white">{b.source}</td>
                  <td className="p-3.5 text-slate-300">{b.method}</td>
                  <td className="p-3.5 text-signal-cyan font-bold">{b.psnr}</td>
                  <td className="p-3.5 text-signal-green font-bold">{b.ssim}</td>
                  <td className="p-3.5 text-sky-400 font-bold">{b.sam}</td>
                  <td className="p-3.5 text-slate-400">{b.hallucinationScore}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. HONEST KNOWN LIMITATIONS BLOCK */}
      <section className="bg-space-950 border border-flagged-amber/40 rounded-2xl p-6 sm:p-8 shadow-xl space-y-4">
        <div className="flex items-center gap-2.5 text-flagged-amber font-mono font-bold text-sm uppercase tracking-wide">
          <AlertTriangle className="w-5 h-5 text-flagged-amber" />
          Honest Known Limitations & Research Frontiers
        </div>
        <p className="text-xs text-slate-300 leading-relaxed font-sans">
          Engineering transparency is mandatory for a mission-critical NTRO submission. We explicitly document current system boundaries:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
          <div className="bg-space-900/80 border border-space-800 p-4 rounded-xl space-y-1.5">
            <h4 className="font-mono font-bold text-white flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-flagged-amber"></span>
              Domain Gap on Indian Terrain
            </h4>
            <p className="text-slate-400 leading-relaxed text-[11px]">
              Most open satellite benchmark datasets (SEN12MS, SpaceNet) are heavily trained on European and North American landscapes (ordered agricultural plots, low-density suburban grids). Indian semi-arid tracts, dense unplanned urban settlements (e.g. Old Delhi, Dharavi), and monsoon canal networks present a severe domain shift. Fine-tuning on native Indian sub-continental AOIs is actively scheduled for Milestone 2.
            </p>
          </div>

          <div className="bg-space-900/80 border border-space-800 p-4 rounded-xl space-y-1.5">
            <h4 className="font-mono font-bold text-white flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-flagged-amber"></span>
              Scarcity of Local High-Res Ground Truth
            </h4>
            <p className="text-slate-400 leading-relaxed text-[11px]">
              Sub-meter ground-truth imagery (Cartosat-3 or WorldView) is classified or expensive commercial data. To train without ground-truth overfitting, we rely on degradation downsampling (10m &rarr; 40m training pairs), but sensor point spread functions (PSF) at 10m are non-linear. The self-consistency round-trip test was engineered precisely to mitigate this bottleneck.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
