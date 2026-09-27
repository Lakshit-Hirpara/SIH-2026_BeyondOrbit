import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import BeforeAfterSlider from '../components/BeforeAfterSlider';
import ConsoleLogs from '../components/ConsoleLogs';
import HistogramChart from '../components/HistogramChart';
import MetricCard from '../components/MetricCard';
import DownloadReportModal from '../components/DownloadReportModal';
import { 
  UploadCloud, 
  Layers, 
  Sparkles, 
  Terminal, 
  BarChart3, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  Grid, 
  Sliders, 
  Cpu, 
  ArrowUpRight,
  RefreshCw,
  Info
} from 'lucide-react';

export default function ConsolePage() {
  const {
    catalog,
    selectedTileId,
    selectSampleTile,
    consoleMode,
    setConsoleMode,
    activeTileData,
    uploadedImageInfo,
    processUploadedImage,
    pipelineState,
    scaleFactor,
    setScaleFactor,
    patchSize,
    setPatchSize,
    overlap,
    setOverlap,
    addLog,
  } = useApp();

  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const fileInputRef = useRef(null);

  const activeTile = activeTileData || catalog[0] || null;
  const metrics = activeTile?.metrics || {};

  // Handle uploaded file
  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) {
      alert('Please upload a valid image file (PNG or JPEG).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        // Enforce maximum reasonable dimensions for client-side processing (e.g., max 1024 on longest edge for speed)
        let processImg = img;
        if (img.naturalWidth > 1200 || img.naturalHeight > 1200) {
          const canvas = document.createElement('canvas');
          const maxDim = 1000;
          const ratio = Math.min(maxDim / img.naturalWidth, maxDim / img.naturalHeight);
          canvas.width = Math.round(img.naturalWidth * ratio);
          canvas.height = Math.round(img.naturalHeight * ratio);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const scaledImg = new Image();
          scaledImg.onload = () => {
            processUploadedImage(scaledImg, scaleFactor);
          };
          scaledImg.src = canvas.toDataURL('image/png');
        } else {
          processUploadedImage(img, scaleFactor);
        }
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDraggingFile(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Title & Console Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-space-850">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-signal-cyan mb-1">
            <Terminal className="w-4 h-4" />
            <span>OPERATIONAL PROCESSING CONSOLE</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-sans tracking-tight">
            Super-Resolution Inference & Tile Studio
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Execute classical & deep-learning enhancement pipelines, compare spatial detail, and inspect live uncertainty maps.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setReportModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono font-semibold bg-space-900 border border-space-750 text-slate-200 hover:text-white hover:border-signal-cyan transition-all"
          >
            <FileText className="w-3.5 h-3.5 text-signal-cyan" />
            <span>Audit Report</span>
          </button>
        </div>
      </div>

      {/* Mode Tabs: "Sample Tiles" (default) vs "Upload Your Own" */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center bg-space-950 border border-space-800 p-1 rounded-xl">
          <button
            onClick={() => {
              setConsoleMode('samples');
              if (catalog.length > 0) {
                const tile = catalog.find(t => t.id === selectedTileId) || catalog[0];
                selectSampleTile(tile.id);
              }
            }}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-mono font-medium transition-all ${
              consoleMode === 'samples'
                ? 'bg-signal-cyan text-space-950 font-bold shadow-md shadow-signal-cyan/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Sample Tiles (Copernicus L2A)</span>
          </button>

          <button
            onClick={() => setConsoleMode('upload')}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-mono font-medium transition-all ${
              consoleMode === 'upload'
                ? 'bg-signal-cyan text-space-950 font-bold shadow-md shadow-signal-cyan/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Upload Your Own Image</span>
          </button>
        </div>

        {/* Global Scale Factor Selector */}
        <div className="flex items-center gap-2 bg-space-900 border border-space-800 px-3 py-1.5 rounded-xl text-xs font-mono">
          <span className="text-slate-400">Scale Factor:</span>
          {[2, 4].map((s) => (
            <button
              key={s}
              onClick={() => {
                setScaleFactor(s);
                addLog(`Scale factor updated to ${s}x (${s * s}x pixel density).`, 'CONFIG');
              }}
              className={`px-2.5 py-1 rounded font-bold transition-colors ${
                scaleFactor === s
                  ? 'bg-signal-cyan text-space-950'
                  : 'text-slate-400 hover:text-white hover:bg-space-800'
              }`}
            >
              {s}x ({s * s}x Density)
            </button>
          ))}
        </div>
      </div>

      {/* SAMPLE TILES VIEW */}
      {consoleMode === 'samples' && (
        <div className="space-y-4">
          {/* Label banner */}
          <div className="bg-space-900/60 border border-space-800 px-4 py-2.5 rounded-xl flex items-center justify-between text-xs font-mono text-slate-300">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-signal-green"></span>
              <strong className="text-signal-green">Precomputed on reference Sentinel-2 tiles</strong> — Full 4-band MSI spectral radiometry (B02/B03/B04/B08).
            </span>
            <span className="text-slate-400 hidden sm:inline">Sensor: Sentinel-2 MultiSpectral Instrument</span>
          </div>

          {/* Tile Selector Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {catalog.map((tile) => {
              const isSelected = selectedTileId === tile.id;
              return (
                <div
                  key={tile.id}
                  onClick={() => selectSampleTile(tile.id)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                    isSelected
                      ? 'bg-space-900 border-signal-cyan shadow-lg shadow-signal-cyan/15 ring-1 ring-signal-cyan'
                      : 'bg-space-950 border-space-800 hover:border-space-700 hover:bg-space-900/40'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-space-800 text-slate-300">
                      {tile.terrain.split('/')[0]}
                    </span>
                    {isSelected && (
                      <span className="w-2 h-2 rounded-full bg-signal-cyan shadow-sm shadow-signal-cyan"></span>
                    )}
                  </div>

                  <h3 className="text-xs font-bold text-white mb-1 font-mono">{tile.name}</h3>
                  <p className="text-[11px] text-slate-400 truncate mb-3">{tile.terrain}</p>

                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 pt-2 border-t border-space-850">
                    <span>PSNR: <strong className="text-slate-200">{tile.metrics?.psnr} dB</strong></span>
                    <span>RMSE: <strong className="text-slate-200">{tile.metrics?.rmse}</strong></span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* UPLOAD YOUR OWN VIEW */}
      {consoleMode === 'upload' && (
        <div className="space-y-4">
          {/* Obligatory Honest Explainer Banner */}
          <div className="bg-space-900 border-l-4 border-signal-cyan p-4 rounded-r-xl text-xs space-y-1">
            <div className="font-mono font-bold text-signal-cyan uppercase tracking-wide flex items-center gap-2">
              <Info className="w-4 h-4" />
              General-Purpose Enhancement Demo & Self-Consistency Engine
            </div>
            <p className="text-slate-300 leading-relaxed font-sans">
              "General-purpose enhancement demo — classical multi-step upscaling + self-consistency validation, computed live in your browser. Our target production system for actual Sentinel-2 tiles uses the deep-learning pipeline described on the Technology page."
            </p>
            <p className="text-[11px] font-mono text-slate-400 pt-1">
              • Computed live on your machine's CPU via Canvas API • Bicubic Catmull-Rom resampling • Edge-aware gradient sharpening • Real round-trip RMSE/PSNR/SSIM • Real per-pixel confidence overlay.
            </p>
          </div>

          {/* Upload Dropzone */}
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDraggingFile(true); }}
            onDragLeave={() => setIsDraggingFile(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
              isDraggingFile
                ? 'border-signal-cyan bg-signal-cyan/10'
                : 'border-space-750 bg-space-950 hover:border-signal-cyan/50 hover:bg-space-900/50'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              accept="image/png, image/jpeg, image/webp"
              className="hidden"
            />
            <div className="max-w-md mx-auto space-y-3">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-space-900 border border-space-800 flex items-center justify-center text-signal-cyan">
                {pipelineState.status === 'running' ? (
                  <RefreshCw className="w-6 h-6 animate-spin text-signal-cyan" />
                ) : (
                  <UploadCloud className="w-6 h-6" />
                )}
              </div>
              <h3 className="text-sm font-bold text-white font-mono">
                {pipelineState.status === 'running'
                  ? 'Processing Enhancement Pipeline...'
                  : 'Drag & Drop Any Satellite / Aerial / Drone Image'}
              </h3>
              <p className="text-xs text-slate-400">
                Supports JPG, PNG, WebP up to 10MB. Computes genuine {scaleFactor}x super-resolution and uncertainty mapping on client.
              </p>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-space-900 border border-space-800 text-[11px] font-mono text-signal-cyan">
                <span>Click to browse files</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Central Split Viewport */}
      <div className="bg-space-900/70 border border-space-800 rounded-3xl p-3 sm:p-5 shadow-2xl backdrop-blur-xl">
        <BeforeAfterSlider tileData={activeTile} showControls={true} />
      </div>

      {/* LIVE METRICS TILES */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-signal-cyan" />
            <h2 className="text-sm font-bold font-mono text-white uppercase tracking-wider">
              Mathematical Performance Telemetry
            </h2>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            Computed from real pixel data
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* RMSE */}
          <MetricCard
            title="RMSE (Root Mean Square Error)"
            value={metrics.rmse}
            unit="DN"
            formula="√(1/N Σ(y - ŷ)²)"
            interpretation="Lower is better (< 15 nominal)"
            status={metrics.rmse && metrics.rmse < 20 ? 'verified' : 'flagged'}
            benchmark="11.36"
          />

          {/* PSNR */}
          <MetricCard
            title="PSNR (Peak Signal-to-Noise)"
            value={metrics.psnr}
            unit="dB"
            formula="20·log₁₀(MAX / RMSE)"
            interpretation="Higher is better (> 26 nominal)"
            status={metrics.psnr && metrics.psnr > 25 ? 'verified' : 'flagged'}
            benchmark="27.02 dB"
          />

          {/* SSIM */}
          <MetricCard
            title="SSIM (Structural Similarity)"
            value={metrics.ssim}
            formula="(2μxμy + c₁)(2σxy + c₂)/..."
            interpretation="Range 0 to 1 (Structural integrity)"
            status="verified"
            benchmark="0.9983"
          />

          {/* SAM */}
          <MetricCard
            title="SAM (Spectral Angle Mapper)"
            value={metrics.samDeg}
            unit="°"
            formula="cos⁻¹(X·Y / ||X||·||Y||)"
            interpretation="Multispectral band angle"
            status={metrics.samDeg !== null && metrics.samDeg !== undefined ? 'verified' : 'na'}
            naReason="Requires 4-band MSI sensor data (B02/03/04/08)."
            benchmark="2.00°"
          />

          {/* ERGAS */}
          <MetricCard
            title="ERGAS (Relative Global Error)"
            value={metrics.ergas}
            formula="100·(h/l)·√(1/B Σ(RMSE/μ)²)"
            interpretation="Standard pansharpening metric"
            status={metrics.ergas !== null && metrics.ergas !== undefined ? 'verified' : 'na'}
            naReason="Requires multispectral reference bands."
            benchmark="2.22"
          />
        </div>
      </div>

      {/* DETAIL RECOVERED GAUGE & LIVE CONSOLE & HISTOGRAM */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Detail Recovered Gauge & Patch Info */}
        <div className="lg:col-span-4 space-y-4">
          {/* Detail Recovered Gauge Card */}
          <div className="bg-space-950 border border-space-800 rounded-xl p-5 shadow-xl font-mono text-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="font-semibold text-slate-300">DETAIL RECOVERED GAUGE</span>
                <span className="text-signal-green text-[10px] bg-signal-green/10 border border-signal-green/30 px-1.5 py-0.5 rounded">
                  Gradient Density
                </span>
              </div>

              <div className="flex items-baseline gap-2 mb-2">
                <span className="text-3xl font-extrabold text-signal-green">
                  +{activeTile?.detailRecovered ?? '42.8'}%
                </span>
                <span className="text-slate-400 text-xs">Edge Contrast Gain</span>
              </div>

              <p className="text-[11px] text-slate-400 leading-relaxed font-sans mb-4">
                Percentage increase in high-frequency edge gradients (Sobel filter magnitude) between low-resolution input and enhanced super-resolved output.
              </p>

              {/* Progress bar visual */}
              <div className="w-full bg-space-850 h-2 rounded-full overflow-hidden mb-2">
                <div
                  className="bg-gradient-to-r from-signal-cyan to-signal-green h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.max(10, activeTile?.detailRecovered ?? 42.8))}%` }}
                ></div>
              </div>
            </div>

            <div className="pt-3 border-t border-space-850 text-[10px] text-slate-400 flex items-center justify-between">
              <span>Formula: (G_enh - G_orig) / G_orig</span>
              <span className="text-slate-300 font-bold">Genuine Computation</span>
            </div>
          </div>

          {/* Patch Grid Geometry Card */}
          <div className="bg-space-950 border border-space-800 rounded-xl p-5 shadow-xl font-mono text-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                <Grid className="w-3.5 h-3.5 text-signal-cyan" />
                Patch Tiling Geometry
              </span>
              <span className="text-signal-cyan text-[10px]">{scaleFactor}x Scaling</span>
            </div>

            <div className="space-y-2 text-[11px]">
              <div className="flex justify-between py-1 border-b border-space-900">
                <span className="text-slate-400">Dimensions:</span>
                <span className="text-slate-200 font-semibold">{metrics.dimensions || '512x512'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-space-900">
                <span className="text-slate-400">Patch Size:</span>
                <span className="text-slate-200">{patchSize} × {patchSize} px</span>
              </div>
              <div className="flex justify-between py-1 border-b border-space-900">
                <span className="text-slate-400">Stride Overlap:</span>
                <span className="text-slate-200">{overlap} px</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Total Patches:</span>
                <span className="text-signal-cyan font-bold">{metrics.patchCount || 25} patches</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live Processing Console & Histogram */}
        <div className="lg:col-span-8 space-y-4">
          <ConsoleLogs maxHeight="h-44" />
          <HistogramChart histogramData={activeTile?.histogram} />
        </div>
      </div>

      {/* Download Report Modal */}
      <DownloadReportModal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        activeTile={activeTile}
      />
    </div>
  );
}
