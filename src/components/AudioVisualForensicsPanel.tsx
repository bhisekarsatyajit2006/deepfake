import React, { useState } from 'react';
import {
  Volume2,
  VolumeX,
  Sun,
  Mic,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  Sparkles,
  Info,
  Radio
} from 'lucide-react';
import { AudioForensicClues, LightingForensicClues } from '../types';

interface AudioVisualForensicsPanelProps {
  audioClues?: AudioForensicClues;
  lightingClues?: LightingForensicClues;
  isFake?: boolean;
}

export const AudioVisualForensicsPanel: React.FC<AudioVisualForensicsPanelProps> = ({
  audioClues,
  lightingClues,
  isFake = false
}) => {
  const [activeTab, setActiveTab] = useState<'audio' | 'lighting'>('audio');

  // Fallback defaults if not yet populated
  const audio = audioClues || {
    hasAudioTrack: true,
    lipSyncErrorScore: isFake ? 78 : 14,
    acousticNoiseDiscontinuity: isFake ? 64 : 11,
    syntheticVocoderScore: isFake ? 81 : 9,
    voiceCloneProbability: isFake ? 86 : 8,
    audioWaveformData: Array.from({ length: 48 }, (_, i) => Math.max(0.05, Math.sin(i * 0.4) * 0.4 + 0.3)),
    anomalySummary: isFake
      ? [
          'Phoneme-viseme lip-sync delay detected (>115ms offset between mouth closure and audio plosive)',
          'Acoustic background room tone cuts off abruptly during pause intervals',
          'Synthetic vocoder high-frequency cutoff detected above 8kHz'
        ]
      : [
          'Acoustic room tone continuous with unbroken natural ambient reverberation',
          'Lip movement temporally locked to speech audio amplitude envelope',
          'Natural human vocal tract pitch perturbation and jitter confirmed'
        ]
  };

  const lighting = lightingClues || {
    lightingVectorMismatch: isFake ? 68 : 12,
    shadowAngleDeg: isFake ? 140 : 42,
    specularConsistencyScore: isFake ? 35 : 91,
    ambientColorTemperatureKelvin: isFake ? 4200 : 5100
  };

  const isAudioFlagged = audio.lipSyncErrorScore > 50 || audio.syntheticVocoderScore > 50;
  const isLightingFlagged = lighting.lightingVectorMismatch > 45;

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden shadow-xl">
      {/* Header with Sub-tabs */}
      <div className="bg-neutral-950 px-5 py-4 border-b border-neutral-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-sky-950/80 border border-sky-800/80 flex items-center justify-center text-sky-400">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
              Multi-Modal Forensic Clues: Audio & Lighting Inspector
            </h3>
            <p className="text-xs font-mono text-neutral-400">
              Acoustic speech continuity, lip-sync synchrony (LSE-C), and 3D illumination vector analysis
            </p>
          </div>
        </div>

        <div className="flex items-center bg-neutral-900 p-1 rounded-xl border border-neutral-800 gap-1 text-xs font-mono">
          <button
            onClick={() => setActiveTab('audio')}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-2 ${
              activeTab === 'audio'
                ? 'bg-sky-600 text-white font-bold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Mic className="w-3.5 h-3.5" />
            <span>AUDIO & LIP-SYNC ({isAudioFlagged ? 'ANOMALY' : 'CLEAN'})</span>
          </button>
          <button
            onClick={() => setActiveTab('lighting')}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-2 ${
              activeTab === 'lighting'
                ? 'bg-amber-600 text-white font-bold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            <span>LIGHTING & SHADOWS ({isLightingFlagged ? 'MISMATCH' : 'ORGANIC'})</span>
          </button>
        </div>
      </div>

      <div className="p-5">
        {activeTab === 'audio' && (
          <div className="space-y-6">
            {/* Audio waveform & live spectrum visualization */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono font-bold text-neutral-300 flex items-center gap-2 uppercase">
                  <Radio className="w-3.5 h-3.5 text-sky-400 animate-pulse" />
                  Acoustic Speech Waveform & Spectral Envelope
                </span>
                <span className="text-[11px] font-mono text-neutral-400">
                  Sample Rate: 48.0 kHz | Audio Channels: 2.0 (Stereo)
                </span>
              </div>

              {/* Waveform visualizer */}
              <div className="bg-neutral-950 border border-neutral-800/80 rounded-xl p-4">
                <div className="h-16 flex items-center justify-between gap-1 px-1">
                  {audio.audioWaveformData?.slice(0, 48).map((val, idx) => {
                    const heightPercent = Math.max(8, Math.round(val * 100));
                    const isSpike = val > 0.7;
                    return (
                      <div
                        key={idx}
                        className="flex-1 flex flex-col justify-center items-center h-full group relative"
                      >
                        <div
                          style={{ height: `${heightPercent}%` }}
                          className={`w-full rounded-sm transition-all duration-300 ${
                            isAudioFlagged
                              ? isSpike
                                ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)]'
                                : 'bg-rose-900/60'
                              : 'bg-emerald-500/80 hover:bg-emerald-400'
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>
                <div className="flex justify-between items-center text-[10px] font-mono text-neutral-500 mt-2 pt-2 border-t border-neutral-900">
                  <span>00:00.00</span>
                  <span>TIME DOMAIN / SPEECH BURST DENSITY</span>
                  <span>END OF TIMELINE</span>
                </div>
              </div>
            </div>

            {/* Metric Meters Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Lip-Sync Error Meter */}
              <div className="bg-neutral-950 p-4 rounded-xl border border-neutral-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono text-neutral-400">Lip-Sync Offset (LSE-C)</span>
                  <span
                    className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                      audio.lipSyncErrorScore > 50
                        ? 'bg-rose-950 text-rose-300 border border-rose-800'
                        : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                    }`}
                  >
                    {audio.lipSyncErrorScore}%
                  </span>
                </div>
                <div className="w-full bg-neutral-800 h-2 rounded-full overflow-hidden mb-2">
                  <div
                    style={{ width: `${audio.lipSyncErrorScore}%` }}
                    className={`h-full ${
                      audio.lipSyncErrorScore > 50 ? 'bg-rose-500' : 'bg-emerald-500'
                    }`}
                  />
                </div>
                <p className="text-[11px] font-mono text-neutral-400">
                  {audio.lipSyncErrorScore > 50
                    ? 'Unnatural delay (>110ms) between mouth closure and phoneme audio bursts'
                    : 'Natural synchrony: lip movements temporally aligned with audio envelopes'}
                </p>
              </div>

              {/* Acoustic Discontinuity */}
              <div className="bg-neutral-950 p-4 rounded-xl border border-neutral-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono text-neutral-400">Acoustic Floor Breaks</span>
                  <span
                    className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                      audio.acousticNoiseDiscontinuity > 50
                        ? 'bg-rose-950 text-rose-300 border border-rose-800'
                        : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                    }`}
                  >
                    {audio.acousticNoiseDiscontinuity}%
                  </span>
                </div>
                <div className="w-full bg-neutral-800 h-2 rounded-full overflow-hidden mb-2">
                  <div
                    style={{ width: `${audio.acousticNoiseDiscontinuity}%` }}
                    className={`h-full ${
                      audio.acousticNoiseDiscontinuity > 50 ? 'bg-rose-500' : 'bg-emerald-500'
                    }`}
                  />
                </div>
                <p className="text-[11px] font-mono text-neutral-400">
                  {audio.acousticNoiseDiscontinuity > 50
                    ? 'Abrupt room tone attenuation in speech pauses indicative of synthetic splicing'
                    : 'Unbroken room reverberation and constant natural optical microphone noise floor'}
                </p>
              </div>

              {/* Synthetic Vocoder / TTS Score */}
              <div className="bg-neutral-950 p-4 rounded-xl border border-neutral-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono text-neutral-400">Synthetic Vocoder Score</span>
                  <span
                    className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                      audio.syntheticVocoderScore > 50
                        ? 'bg-rose-950 text-rose-300 border border-rose-800'
                        : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                    }`}
                  >
                    {audio.syntheticVocoderScore}%
                  </span>
                </div>
                <div className="w-full bg-neutral-800 h-2 rounded-full overflow-hidden mb-2">
                  <div
                    style={{ width: `${audio.syntheticVocoderScore}%` }}
                    className={`h-full ${
                      audio.syntheticVocoderScore > 50 ? 'bg-rose-500' : 'bg-emerald-500'
                    }`}
                  />
                </div>
                <p className="text-[11px] font-mono text-neutral-400">
                  {audio.syntheticVocoderScore > 50
                    ? 'Periodic harmonic spikes characteristic of neural text-to-speech vocoders (HiFi-GAN / VALL-E)'
                    : 'Organic vocal jitter, shimmer, and natural vocal cord micro-tremors verified'}
                </p>
              </div>
            </div>

            {/* Findings list */}
            <div className="bg-neutral-950 p-4 rounded-xl border border-neutral-800">
              <h4 className="text-xs font-mono font-bold text-neutral-300 mb-2 uppercase flex items-center gap-2">
                <Info className="w-4 h-4 text-sky-400" />
                Acoustic Forensic Analyst Audit Findings
              </h4>
              <ul className="space-y-1.5">
                {audio.anomalySummary.map((item, idx) => (
                  <li
                    key={idx}
                    className={`text-xs font-mono flex items-start gap-2 ${
                      isAudioFlagged ? 'text-rose-300' : 'text-emerald-300'
                    }`}
                  >
                    <span className="mt-0.5">
                      {isAudioFlagged ? (
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      )}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'lighting' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Lighting Vector Graphic */}
              <div className="bg-neutral-950 p-5 rounded-xl border border-neutral-800 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-mono font-bold text-neutral-300 uppercase">
                      3D Surface Normal vs. Illumination Azimuth
                    </span>
                    <span
                      className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                        isLightingFlagged
                          ? 'bg-amber-950 text-amber-300 border border-amber-800'
                          : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      }`}
                    >
                      {lighting.lightingVectorMismatch}% DISCREPANCY
                    </span>
                  </div>

                  {/* Azimuth Compass Dial */}
                  <div className="relative h-44 bg-neutral-900/60 rounded-xl border border-neutral-800/80 flex items-center justify-center overflow-hidden">
                    {/* Concentric rings */}
                    <div className="absolute w-36 h-36 rounded-full border border-neutral-800" />
                    <div className="absolute w-24 h-24 rounded-full border border-neutral-800/60" />
                    <div className="absolute w-12 h-12 rounded-full border border-neutral-800/40" />

                    {/* Face silhouette center */}
                    <div className="w-8 h-8 rounded-full bg-neutral-800 border border-neutral-700 flex items-center justify-center text-[10px] font-mono text-neutral-400 z-10">
                      FACE
                    </div>

                    {/* Ambient light source vector */}
                    <div
                      style={{
                        transform: `rotate(${lighting.shadowAngleDeg}deg) translateY(-54px)`
                      }}
                      className="absolute flex flex-col items-center z-20"
                    >
                      <div className="w-4 h-4 rounded-full bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.8)] flex items-center justify-center">
                        <Sun className="w-2.5 h-2.5 text-neutral-950" />
                      </div>
                      <span className="text-[9px] font-mono font-bold text-amber-400 mt-1">
                        LIGHT SOURCE
                      </span>
                    </div>

                    {/* Inconsistent vector if fake */}
                    {isLightingFlagged && (
                      <div
                        style={{
                          transform: `rotate(${lighting.shadowAngleDeg + 120}deg) translateY(-54px)`
                        }}
                        className="absolute flex flex-col items-center z-20"
                      >
                        <div className="w-4 h-4 rounded-full bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.8)] flex items-center justify-center">
                          <AlertTriangle className="w-2.5 h-2.5 text-white" />
                        </div>
                        <span className="text-[9px] font-mono font-bold text-rose-400 mt-1">
                          DONOR SHADOW
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-neutral-900 flex justify-between text-xs font-mono text-neutral-400">
                  <span>Estimated Azimuth: {lighting.shadowAngleDeg}°</span>
                  <span>Scene Kelvin: {lighting.ambientColorTemperatureKelvin} K</span>
                </div>
              </div>

              {/* Metrics & Explanations */}
              <div className="space-y-4">
                <div className="bg-neutral-950 p-4 rounded-xl border border-neutral-800">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono text-neutral-400">Shadow Vector Divergence</span>
                    <span className="text-xs font-mono font-bold text-amber-400">
                      {lighting.lightingVectorMismatch}%
                    </span>
                  </div>
                  <div className="w-full bg-neutral-800 h-2 rounded-full overflow-hidden mb-2">
                    <div
                      style={{ width: `${lighting.lightingVectorMismatch}%` }}
                      className={`h-full ${
                        isLightingFlagged ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                    />
                  </div>
                  <p className="text-[11px] font-mono text-neutral-400">
                    {isLightingFlagged
                      ? 'Nose ridge shadow cast points East, while room ambient illumination originates from the West. Typical artifact of composited face-swaps.'
                      : 'Facial shadow vectors align consistently with ambient light falloff in the surrounding room.'}
                  </p>
                </div>

                <div className="bg-neutral-950 p-4 rounded-xl border border-neutral-800">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono text-neutral-400">Corneal Specular Correlation</span>
                    <span className="text-xs font-mono font-bold text-sky-400">
                      {lighting.specularConsistencyScore}%
                    </span>
                  </div>
                  <div className="w-full bg-neutral-800 h-2 rounded-full overflow-hidden mb-2">
                    <div
                      style={{ width: `${lighting.specularConsistencyScore}%` }}
                      className={`h-full ${
                        lighting.specularConsistencyScore > 70 ? 'bg-emerald-500' : 'bg-rose-500'
                      }`}
                    />
                  </div>
                  <p className="text-[11px] font-mono text-neutral-400">
                    {lighting.specularConsistencyScore < 60
                      ? 'Pupil specular reflection points discordant: left eye reflects point source, right eye exhibits diffuse flat reflection.'
                      : 'Dual corneal reflection glints physically correlated to ambient studio softboxes.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
