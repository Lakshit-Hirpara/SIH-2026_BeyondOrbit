import React from 'react';
import { useApp } from '../context/AppContext';
import BeforeAfterSlider from '../components/BeforeAfterSlider';
import MetricCard from '../components/MetricCard';
import HistogramChart from '../components/HistogramChart';
import { 
  BarChart3, 
  ShieldAlert, 
  Sliders, 
  HelpCircle, 
  AlertTriangle, 
  CheckCircle2, 
  Info,
  Maximize2
} from 'lucide-react';

export default function MetricsPage() {
  const {
    activeTileData,
    catalog,
    confidenceOpacity,
    setConfidenceOpacity,
    confidenceThreshold,
    setConfidenceThreshold,
    showConfidenceOverlay,
    setShowConfidenceOverlay,
    selectSampleTile,
    selectedTileId,
  } = useApp();

  const tile = activeTileData || catalog[0] || null;
  const metrics = tile?.metrics || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-space-850">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-signal-cyan mb-1">
            <BarChart3 className="w-4 h-4" />
            <span>EXPLAINABILITY & UNCERTAINTY QUANTIFICATION</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-sans tracking-tight">
            Confidence & Metrics Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Per-pixel uncertainty surfaces, self-consistency error bounds, and multispectral fidelity metrics.
          </p>
        </div>

        {/* Tile Selector */}
        <div className="flex items-center gap-2 bg-space-900 border border-space-800 p-1.5 rounded-xl text-xs font-mono">
          <span className="text-slate-400 pl-2">Active AOI:</span>
          <select
            value={selectedTileId}
            onChange={(e) => selectSampleTile(e.target.value)}
            className="bg-space-950 border border-space-750 text-slate-200 rounded-lg px-2.5 py-1 focus:outline-none focus:border-signal-cyan"
          >
            {catalog.map(t => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* CONFIDENCE OVERLAY & INTERACTIVE SLIDER VIEWPORT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Viewport */}
        <div className="lg:col-span-8 bg-space-900/60 border border-space-800 rounded-3xl p-4 shadow-2xl backdrop-blur-xl space-y-4">
          <BeforeAfterSlider tileData={tile} showControls={true} />

          {/* Interactive Threshold & Opacity Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-space-950 border border-space-800 p-4 rounded-2xl text-xs font-mono">
            {/* Opacity Slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-300 flex items-center gap-2">
                  <Sliders className="w-3.5 h-3.5 text-signal-cyan" />
                  Overlay Layer Opacity:
                </span>
                <span className="text-signal-cyan font-bold">
                  {Math.round(confidenceOpacity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0.05"
                max="1"
                step="0.05"
                value={confidenceOpacity}
                onChange={(e) => {
                  setConfidenceOpacity(parseFloat(e.target.value));
                  if (!showConfidenceOverlay) setShowConfidenceOverlay(true);
                }}
                className="w-full accent-signal-cyan cursor-pointer"
              />
            </div>

            {/* Threshold Slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-300 flex items-center gap-2">
                  <ShieldAlert className="w-3.5 h-3.5 text-flagged-amber" />
                  Uncertainty Flag Threshold:
                </span>
                <span className="text-flagged-amber font-bold">
                  &gt;{(confidenceThreshold * 100).toFixed(0)}%
                </span>
              </div>
              <input
                type="range"
                min="0.10"
                max="0.80"
                step="0.05"
                value={confidenceThreshold}
                onChange={(e) => setConfidenceThreshold(parseFloat(e.target.value))}
                className="w-full accent-flagged-amber cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Explainer and Legend */}
        <div className="lg:col-span-4 space-y-5">
          {/* Legend Card */}
          <div className="bg-space-950 border border-space-800 rounded-2xl p-5 shadow-xl font-mono text-xs space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-signal-cyan" />
              Continuous Confidence Scale
            </h3>

            <div className="space-y-3">
              <div className="bg-space-900 border border-space-800 p-3 rounded-xl flex items-start gap-3">
                <span className="w-3.5 h-3.5 rounded-full bg-signal-cyan shrink-0 mt-0.5 shadow-md shadow-signal-cyan/50"></span>
                <div>
                  <div className="text-white font-bold">Signal-Cyan: Confident / Verified</div>
                  <div className="text-[11px] text-slate-400 font-sans mt-0.5">
                    High sensor edge support. Features in the enhanced image correlate directly with physical gradients detected in the 10m raw input.
                  </div>
                </div>
              </div>

              <div className="bg-space-900 border border-space-800 p-3 rounded-xl flex items-start gap-3">
                <span className="w-3.5 h-3.5 rounded-full bg-flagged-amber shrink-0 mt-0.5 shadow-md shadow-flagged-amber/50"></span>
                <div>
                  <div className="text-white font-bold">Amber/Red: Uncertain / Interpolated</div>
                  <div className="text-[11px] text-slate-400 font-sans mt-0.5">
                    Synthesized sub-pixel structure. The model inferred fine details that had negligible gradient support in the raw 10m capture.
                  </div>
                </div>
              </div>
            </div>

            <div className="text-[10px] text-slate-400 pt-2 border-t border-space-850">
              Computed per-pixel via local Sobel/Laplacian gradient energy ratio before and after super-resolution.
            </div>
          </div>

          {/* Hallucination vs Omission Explainer Box */}
          <div className="bg-space-950 border border-space-800 rounded-2xl p-5 shadow-xl text-xs space-y-3 font-sans">
            <div className="flex items-center gap-2 font-mono font-bold text-white uppercase tracking-wide">
              <AlertTriangle className="w-4 h-4 text-flagged-amber" />
              Hallucination vs. Omission
            </div>
            <p className="text-slate-300 leading-relaxed text-[11px]">
              Why does an uncertainty layer matter more than a single "looks sharp" aesthetic impression?
            </p>
            <div className="space-y-2 text-[11px] font-sans">
              <div className="p-2.5 rounded-lg bg-flagged-amber/10 border border-flagged-amber/20 text-slate-200">
                <strong className="text-flagged-amber font-mono font-semibold">Hallucination (False Positive):</strong> Model invents a road, runway, or structure that does not physically exist on the ground. In defense intelligence, this triggers false alarms and wasted reconnaissance sorties.
              </div>
              <div className="p-2.5 rounded-lg bg-space-900 border border-space-800 text-slate-200">
                <strong className="text-slate-300 font-mono font-semibold">Omission (False Negative):</strong> Over-smoothing obliterates a real narrow vehicle track or tactical trench. In disaster relief, it means missing a breached levee or isolated hamlet.
              </div>
            </div>
            <p className="text-[10px] font-mono text-slate-400 italic pt-1">
              "A sharp hallucination is far more dangerous than a blurry truth."
            </p>
          </div>
        </div>
      </div>

      {/* METRICS DEEP-DIVE CARDS */}
      <div className="space-y-4">
        <h2 className="text-sm font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-signal-cyan" />
          Rigorous Quantitative Evaluation Metrics
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <MetricCard
            title="RMSE (Root Mean Square Error)"
            value={metrics.rmse}
            unit="DN"
            formula="√(1/N Σ(y - ŷ)²)"
            interpretation="Lower is better (< 15 nominal)"
            status={metrics.rmse && metrics.rmse < 20 ? 'verified' : 'flagged'}
            benchmark="11.36"
          />

          <MetricCard
            title="PSNR (Peak Signal-to-Noise)"
            value={metrics.psnr}
            unit="dB"
            formula="20·log₁₀(255 / RMSE)"
            interpretation="Higher is better (> 26 nominal)"
            status={metrics.psnr && metrics.psnr > 25 ? 'verified' : 'flagged'}
            benchmark="27.02 dB"
          />

          <MetricCard
            title="SSIM (Structural Similarity)"
            value={metrics.ssim}
            formula="(2μxμy + c₁)(2σxy + c₂)/..."
            interpretation="Range 0 to 1 (Structural integrity)"
            status="verified"
            benchmark="0.9983"
          />

          <MetricCard
            title="SAM (Spectral Angle Mapper)"
            value={metrics.samDeg}
            unit="°"
            formula="cos⁻¹(X·Y / ||X||·||Y||)"
            interpretation="Multispectral vector angle"
            status={metrics.samDeg !== null && metrics.samDeg !== undefined ? 'verified' : 'na'}
            naReason="Requires 4-band MSI sensor data (B02/03/04/08)."
            benchmark="2.00°"
          />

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

      {/* Radiometry Histogram */}
      <HistogramChart histogramData={tile?.histogram} />
    </div>
  );
}
