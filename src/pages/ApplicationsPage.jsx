import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  Layers, 
  Sprout, 
  Building2, 
  Flame, 
  MapPin, 
  ArrowRight,
  Shield,
  Activity
} from 'lucide-react';

export default function ApplicationsPage() {
  const { setActivePage, selectSampleTile } = useApp();

  const useCases = [
    {
      id: 'water_body',
      title: 'Inland Water Reservoir & Campus Boundary Extraction',
      category: 'Environmental Hydrology & Infrastructure',
      icon: Sprout,
      color: 'emerald',
      linkedTile: 'charusat_lake',
      resolutionUnlockSentence: 'The jump from 10m to ~2.5m cleanly isolates the organic shoreline of Charusat Campus Lake and adjacent academic building footprints, which otherwise blur into indistinguishable low-contrast pixels.',
      operationalImpact: [
        'Enables automated water spread area monitoring and seasonal desiltation calculation for institutional water management.',
        'Delineates campus boundary fence lines, pathways, and sports grounds from surrounding agricultural parcels.',
        'Calculates localized sub-pixel water quality indices by separating shallow bank reflections from deep central water.'
      ],
      bandsUsed: 'B03 (Green) + B08 (NIR) NDWI and B04 (Red) for precise water-soil-canopy boundary demarcation.'
    },
    {
      id: 'urban',
      title: 'High-Rise Coastal Cadastre & Dense Footprint Mapping',
      category: 'Smart Cities & Defense Reconnaissance',
      icon: Building2,
      color: 'sky',
      linkedTile: 'mumbai_malabar',
      resolutionUnlockSentence: 'At 10m, adjacent skyscrapers, coastal road margins, and high-density settlements in Malabar Hill blend into chaotic pixel blocks; at ~2.5m, individual rooftop geometries and shoreline setback lines become distinctly segmentable.',
      operationalImpact: [
        'Enables municipal property tax base expansion and Coastal Regulation Zone (CRZ) encroachment detection.',
        'Provides defense intelligence with tactical building-to-building line-of-sight analysis and coastal surveillance.',
        'Improves urban heat island (UHI) mitigation modeling by separating concrete rooftops from asphalt roads and ocean margins.'
      ],
      bandsUsed: 'B02 (Blue) + B03 (Green) + B04 (Red) + B08 (NIR) for concrete/asphalt/ocean spectral unmixing.'
    },
    {
      id: 'heritage',
      title: 'Heritage Fort Preservation & Hill Topography Mapping',
      category: 'Cultural Heritage & Mountain Topography',
      icon: MapPin,
      color: 'amber',
      linkedTile: 'coorg_palace',
      resolutionUnlockSentence: 'In rugged Western Ghats terrain, 10m Sentinel-2 data cannot isolate the perimeter walls of Madikeri Fort from surrounding steep coffee plantation canopies; ~2.5m imagery resolves internal walkways, garden plots, and road switchbacks.',
      operationalImpact: [
        'Protects archaeological monuments from illegal structural encroachment along buffer perimeter zones.',
        'Tracks landslide hazards along hillside access roads in Kodagu district during heavy monsoon spells.',
        'Monitors shade-grown agroforestry canopy health around heritage zones using multi-spectral reflectance.'
      ],
      bandsUsed: 'B04 (Red) + B08 (NIR) for high-gradient vegetative slope and masonry contrast enhancement.'
    },
    {
      id: 'maritime_logistics',
      title: 'Deepwater Port Logistics & Container Stack Extraction',
      category: 'Strategic Maritime Logistics & Infrastructure',
      icon: Flame,
      color: 'cyan',
      linkedTile: 'mundra_port',
      resolutionUnlockSentence: 'Container terminals 3 & 4 at Mundra Port feature gantry cranes, cargo berths, and container yards that appear as blurry mud at 10m GSD; super-resolution brings individual ship berths, breakwaters, and rail spurs into sharp focus.',
      operationalImpact: [
        'Tracks strategic berth occupancy, bulk cargo stockpiles, and oil terminal facility maintenance with frequent 5-day Copernicus revisits.',
        'Monitors navigational channel siltation and seawall breakwater structural integrity against Arabian Sea storm surges.',
        'Feeds automated container terminal density metrics into maritime supply chain intelligence algorithms.'
      ],
      bandsUsed: 'B02/03/04/08 pan-sharpened gradient synthesis for deepwater berth and cargo stack boundaries.'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Title */}
      <div className="border-b border-space-850 pb-6">
        <div className="flex items-center gap-2 text-xs font-mono text-signal-cyan mb-1">
          <Layers className="w-4 h-4" />
          <span>OPERATIONAL DEPLOYMENT DOMAINS</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-sans tracking-tight">
          Mission Applications & Geospatial Use Cases
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Target applications aligned with SIH Problem Statement 26142 (National Technical Research Organisation).
        </p>
      </div>

      {/* 4 USE CASE CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {useCases.map((uc) => {
          const Icon = uc.icon;
          return (
            <div
              key={uc.id}
              className="bg-space-950 border border-space-800 rounded-2xl p-6 sm:p-7 shadow-xl flex flex-col justify-between hover:border-signal-cyan/40 transition-all group"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-space-900 text-signal-cyan border border-space-800">
                    {uc.category}
                  </span>
                  <div className="w-9 h-9 rounded-lg bg-space-900 border border-space-800 flex items-center justify-center text-signal-cyan group-hover:scale-105 transition-transform">
                    <Icon className="w-4 h-4" />
                  </div>
                </div>

                <h2 className="text-lg font-bold text-white font-mono group-hover:text-signal-cyan transition-colors">
                  {uc.title}
                </h2>

                {/* THE MANDATORY RESOLUTION JUMP SENTENCE */}
                <div className="p-3.5 rounded-xl bg-space-900 border-l-4 border-signal-cyan text-xs leading-relaxed text-slate-200">
                  <span className="font-bold text-signal-cyan font-mono block text-[10px] uppercase mb-1">
                    Why the 10m &rarr; ~2.5m Jump Unlocks This:
                  </span>
                  "{uc.resolutionUnlockSentence}"
                </div>

                {/* Operational Impact Bullet Points */}
                <div className="space-y-2 pt-2">
                  <div className="text-[11px] font-mono font-semibold text-slate-400 uppercase">
                    Operational Defense & Civil Value:
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-400">
                    {uc.operationalImpact.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-signal-green text-sm leading-none mt-0.5">•</span>
                        <span className="leading-snug">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Action Footer */}
              <div className="mt-6 pt-4 border-t border-space-850 flex items-center justify-between text-xs font-mono">
                <span className="text-[10px] text-slate-400 truncate max-w-[200px]">
                  {uc.bandsUsed}
                </span>

                <button
                  onClick={() => {
                    selectSampleTile(uc.linkedTile);
                    setActivePage('console');
                  }}
                  className="flex items-center gap-1.5 text-signal-cyan hover:text-white font-semibold transition-colors"
                >
                  <span>Test on AOI Tile</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
