import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  GitCommit, 
  Radio, 
  SlidersHorizontal, 
  Grid, 
  Cpu, 
  Layers, 
  ShieldCheck, 
  Play, 
  CheckCircle2, 
  Clock, 
  ChevronDown, 
  ChevronUp, 
  Terminal,
  Activity,
  ArrowRight
} from 'lucide-react';

export default function PipelinePage() {
  const { pipelineState, addLog, setActivePage } = useApp();
  const [expandedStep, setExpandedStep] = useState(3); // default expanded: Infer
  const [isSimulating, setIsSimulating] = useState(false);
  const [simStep, setSimStep] = useState(null);

  const steps = [
    {
      index: 0,
      id: 'acquire',
      title: 'Acquire',
      subtitle: 'Copernicus Sentinel-2 MSI Payload',
      icon: Radio,
      details: {
        sensor: 'MSI (MultiSpectral Instrument)',
        orbit: 'Sun-synchronous, 786 km altitude, 10:30 AM equator crossing',
        bandsIngested: 'B02 (Blue 490nm), B03 (Green 560nm), B04 (Red 665nm), B08 (NIR 842nm)',
        level: 'Level-2A Bottom-Of-Atmosphere (BOA) surface reflectance',
        swathWidth: '290 km with 5-day revisit at equator, 2-3 days at mid-latitudes',
        quantization: '12-bit radiometric resolution scaled to 16-bit integers (DN/10000)'
      },
      technicalNotes: 'Raw telemetry is fetched from the Copernicus Data Space Ecosystem API. For the target NTRO pipeline, SAFE packages (.zip) are ingested via secure S3 buckets with MD5 checksum verification.'
    },
    {
      index: 1,
      id: 'preprocess',
      title: 'Preprocess',
      subtitle: 'Atmospheric SEN2COR & Co-Registration',
      icon: SlidersHorizontal,
      details: {
        atmosphericCorrection: 'SEN2COR radiative transfer modeling for aerosol scattering & water vapor',
        cloudMasking: 'Scene Classification Layer (SCL) pixel categorization (Classes 8, 9, 10 masked)',
        shadowDetection: 'Cloud shadow projection matching sun azimuth and elevation angles',
        coRegistration: 'Sub-pixel FFT phase correlation across bands to eliminate inter-detector parallax',
        normalization: 'Min-max radiometric stretching and clipping extreme outlier specular glints (99.9th percentile)'
      },
      technicalNotes: 'Sentinel-2 detectors have small spatial offsets between bands. Phase-correlation alignment ensures sub-pixel band alignment prior to tensor construction.'
    },
    {
      index: 2,
      id: 'tile',
      title: 'Tile',
      subtitle: 'Dynamic Patch Splitting & Overlap',
      icon: Grid,
      details: {
        patchDimensions: '128 × 128 px (or 256 × 256 px based on GPU VRAM availability)',
        strideOverlap: '32 px overlapping boundary margin to prevent edge convolution artifacts',
        padding: 'Reflection padding on outer borders to maintain spatial consistency',
        batchTensors: 'Tensors constructed with shape [Batch, Channels=4, Height=128, Width=128]',
        mathFormula: 'patches_per_axis = ceil((W - patch)/(patch - overlap)) + 1'
      },
      technicalNotes: 'Overlapping windowing ensures no boundary truncation. The 32px overlap acts as a Gaussian blending buffer during downstream reconstruction.'
    },
    {
      index: 3,
      id: 'infer',
      title: 'Infer',
      subtitle: 'Deep Super-Resolution Inference',
      icon: Cpu,
      details: {
        architectureOptions: 'Residual-in-Residual Dense Network (RRDBNet) / Latent Diffusion SR / SwinIR',
        targetScale: '4x spatial magnification (10m GSD -> ~2.5m GSD equivalent)',
        spectralChannels: 'Joint 4-band inference (RGB + NIR) preserving physical band correlations',
        lossFunction: 'L1 Pixel Loss + Multi-Scale Structural Similarity (MS-SSIM) + Spectral Angle Loss (SAM)',
        inferenceLatency: '~45ms per 128x128 patch on NVIDIA A100 (or ~120ms client-side WebGL fallback)'
      },
      technicalNotes: 'In our target architecture, high-frequency gradient prediction is guided by the sharp NIR contrast boundaries, allowing building edges and field bunds to be reconstructed accurately without hallucinating nonexistent features.'
    },
    {
      index: 4,
      id: 'stitch',
      title: 'Stitch',
      subtitle: 'Feathered Blending & GeoTIFF Recompute',
      icon: Layers,
      details: {
        blendingKernel: '2D Raised-Cosine (Hann window) taper weighting across overlap zones',
        seamElimination: 'Smooth gradient interpolation cancels tiling boundary seams completely',
        georeferencing: 'Affine transformation matrix recomputed: pixel size divided by 4, upper-left preserved',
        crsPreservation: 'Retains native EPSG UTM projection from Copernicus metadata (e.g., EPSG:32643)',
        outputFormat: 'Cloud-Optimized GeoTIFF (COG) with internal overview pyramids'
      },
      technicalNotes: 'Hann window blending ensures smooth transitions across adjacent patch inferences, preventing blocky grid artifacts common in naive patch recombination.'
    },
    {
      index: 5,
      id: 'validate',
      title: 'Validate',
      subtitle: 'Self-Consistency Round-Trip & Confidence',
      icon: ShieldCheck,
      details: {
        downsampleRoundTrip: 'Enhanced image is area-averaged back to 10m GSD and compared to original input',
        metricsChecked: 'RMSE, PSNR (>26dB target), SSIM (>0.90 target), SAM (<3.5° target)',
        uncertaintyMapping: 'Input edge density vs output contrast gain produces continuous confidence layer',
        colorLegend: 'Cyan: high edge support / Verified | Amber: synthetic interpolation / Flagged',
        hallucinationCheck: 'Flagged regions highlighted for human intelligence analyst review'
      },
      technicalNotes: 'When no 2.5m ground truth is available in real-time defense operations, the self-consistency test acts as a mathematical guarantee of fidelity: if downsampling the output does not reproduce the raw input, the inference is rejected.'
    }
  ];

  // Active step in synchronization with shared state or simulation
  const currentActiveIndex = isSimulating 
    ? simStep 
    : (pipelineState.status === 'running' ? pipelineState.currentStepIndex : 5);

  const runSimulation = async () => {
    setIsSimulating(true);
    addLog('Starting full end-to-end pipeline simulation run...', 'SYS');
    for (let i = 0; i < steps.length; i++) {
      setSimStep(i);
      setExpandedStep(i);
      addLog(`Step ${i + 1}/${steps.length}: [${steps[i].title}] active. Processing tensors...`, 'INFER');
      await new Promise(r => setTimeout(r, 900));
    }
    setIsSimulating(false);
    setSimStep(null);
    addLog('Pipeline simulation completed successfully with nominal telemetry.', 'SUCCESS');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Title & Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-space-850">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-signal-cyan mb-1">
            <GitCommit className="w-4 h-4" />
            <span>OPERATIONAL WORKFLOW VISUALIZER</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-sans tracking-tight">
            End-to-End Satellite Super-Resolution Pipeline
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            From raw Copernicus Level-2A BOA radiance to 2.5m Cloud-Optimized GeoTIFF with mathematical self-consistency verification.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={runSimulation}
            disabled={isSimulating}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-semibold transition-all ${
              isSimulating
                ? 'bg-space-800 text-slate-400 cursor-not-allowed'
                : 'bg-signal-cyan text-space-950 hover:brightness-110 shadow-md shadow-signal-cyan/20'
            }`}
          >
            <Play className={`w-3.5 h-3.5 ${isSimulating ? 'animate-spin' : ''}`} />
            <span>{isSimulating ? 'Simulating Pipeline...' : 'Run Pipeline Simulation'}</span>
          </button>
        </div>
      </div>

      {/* HORIZONTAL STEP DIAGRAM (Acquire -> Preprocess -> Tile -> Infer -> Stitch -> Validate) */}
      <div className="relative">
        {/* Connecting Line */}
        <div className="hidden lg:block absolute top-1/2 left-8 right-8 h-0.5 bg-space-800 -translate-y-1/2 -z-0"></div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 relative z-10">
          {steps.map((step) => {
            const Icon = step.icon;
            const isCurrent = currentActiveIndex === step.index;
            const isPast = currentActiveIndex > step.index;
            const isExpanded = expandedStep === step.index;

            return (
              <div
                key={step.id}
                onClick={() => setExpandedStep(step.index)}
                className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                  isCurrent
                    ? 'bg-space-900 border-signal-cyan ring-1 ring-signal-cyan shadow-lg shadow-signal-cyan/20'
                    : isPast
                    ? 'bg-space-950 border-space-750 hover:border-space-600'
                    : 'bg-space-950/60 border-space-850 hover:border-space-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-mono font-bold text-slate-400">
                      PHASE 0{step.index + 1}
                    </span>
                    {isCurrent ? (
                      <span className="w-2.5 h-2.5 rounded-full bg-signal-cyan animate-ping"></span>
                    ) : isPast ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-signal-green" />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-space-800"></span>
                    )}
                  </div>

                  <div className={`w-10 h-10 rounded-xl mb-3 flex items-center justify-center transition-all ${
                    isCurrent
                      ? 'bg-signal-cyan/20 text-signal-cyan border border-signal-cyan/40 scale-105'
                      : 'bg-space-900 text-slate-400 border border-space-800'
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>

                  <h3 className={`text-xs font-bold font-mono transition-colors ${
                    isCurrent ? 'text-signal-cyan' : 'text-white'
                  }`}>
                    {step.title}
                  </h3>
                  <p className="text-[10px] text-slate-400 line-clamp-2 mt-0.5 leading-tight">
                    {step.subtitle}
                  </p>
                </div>

                <div className="mt-4 pt-2 border-t border-space-850 flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span>{isExpanded ? 'Selected' : 'Inspect'}</span>
                  {isExpanded ? <ChevronUp className="w-3 h-3 text-signal-cyan" /> : <ChevronDown className="w-3 h-3" />}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* EXPANDED STEP TECHNICAL DETAIL PANEL */}
      {expandedStep !== null && (
        <div className="bg-space-950 border border-space-750 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none text-signal-cyan">
            {React.createElement(steps[expandedStep].icon, { size: 180 })}
          </div>

          <div className="relative z-10 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-space-850">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-signal-cyan/10 border border-signal-cyan/30 flex items-center justify-center text-signal-cyan">
                  {React.createElement(steps[expandedStep].icon, { className: 'w-6 h-6' })}
                </div>
                <div>
                  <div className="text-xs font-mono text-signal-cyan font-bold">
                    STEP 0{expandedStep + 1} OF 06 TECHNICAL ARCHITECTURE
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-white font-mono">
                    {steps[expandedStep].title} — {steps[expandedStep].subtitle}
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono text-slate-400 bg-space-900 border border-space-800 px-3 py-1 rounded-lg">
                  Status: {currentActiveIndex === expandedStep ? 'Executing' : 'Validated Nominal'}
                </span>
              </div>
            </div>

            {/* Technical Detail Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
              {Object.entries(steps[expandedStep].details).map(([key, val]) => (
                <div key={key} className="bg-space-900/60 border border-space-800 p-3.5 rounded-xl space-y-1">
                  <div className="text-slate-400 uppercase text-[10px] tracking-wider">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </div>
                  <div className="text-slate-200 font-medium leading-relaxed">
                    {val}
                  </div>
                </div>
              ))}
            </div>

            {/* Engineering Note Box */}
            <div className="bg-space-900 border-l-4 border-signal-cyan p-4 rounded-r-xl text-xs space-y-1">
              <div className="font-mono font-bold text-signal-cyan uppercase tracking-wide">
                Engineering Rationale & Mission Safety Protocol:
              </div>
              <p className="text-slate-300 font-sans leading-relaxed">
                {steps[expandedStep].technicalNotes}
              </p>
            </div>

            {/* Quick Step Nav */}
            <div className="flex items-center justify-between pt-2">
              <button
                disabled={expandedStep === 0}
                onClick={() => setExpandedStep(prev => Math.max(0, prev - 1))}
                className="px-3.5 py-1.5 rounded-lg text-xs font-mono bg-space-900 border border-space-800 text-slate-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
              >
                &larr; Previous Step
              </button>

              <button
                onClick={() => setActivePage('console')}
                className="flex items-center gap-1.5 text-xs font-mono text-signal-cyan hover:underline"
              >
                <span>Execute this pipeline in Console</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                disabled={expandedStep === steps.length - 1}
                onClick={() => setExpandedStep(prev => Math.min(steps.length - 1, prev + 1))}
                className="px-3.5 py-1.5 rounded-lg text-xs font-mono bg-space-900 border border-space-800 text-slate-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Next Step &rarr;
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
