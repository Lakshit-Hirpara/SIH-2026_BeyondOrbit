import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Layers, 
  Grid3X3, 
  Eye, 
  Maximize2, 
  Sliders, 
  Compass, 
  ShieldAlert,
  Sparkles,
  Info
} from 'lucide-react';

export default function BeforeAfterSlider({ 
  tileData,
  showControls = true,
  heightClass = "h-[480px] sm:h-[560px] md:h-[620px]"
}) {
  const {
    showConfidenceOverlay,
    setShowConfidenceOverlay,
    confidenceOpacity,
    setConfidenceOpacity,
    showPatchGrid,
    setShowPatchGrid,
    patchSize,
    overlap
  } = useApp();

  const [sliderPosition, setSliderPosition] = useState(50); // 0 to 100%
  const [isDragging, setIsDragging] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1); // 1x, 2x, 3x
  const [hoverPos, setHoverPos] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const containerRef = useRef(null);

  const activeTile = tileData || {
    name: 'CHARUSAT Campus Lake',
    terrain: 'Inland Water Reservoir / Academic Green Campus',
    coords: '22°36\'02"N 72°49\'14"E',
    inputUrl: '/samples/charusat_lake_input_10m.png',
    enhancedUrl: '/samples/charusat_lake_enhanced.png',
    confidenceUrl: '/samples/charusat_lake_confidence.png',
    metrics: {
      scale: '4x',
      dimensions: '800x600',
      inputResolution: '10m GSD',
      enhancedResolution: '2.5m GSD',
      psnr: 29.40,
      rmse: 8.64
    }
  };

  const handleMove = useCallback((clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPosition(percentage);
  }, []);

  const handleMouseMove = (e) => {
    if (isDragging) {
      handleMove(e.clientX);
    }
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setHoverPos({
        x: ((e.clientX - rect.left) / rect.width) * 100,
        y: ((e.clientY - rect.top) / rect.height) * 100,
      });
    }
  };

  const handleTouchMove = (e) => {
    if (isDragging && e.touches[0]) {
      handleMove(e.touches[0].clientX);
    }
  };

  useEffect(() => {
    const handleMouseUp = () => setIsDragging(false);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('touchend', handleMouseUp);
    return () => {
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, []);

  // Compute SVG grid lines for the real patch grid
  const renderPatchGridSvg = () => {
    const dims = (activeTile.metrics?.dimensions || '800x600').split('x').map(Number);
    const w = dims[0] || 800;
    const h = dims[1] || 600;
    const pSize = patchSize || 128;
    const oLap = overlap || 32;
    const stride = pSize - oLap;

    const patchesX = Math.ceil((w - pSize) / stride) + 1;
    const patchesY = Math.ceil((h - pSize) / stride) + 1;

    const rects = [];
    for (let py = 0; py < patchesY; py++) {
      for (let px = 0; px < patchesX; px++) {
        const left = px * stride;
        const top = py * stride;
        rects.push(
          <g key={`patch-${px}-${py}`}>
            <rect
              x={`${(left / w) * 100}%`}
              y={`${(top / h) * 100}%`}
              width={`${(pSize / w) * 100}%`}
              height={`${(pSize / h) * 100}%`}
              fill="rgba(0, 242, 254, 0.04)"
              stroke="rgba(0, 242, 254, 0.45)"
              strokeWidth="1.5"
              strokeDasharray="4 2"
            />
            <text
              x={`${((left + 6) / w) * 100}%`}
              y={`${((top + 16) / h) * 100}%`}
              fill="rgba(0, 242, 254, 0.8)"
              fontSize="10"
              fontFamily="monospace"
            >
              P[{px},{py}]
            </text>
          </g>
        );
      }
    }

    return (
      <svg className="absolute inset-0 w-full h-full pointer-events-none z-20">
        {rects}
      </svg>
    );
  };

  return (
    <div className="flex flex-col gap-3 w-full">
      {/* Visual control toolbar */}
      {showControls && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-space-900/90 border border-space-800 px-4 py-2.5 rounded-xl backdrop-blur-md">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-semibold text-slate-300 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-signal-cyan" />
              {activeTile.coords || '28°36\'45"N 77°12\'22"E'}
            </span>
            <span className="text-slate-600">|</span>
            <span className="text-xs font-mono text-slate-400">
              {activeTile.terrain || 'Terrain AOI'}
            </span>
          </div>

          <div className="flex items-center flex-wrap gap-2 text-xs">
            {/* Confidence overlay toggle */}
            <button
              onClick={() => setShowConfidenceOverlay(!showConfidenceOverlay)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-mono transition-all ${
                showConfidenceOverlay
                  ? 'bg-signal-cyan/20 border border-signal-cyan text-signal-cyan shadow-sm shadow-signal-cyan/20'
                  : 'bg-space-850 border border-space-750 text-slate-400 hover:text-white'
              }`}
              title="Toggle per-pixel confidence & uncertainty layer"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Confidence Overlay</span>
              <span className={`w-1.5 h-1.5 rounded-full ${showConfidenceOverlay ? 'bg-signal-cyan' : 'bg-slate-600'}`}></span>
            </button>

            {/* Patch grid toggle */}
            <button
              onClick={() => setShowPatchGrid(!showPatchGrid)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-mono transition-all ${
                showPatchGrid
                  ? 'bg-signal-green/20 border border-signal-green text-signal-green shadow-sm shadow-signal-green/20'
                  : 'bg-space-850 border border-space-750 text-slate-400 hover:text-white'
              }`}
              title="Toggle computed patch partition grid"
            >
              <Grid3X3 className="w-3.5 h-3.5" />
              <span>Patch Grid</span>
              <span className={`w-1.5 h-1.5 rounded-full ${showPatchGrid ? 'bg-signal-green' : 'bg-slate-600'}`}></span>
            </button>

            {/* Magnifier level */}
            <div className="flex items-center bg-space-850 border border-space-750 rounded-lg p-0.5">
              {[1, 2, 3].map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setZoomLevel(lvl)}
                  className={`px-2 py-0.5 rounded text-[11px] font-mono transition-colors ${
                    zoomLevel === lvl
                      ? 'bg-signal-cyan text-space-950 font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {lvl}x
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main interactive split slider viewport */}
      <div
        ref={containerRef}
        onMouseDown={(e) => {
          setIsDragging(true);
          handleMove(e.clientX);
        }}
        onTouchStart={(e) => {
          setIsDragging(true);
          if (e.touches[0]) handleMove(e.touches[0].clientX);
        }}
        onMouseMove={handleMouseMove}
        onTouchMove={handleTouchMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => {
          setIsHovered(false);
          setIsDragging(false);
        }}
        className={`relative w-full ${heightClass} rounded-2xl overflow-hidden select-none cursor-ew-resize border border-space-750 shadow-2xl shadow-space-950/80 bg-space-900 group`}
      >
        {/* Optical Scanline subtle texture */}
        <div className="absolute inset-0 scanline-overlay z-30 pointer-events-none opacity-40"></div>

        {/* Zoom transform container */}
        <div
          className="relative w-full h-full transition-transform duration-100 ease-out"
          style={{
            transform: zoomLevel > 1 ? `scale(${zoomLevel})` : 'none',
            transformOrigin: `${hoverPos.x}% ${hoverPos.y}%`,
          }}
        >
          {/* Layer 1: Enhanced Image (Background / Right Side) */}
          <div className="absolute inset-0 w-full h-full">
            <img
              src={activeTile.enhancedUrl}
              alt="Enhanced Super-Resolved Sentinel-2"
              className="w-full h-full object-cover select-none pointer-events-none"
              draggable="false"
            />
          </div>

          {/* Layer 2: Optional Confidence Map Overlay */}
          {showConfidenceOverlay && activeTile.confidenceUrl && (
            <div
              className="absolute inset-0 w-full h-full pointer-events-none z-10 transition-opacity duration-300"
              style={{ opacity: confidenceOpacity }}
            >
              <img
                src={activeTile.confidenceUrl}
                alt="Confidence Overlay"
                className="w-full h-full object-cover mix-blend-screen"
                draggable="false"
              />
            </div>
          )}

          {/* Layer 3: Optional Patch Partition Grid */}
          {showPatchGrid && renderPatchGridSvg()}

          {/* Layer 4: Original 10m Input (Clipped to sliderPosition on Left Side) */}
          <div
            className="absolute inset-0 h-full overflow-hidden"
            style={{ width: `${sliderPosition}%` }}
          >
            <div className="relative w-full h-full" style={{ width: containerRef.current?.clientWidth || '100%' }}>
              <img
                src={activeTile.inputUrl}
                alt="Original 10m Sentinel-2 Input"
                className="w-full h-full object-cover select-none pointer-events-none filter"
                draggable="false"
              />
            </div>
          </div>
        </div>

        {/* Divider Bar & Grab Handle */}
        <div
          className="absolute top-0 bottom-0 z-40 w-0.5 bg-gradient-to-b from-signal-cyan via-white to-signal-cyan shadow-[0_0_12px_rgba(0,242,254,0.8)] pointer-events-none"
          style={{ left: `${sliderPosition}%` }}
        >
          {/* Center Grab Handle Pill */}
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-12 rounded-full bg-space-950/90 border-2 border-signal-cyan shadow-xl shadow-signal-cyan/40 flex flex-col items-center justify-center gap-1 backdrop-blur-md">
            <div className="w-2.5 h-0.5 bg-signal-cyan rounded-full"></div>
            <div className="w-3.5 h-0.5 bg-white rounded-full"></div>
            <div className="w-2.5 h-0.5 bg-signal-cyan rounded-full"></div>
          </div>
        </div>

        {/* Left Badge: Sentinel-2 10m Raw Input */}
        <div className="absolute top-4 left-4 z-40 bg-space-950/85 backdrop-blur-md border border-space-700/80 px-3 py-1.5 rounded-lg text-xs font-mono shadow-lg pointer-events-none">
          <div className="text-[10px] text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
            INPUT SATELLITE TILE
          </div>
          <div className="text-white font-semibold flex items-center gap-2">
            <span>Sentinel-2 L2A</span>
            <span className="text-amber-400 font-bold bg-amber-500/10 px-1.5 py-0.2 rounded border border-amber-500/30">
              10m GSD
            </span>
          </div>
        </div>

        {/* Right Badge: Super-Resolved ~2.5m Output */}
        <div className="absolute top-4 right-4 z-40 bg-space-950/85 backdrop-blur-md border border-signal-cyan/40 px-3 py-1.5 rounded-lg text-xs font-mono shadow-lg pointer-events-none">
          <div className="text-[10px] text-signal-cyan uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-signal-cyan" />
            SUPER-RESOLVED
          </div>
          <div className="text-white font-semibold flex items-center gap-2">
            <span>Beyond Orbit Model</span>
            <span className="text-signal-green font-bold bg-signal-green/10 px-1.5 py-0.2 rounded border border-signal-green/30">
              ~2.5m GSD (4x)
            </span>
          </div>
        </div>

        {/* Bottom Legend Pill */}
        <div className="absolute bottom-4 left-4 right-4 z-40 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="bg-space-950/90 backdrop-blur-md border border-space-800 px-3 py-1 rounded-md text-[11px] font-mono text-slate-300 flex items-center gap-3">
            <span className="flex items-center gap-1">
              <span className="text-slate-400">Slider:</span>
              <span className="text-signal-cyan font-bold">{Math.round(sliderPosition)}%</span>
            </span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400">Drag to compare pixel density & edge boundaries</span>
          </div>

          {showConfidenceOverlay && (
            <div className="bg-space-950/90 backdrop-blur-md border border-space-800 px-3 py-1 rounded-md text-[11px] font-mono flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-signal-cyan"></span>
                <span className="text-slate-200">Confident</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-flagged-amber"></span>
                <span className="text-slate-200">Uncertain</span>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Confidence opacity slider control when enabled */}
      {showConfidenceOverlay && (
        <div className="flex items-center gap-4 bg-space-900/80 border border-space-800 px-4 py-2 rounded-xl text-xs font-mono">
          <span className="text-slate-300 flex items-center gap-2">
            <Sliders className="w-3.5 h-3.5 text-signal-cyan" />
            Confidence Layer Opacity:
          </span>
          <input
            type="range"
            min="0.1"
            max="1"
            step="0.05"
            value={confidenceOpacity}
            onChange={(e) => setConfidenceOpacity(parseFloat(e.target.value))}
            className="w-48 accent-signal-cyan cursor-pointer"
          />
          <span className="text-signal-cyan font-semibold">{Math.round(confidenceOpacity * 100)}%</span>
          <span className="text-slate-400 text-[11px] ml-auto">
            Cyan = high edge support | Amber = reconstructed sub-pixel feature
          </span>
        </div>
      )}
    </div>
  );
}
