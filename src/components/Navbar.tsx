import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Cpu,
  Code2,
  Layers,
  Video,
  Radio,
  Server,
  GitCompare,
  FolderLock
} from 'lucide-react';
import { ModelArchId } from '../types';
import { MODEL_BENCHMARKS } from '../data/modelsData';

export type ActiveAppTab =
  | 'detect'
  | 'verify'
  | 'evidence'
  | 'models'
  | 'code';

interface NavbarProps {
  activeTab: ActiveAppTab;
  setActiveTab: (tab: ActiveAppTab) => void;
  selectedModel: ModelArchId;
  setSelectedModel: (model: ModelArchId) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  selectedModel,
  setSelectedModel
}) => {
  const [utcTime, setUtcTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setUtcTime(now.toUTCString().slice(17, 25) + ' UTC');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-neutral-800 bg-neutral-950 text-neutral-200">
      {/* Top Telemetry & Status HUD Bar */}
      <div className="bg-neutral-900/90 border-b border-neutral-800/80 px-4 sm:px-6 lg:px-8 py-1 text-[11px] font-mono flex items-center justify-between text-neutral-400">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-semibold">FORENSIC CORE: ONLINE</span>
          </div>
          <span className="text-neutral-700 hidden sm:inline">|</span>
          <div className="hidden sm:flex items-center gap-1.5 text-neutral-300">
            <Server className="w-3 h-3 text-sky-400" />
            <span>ISO/IEC 27037 EVIDENCE ENGINE</span>
          </div>
          <span className="text-neutral-700 hidden md:inline">|</span>
          <div className="hidden md:flex items-center gap-1.5 text-neutral-400">
            <span>DAUBERT / FRE 702 STANDARDS</span>
          </div>
        </div>

        <div className="flex items-center gap-4 text-neutral-400">
          <div className="hidden lg:flex items-center gap-1 text-[10px] text-neutral-500">
            <span>CHAIN OF CUSTODY:</span>
            <span className="text-emerald-400 font-bold">SHA-256 SEALED</span>
          </div>
          <span className="text-neutral-700 hidden lg:inline">|</span>
          <div className="flex items-center gap-1.5 text-neutral-300 font-bold">
            <Radio className="w-3 h-3 text-rose-400 animate-pulse" />
            <span>{utcTime || '00:00:00 UTC'}</span>
          </div>
        </div>
      </div>

      {/* Primary Navigation Console */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand identity */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-600 via-rose-700 to-rose-950 border border-rose-500/40 flex items-center justify-center text-white shadow-[0_0_15px_rgba(244,63,94,0.25)]">
            <ShieldAlert className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono font-black text-white tracking-wider text-base sm:text-lg uppercase">
                SENTINEL-DF
              </span>
              <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold rounded bg-rose-950 text-rose-300 border border-rose-800/80 tracking-widest uppercase">
                FORENSICS
              </span>
            </div>
            <p className="text-[10px] font-mono text-neutral-400 hidden xl:block">
              Deepfake Detection for Digital Forensics: Identifying Manipulated Media & Preserving Evidence
            </p>
          </div>
        </div>

        {/* Primary Forensic Workflow Tabs */}
        <div className="flex items-center bg-neutral-900 rounded-xl p-1 border border-neutral-800 gap-1 text-xs font-mono overflow-x-auto max-w-full">
          {/* 1. Detection Studio */}
          <button
            onClick={() => setActiveTab('detect')}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'detect'
                ? 'bg-rose-600 text-white font-bold shadow-md shadow-rose-900/30'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60'
            }`}
          >
            <Video className="w-3.5 h-3.5" />
            <span>DETECTION</span>
          </button>

          {/* 2. Verification Lab */}
          <button
            onClick={() => setActiveTab('verify')}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'verify'
                ? 'bg-sky-600 text-white font-bold shadow-md shadow-sky-900/30'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60'
            }`}
          >
            <GitCompare className="w-3.5 h-3.5" />
            <span>VERIFICATION</span>
          </button>

          {/* 3. Evidence Locker */}
          <button
            onClick={() => setActiveTab('evidence')}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'evidence'
                ? 'bg-emerald-600 text-white font-bold shadow-md shadow-emerald-900/30'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60'
            }`}
          >
            <FolderLock className="w-3.5 h-3.5" />
            <span>EVIDENCE</span>
          </button>
        </div>

        {/* Secondary: Benchmarks, Python, Model selector */}
        <div className="hidden lg:flex items-center gap-2 pl-2 border-l border-neutral-800 shrink-0">
          <button
            onClick={() => setActiveTab('models')}
            className={`p-2 rounded-lg transition-all text-neutral-400 hover:text-white hover:bg-neutral-800 ${
              activeTab === 'models' ? 'text-white bg-neutral-800 font-bold' : ''
            }`}
            title="Model Benchmarks"
          >
            <Layers className="w-4 h-4" />
          </button>

          <button
            onClick={() => setActiveTab('code')}
            className={`p-2 rounded-lg transition-all text-neutral-400 hover:text-white hover:bg-neutral-800 ${
              activeTab === 'code' ? 'text-white bg-neutral-800 font-bold' : ''
            }`}
            title="PyTorch Source Code"
          >
            <Code2 className="w-4 h-4" />
          </button>

          <div className="text-right font-mono ml-1">
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value as ModelArchId)}
              className="text-[11px] font-mono font-bold bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-neutral-700 rounded-lg px-2 py-1 focus:outline-none focus:border-rose-500 cursor-pointer"
            >
              {MODEL_BENCHMARKS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name.split(' (')[0]}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </header>
  );
};

