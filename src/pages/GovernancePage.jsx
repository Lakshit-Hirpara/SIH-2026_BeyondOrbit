import React from 'react';
import { 
  ShieldCheck, 
  Lock, 
  Server, 
  Laptop, 
  Database, 
  KeyRound, 
  FileCheck, 
  Globe2,
  AlertOctagon,
  EyeOff
} from 'lucide-react';

export default function GovernancePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Title */}
      <div className="border-b border-space-850 pb-6">
        <div className="flex items-center gap-2 text-xs font-mono text-signal-cyan mb-1">
          <ShieldCheck className="w-4 h-4" />
          <span>SECURITY, SOVEREIGNTY & DATA PROTECTION</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-sans tracking-tight">
          Data Governance, Compliance & Defense Safety Architecture
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Protocols designed for National Technical Research Organisation (NTRO) security clearance and open Copernicus data compliance.
        </p>
      </div>

      {/* 1. Client-Side vs Production Server Architecture */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Server className="w-4 h-4 text-signal-cyan" />
          <h2 className="text-lg font-bold text-white font-mono">
            1. Architectural Division: Current Prototype vs. Production Pipeline
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-mono">
          {/* Current Web Prototype (Client-Side) */}
          <div className="bg-space-950 border border-space-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-space-850">
              <span className="font-bold text-white flex items-center gap-2">
                <Laptop className="w-4 h-4 text-signal-cyan" />
                Current Beta Demonstration Tier
              </span>
              <span className="text-[10px] text-signal-green bg-signal-green/10 border border-signal-green/30 px-2 py-0.5 rounded">
                Zero Cloud Egress
              </span>
            </div>

            <ul className="space-y-2.5 text-slate-300 font-sans text-xs">
              <li className="flex items-start gap-2">
                <span className="text-signal-cyan font-mono text-sm leading-none mt-0.5">•</span>
                <span><strong>100% Client-Side Ingestion:</strong> All user uploads and custom tiles processed strictly in browser memory via HTML5 Canvas API and WebAssembly. No imagery is uploaded or saved to remote cloud servers.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-signal-cyan font-mono text-sm leading-none mt-0.5">•</span>
                <span><strong>Zero Telemetry Leakage:</strong> Pixel arrays and coordinate bounds never leave your workstation, guaranteeing absolute privacy during evaluator demonstrations.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-signal-cyan font-mono text-sm leading-none mt-0.5">•</span>
                <span><strong>Ephemeral Session State:</strong> Browser session resets clear all cached imagery buffers upon tab close.</span>
              </li>
            </ul>
          </div>

          {/* Target Production Architecture (Air-Gapped GovCloud) */}
          <div className="bg-space-950 border border-space-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-space-850">
              <span className="font-bold text-white flex items-center gap-2">
                <Server className="w-4 h-4 text-signal-cyan" />
                Target NTRO Production Tier
              </span>
              <span className="text-[10px] text-sky-400 bg-sky-400/10 border border-sky-400/30 px-2 py-0.5 rounded">
                Sovereign Air-Gap
              </span>
            </div>

            <ul className="space-y-2.5 text-slate-300 font-sans text-xs">
              <li className="flex items-start gap-2">
                <span className="text-signal-green font-mono text-sm leading-none mt-0.5">•</span>
                <span><strong>On-Premises / MeghRaj GovCloud:</strong> Containerized microservices (Docker/Kubernetes) orchestrated inside air-gapped sovereign data centers with strict network isolation.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-signal-green font-mono text-sm leading-none mt-0.5">•</span>
                <span><strong>Hardware Accelerated GPU Cluster:</strong> Multi-node NVIDIA A100 / H100 inference pipelines utilizing TensorRT INT8 optimization for real-time full-granule 100km² tiles in &lt;12 seconds.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-signal-green font-mono text-sm leading-none mt-0.5">•</span>
                <span><strong>Hardware Security Module (HSM):</strong> Model weights and inference checkpoints encrypted at rest with FIPS 140-3 Level 4 key management to prevent adversarial model extraction.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 2. Open Copernicus Data Integrity Notice */}
      <section className="bg-space-950 border border-space-800 rounded-2xl p-6 sm:p-8 shadow-xl space-y-4">
        <div className="flex items-center gap-2 text-white font-mono font-bold text-base">
          <Globe2 className="w-5 h-5 text-signal-cyan" />
          2. Open Access Copernicus Sentinel-2 Legal & Licensing Provenance
        </div>
        <div className="text-xs text-slate-300 leading-relaxed font-sans space-y-2">
          <p>
            All raw satellite imagery ingested by Beyond Orbit originates from the European Union's <strong>Copernicus Sentinel-2 mission</strong> (operated by the European Space Agency - ESA).
          </p>
          <div className="bg-space-900 border border-space-800 p-4 rounded-xl space-y-1 font-mono text-[11px]">
            <div className="text-signal-cyan font-bold">Copernicus Open Access License Terms:</div>
            <div className="text-slate-400">
              "Copernicus Sentinel data [2024] is free, full, and open under the European Union Copernicus regulation (Regulation (EU) No 377/2014 and Commission Delegated Regulation (EU) No 1159/2013). Derivative works, analytical outputs, and enhanced products are freely usable for governmental, commercial, and research applications with attribution."
            </div>
          </div>
        </div>
      </section>

      {/* 3. Sensitive AOI Access Control & Defense Protocol */}
      <section className="bg-space-950 border border-space-800 rounded-2xl p-6 sm:p-8 shadow-xl space-y-4">
        <div className="flex items-center gap-2 text-white font-mono font-bold text-base">
          <Lock className="w-5 h-5 text-flagged-amber" />
          3. Strategic Area of Interest (AOI) Governance Protocol (NTRO Mandate)
        </div>
        <p className="text-xs text-slate-300 leading-relaxed font-sans">
          In high-priority intelligence mapping, the geographic coordinates of an analyst's Area of Interest (AOI) are themselves classified metadata: querying a specific border post or naval anchorage reveals intelligence focus. Beyond Orbit incorporates defense-grade operational security:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
          <div className="bg-space-900 border border-space-800 p-4 rounded-xl space-y-1.5">
            <div className="flex items-center gap-2 text-signal-cyan font-bold">
              <EyeOff className="w-4 h-4" />
              Oblivious Tile Shuffling
            </div>
            <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
              When querying public Copernicus endpoints, the ingest daemon queries randomized decoy bounding boxes across adjacent UTM zones, preventing network eavesdroppers from inferring the actual target installation.
            </p>
          </div>

          <div className="bg-space-900 border border-space-800 p-4 rounded-xl space-y-1.5">
            <div className="flex items-center gap-2 text-signal-green font-bold">
              <KeyRound className="w-4 h-4" />
              Role-Based Access (RBAC)
            </div>
            <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
              Granular clearance levels: Tier 1 (Civilian Crop/Disaster data), Tier 2 (Infrastructure & Municipal), Tier 3 (NTRO Sensitive Defense AOIs with watermarked audit trails and zero-export restrictions).
            </p>
          </div>

          <div className="bg-space-900 border border-space-800 p-4 rounded-xl space-y-1.5">
            <div className="flex items-center gap-2 text-flagged-amber font-bold">
              <AlertOctagon className="w-4 h-4" />
              Immutable Audit Ledger
            </div>
            <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
              Every inference request logs a cryptographically signed SHA-256 hash containing analyst ID, timestamp, tile bounding box, and computed self-consistency score into a tamper-evident audit ledger.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
