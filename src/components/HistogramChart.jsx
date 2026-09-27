import React, { useState } from 'react';
import { BarChart3, Layers } from 'lucide-react';

export default function HistogramChart({ histogramData }) {
  const [activeBand, setActiveBand] = useState('all'); // 'all', 'red', 'green', 'blue', 'nir'

  // If no data, render placeholder
  if (!histogramData) {
    return (
      <div className="bg-space-900 border border-space-800 rounded-xl p-4 text-center text-xs text-slate-400">
        No histogram telemetry available for active tile.
      </div>
    );
  }

  // Handle both format: raw 256 array { r, g, b, nir } or chartData array [{ intensity, red, green, blue }]
  const hasRaw = Boolean(histogramData.r && histogramData.g && histogramData.b);
  const rawR = hasRaw ? histogramData.r : [];
  const rawG = hasRaw ? histogramData.g : [];
  const rawB = hasRaw ? histogramData.b : [];
  const rawNir = hasRaw && histogramData.nir ? histogramData.nir : null;

  // Downsample 256 bins to 64 bins for smooth SVG rendering
  const bins = 64;
  const step = 256 / bins;
  const downsampled = [];
  let maxCount = 1;

  for (let i = 0; i < bins; i++) {
    let r = 0, g = 0, b = 0, nir = 0;
    if (hasRaw) {
      for (let j = 0; j < step; j++) {
        const idx = Math.min(255, Math.floor(i * step + j));
        r += rawR[idx] || 0;
        g += rawG[idx] || 0;
        b += rawB[idx] || 0;
        if (rawNir) nir += rawNir[idx] || 0;
      }
    } else if (histogramData.enhancedChart) {
      const item = histogramData.enhancedChart[Math.floor((i / bins) * histogramData.enhancedChart.length)];
      if (item) {
        r = item.red || 0;
        g = item.green || 0;
        b = item.blue || 0;
      }
    }

    maxCount = Math.max(maxCount, r, g, b, nir);
    downsampled.push({ r, g, b, nir, bin: i });
  }

  // Generate SVG path for a given band
  const generatePath = (channel) => {
    const width = 500;
    const height = 140;
    return downsampled.map((d, i) => {
      const x = (i / (bins - 1)) * width;
      const val = d[channel] || 0;
      const y = height - (val / maxCount) * (height - 10);
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(' ');
  };

  const pathR = generatePath('r');
  const pathG = generatePath('g');
  const pathB = generatePath('b');
  const pathNir = rawNir ? generatePath('nir') : null;

  return (
    <div className="bg-space-950 border border-space-800 rounded-xl p-4 shadow-xl flex flex-col font-mono text-xs">
      <div className="flex items-center justify-between pb-3 border-b border-space-800">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-signal-cyan" />
          <span className="font-semibold text-slate-200">Real-Time Spectral Band Radiometry</span>
        </div>

        {/* Filter buttons */}
        <div className="flex items-center gap-1">
          {['all', 'red', 'green', 'blue', ...(rawNir ? ['nir'] : [])].map((band) => (
            <button
              key={band}
              onClick={() => setActiveBand(band)}
              className={`px-2 py-0.5 rounded text-[10px] uppercase font-semibold transition-colors ${
                activeBand === band
                  ? 'bg-space-700 text-white border border-space-600'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-space-900'
              }`}
            >
              {band === 'all' ? 'All Bands' : band.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* SVG Canvas for Curves */}
      <div className="pt-3">
        <svg viewBox="0 0 500 140" className="w-full h-36 overflow-visible">
          {/* Subtle grid lines */}
          <line x1="0" y1="35" x2="500" y2="35" stroke="#17243c" strokeDasharray="3 3" />
          <line x1="0" y1="70" x2="500" y2="70" stroke="#17243c" strokeDasharray="3 3" />
          <line x1="0" y1="105" x2="500" y2="105" stroke="#17243c" strokeDasharray="3 3" />

          {/* Red Band B04 */}
          {(activeBand === 'all' || activeBand === 'red') && (
            <path
              d={pathR}
              fill="none"
              stroke="#ef4444"
              strokeWidth={activeBand === 'red' ? '2.5' : '1.5'}
              strokeOpacity={activeBand === 'all' ? '0.75' : '1'}
            />
          )}

          {/* Green Band B03 */}
          {(activeBand === 'all' || activeBand === 'green') && (
            <path
              d={pathG}
              fill="none"
              stroke="#10b981"
              strokeWidth={activeBand === 'green' ? '2.5' : '1.5'}
              strokeOpacity={activeBand === 'all' ? '0.75' : '1'}
            />
          )}

          {/* Blue Band B02 */}
          {(activeBand === 'all' || activeBand === 'blue') && (
            <path
              d={pathB}
              fill="none"
              stroke="#38bdf8"
              strokeWidth={activeBand === 'blue' ? '2.5' : '1.5'}
              strokeOpacity={activeBand === 'all' ? '0.75' : '1'}
            />
          )}

          {/* NIR Band B08 if present */}
          {rawNir && (activeBand === 'all' || activeBand === 'nir') && (
            <path
              d={pathNir}
              fill="none"
              stroke="#a855f7"
              strokeWidth={activeBand === 'nir' ? '2.5' : '1.5'}
              strokeOpacity={activeBand === 'all' ? '0.75' : '1'}
            />
          )}
        </svg>

        {/* Legend */}
        <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-space-850">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
              B04 Red (665nm)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              B03 Green (560nm)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400"></span>
              B02 Blue (490nm)
            </span>
            {rawNir && (
              <span className="flex items-center gap-1.5 text-purple-400">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span>
                B08 NIR (842nm)
              </span>
            )}
          </div>
          <div className="font-mono text-slate-400 text-[10px]">
            Radiometric Depth: 8-bit / 0-255 DN
          </div>
        </div>
      </div>
    </div>
  );
}
