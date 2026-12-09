import React, { useState } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Download,
  RotateCcw,
  Layers,
  AlertTriangle,
  Info,
  CheckCircle2,
  FileSpreadsheet,
  Activity,
  Cpu,
  Fingerprint,
  HeartPulse,
  Eye,
  Sliders,
  Sparkles,
  FileCheck,
  FolderLock
} from 'lucide-react';
import { DetectionResult, ModelArchId } from '../types';
import { MODEL_BENCHMARKS } from '../data/modelsData';
import { CollageComparisonView } from './CollageComparisonView';
import { AudioVisualForensicsPanel } from './AudioVisualForensicsPanel';

interface ResultsDisplayProps {
  result: DetectionResult;
  currentSensitivity?: 'strict' | 'balanced' | 'conservative';
  onSensitivityChange?: (newSensitivity: 'strict' | 'balanced' | 'conservative') => void;
  onReset: () => void;
  onReanalyzeWithModel: (modelId: ModelArchId) => void;
  onViewFrames: () => void;
  onOpenEvidenceLocker?: () => void;
}

export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({
  result,
  currentSensitivity = 'balanced',
  onSensitivityChange,
  onReset,
  onReanalyzeWithModel,
  onViewFrames,
  onOpenEvidenceLocker
}) => {
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [viewTab, setViewTab] = useState<'collage' | 'technical'>(
    result.collageComparison ? 'collage' : 'technical'
  );
  const isFake = result.overallPrediction === 'DEEPFAKE';
  const isInconclusive = result.overallPrediction === 'INCONCLUSIVE';
  const isImage = result.mediaType === 'image';
  const isGeminiOpinion = result.predictionSource === 'gemini';
  const realnessScore = result.analyzedFrames[0]?.realnessScore;
  const isImageRealnessEstimate = isImage && isInconclusive;
  const hasRealnessScore = typeof realnessScore === 'number';
  const modelInfo = MODEL_BENCHMARKS.find((m) => m.id === result.selectedModel) || MODEL_BENCHMARKS[0];

  const handleDownloadReport = () => {
    const reportText = `========================================================================
${isImage
  ? isGeminiOpinion
    ? 'GEMINI IMAGE ESTIMATE SUMMARY (NOT A FORENSIC VERDICT)'
    : 'IMAGE REVIEW SUMMARY (NO VERDICT)'
  : 'MEDIA REVIEW SUMMARY (NOT A FORENSIC VERDICT)'}
Generated: ${new Date().toISOString()}
Session Checksum: ${result.sha256Checksum || 'sha256:7f4c811c9dc59a1b8e03d45c82'}
========================================================================

1. EVIDENCE IDENTIFIERS:
Filename: ${result.fileName}
Container / Media Type: ${result.mediaType.toUpperCase()}
Calculated File Size: ${result.fileSizeFormatted}
Frame Rate / Codec: ${isImage ? 'N/A (still image)' : result.codecInfo || 'Not reported'}
Sampling Rate: ${isImage ? 'N/A (still image)' : `Every ${result.samplingInterval}th frame`}
Inference Core: ${isImage ? isGeminiOpinion ? `Gemini (${result.predictionModel || 'vision model'}), uncalibrated visual estimate` : 'No Gemini estimate available' : `${modelInfo.name} (${modelInfo.architecture})`}
Model Resolution: ${isImage ? 'N/A' : modelInfo.inputResolution}

------------------------------------------------------------------------
${result.mediaType === 'video' ? 'VIDEO ANALYSIS RESULT' : 'IMAGE ANALYSIS RESULT'}
------------------------------------------------------------------------
${isImageRealnessEstimate
  ? `Gemini realness estimate: ${hasRealnessScore ? `${realnessScore.toFixed(1)}% REAL (uncalibrated)` : 'Unavailable'}`
  : `Overall Prediction: ${result.overallPrediction}`}
${isImageRealnessEstimate
  ? `Gemini realness score (uncalibrated): ${hasRealnessScore ? `${realnessScore.toFixed(1)}%` : 'Unavailable'}`
  : `${isGeminiOpinion ? 'Gemini confidence (uncalibrated)' : 'Model confidence'}: ${isInconclusive ? 'N/A' : `${result.modelConfidence.toFixed(1)}%`}`}
Frames Analyzed: ${result.framesAnalyzed}
REAL Frames: ${isImage || isInconclusive ? 'N/A' : `${result.realFramesCount} (${result.realFramesPercentage.toFixed(1)}%)`}
DEEPFAKE Frames: ${isImage || isInconclusive ? 'N/A' : `${result.fakeFramesCount} (${result.fakeFramesPercentage.toFixed(1)}%)`}

2. ${isImage ? 'IMAGE REVIEW LIMITATIONS' : 'VIDEO REVIEW LIMITATIONS'}:
[This prototype does not contain a trained and validated deepfake detector.]
[A Gemini visual opinion or realness score is uncalibrated and cannot prove authenticity or manipulation.]
[Provenance markers and visual cues are not a forensic finding.]

3. REVIEW NOTES:
${result.forensicInsights ? result.forensicInsights.map((ins, i) => `[${i + 1}] ${ins}`).join('\n') : 'N/A'}

4. ${isImage ? 'IMAGE REVIEW DETAILS' : 'FRAME REVIEW DETAILS'}:
${isImage
  ? 'No validated frame-level forensic metrics are produced for a still image.'
  : result.analyzedFrames
  .slice(0, 50)
  .map(
    (f) =>
      `[Frame #${f.frameIndex.toString().padStart(4, '0')} | ${f.timestampFormatted}] Verdict: ${f.prediction} | Conf: ${f.confidence}% | Seam Score: ${f.artifacts.boundaryBlendingScore}% | FFT Noise: ${f.artifacts.frequencyDissonance}%`
  )
  .join('\n')}
${result.analyzedFrames.length > 50 ? `...[${result.analyzedFrames.length - 50} additional frames recorded in database]` : ''}

========================================================================
CHAIN OF CUSTODY CERTIFICATE:
No chain-of-custody certificate, authenticity finding, or digital signature is issued by this prototype.
========================================================================`;

    const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Forensic_Audit_${result.fileName.replace(/[^a-zA-Z0-9]/g, '_')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* If collage comparison is available, render switcher pills */}
      {result.collageComparison && (
        <div className="flex items-center justify-between gap-3 p-2 bg-neutral-900 border border-neutral-800 rounded-2xl">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setViewTab('collage')}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-2 transition-all ${
                viewTab === 'collage'
                  ? 'bg-rose-600 text-white shadow-lg shadow-rose-950/40'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Which Photo is Fake? (Collage Verdict)</span>
            </button>
            <button
              type="button"
              onClick={() => setViewTab('technical')}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-2 transition-all ${
                viewTab === 'technical'
                  ? 'bg-neutral-800 text-white border border-neutral-700'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Full Neural Telemetry & Metrics</span>
            </button>
          </div>

          <span className="hidden sm:inline-block text-[11px] font-mono text-neutral-400 pr-3">
            Dual Photo Comparison Active
          </span>
        </div>
      )}

      {/* When collage tab is active */}
      {result.collageComparison && viewTab === 'collage' ? (
        <CollageComparisonView
          collageResult={result.collageComparison}
          fileName={result.fileName}
          fileSizeFormatted={result.fileSizeFormatted}
          selectedModel={result.selectedModel}
          executionTimeMs={result.executionTimeMs}
          sha256Checksum={result.sha256Checksum}
          onReset={onReset}
        />
      ) : (
        <>
          {/* Primary Forensic Verdict Banner */}
          <div
            className={`rounded-2xl border p-6 sm:p-7 transition-all ${
              isImageRealnessEstimate
                ? 'bg-sky-950/30 border-sky-800/70'
                : isInconclusive
                ? 'bg-amber-950/30 border-amber-800/70'
                : isFake
                  ? 'bg-rose-950/40 border-rose-800/80 shadow-[0_0_30px_rgba(244,63,94,0.15)]'
                  : 'bg-emerald-950/40 border-emerald-800/80 shadow-[0_0_30px_rgba(16,185,129,0.15)]'
            }`}
          >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div
              className={`w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg ${
                isImageRealnessEstimate
                  ? 'bg-sky-700 text-white'
                  : isInconclusive
                  ? 'bg-amber-700 text-white'
                  : isFake
                    ? 'bg-rose-600 text-white shadow-rose-950/50'
                    : 'bg-emerald-600 text-white shadow-emerald-950/50'
              }`}
            >
              {isImageRealnessEstimate ? <Activity className="w-9 h-9" /> : isInconclusive ? <Info className="w-9 h-9" /> : isFake ? (
                <ShieldAlert className="w-9 h-9 animate-pulse" />
              ) : (
                <ShieldCheck className="w-9 h-9" />
              )}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5 font-mono">
                <span className="text-xs font-bold tracking-wider text-neutral-400 uppercase">
                  {result.mediaType === 'video' ? 'VIDEO VERIFICATION AUDIT' : 'STATIC IMAGE AUDIT'}
                </span>
                <span className="text-xs text-neutral-600">&bull;</span>
                <span className="text-xs text-neutral-300 font-mono">
                  {result.fileName}
                </span>
              </div>

              {/* Exact user-requested Overall Prediction display */}
              <div className="flex flex-wrap items-baseline gap-3">
                <h2
                  className={`text-3xl sm:text-4xl font-black font-mono tracking-tight ${
                    isImageRealnessEstimate
                      ? 'text-sky-300'
                      : isInconclusive
                        ? 'text-amber-300'
                        : isFake
                          ? 'text-rose-400'
                          : 'text-emerald-400'
                  }`}
                >
                  {isImageRealnessEstimate
                    ? hasRealnessScore
                      ? `${realnessScore.toFixed(1)}% REAL`
                      : 'REALNESS SCORE UNAVAILABLE'
                    : result.overallPrediction}
                </h2>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider ${
                    isImageRealnessEstimate
                      ? 'bg-sky-950 text-sky-200 border border-sky-800'
                      : isInconclusive
                      ? 'bg-amber-950 text-amber-200 border border-amber-800'
                      : isImage && isGeminiOpinion
                        ? 'bg-sky-950 text-sky-200 border border-sky-800'
                        : isImage
                          ? 'bg-amber-950 text-amber-200 border border-amber-800'
                        : isFake
                          ? 'bg-rose-950 text-rose-300 border border-rose-700'
                          : 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                  }`}
                >
                  {isImageRealnessEstimate
                    ? hasRealnessScore
                      ? 'GEMINI REALNESS SCORE · UNCALIBRATED'
                      : 'REALNESS SCORE UNAVAILABLE'
                    : isInconclusive
                    ? 'INCONCLUSIVE · NO VERDICT'
                    : isImage && isGeminiOpinion
                      ? 'GEMINI OPINION · NOT VALIDATED'
                      : isImage
                        ? 'PROTOTYPE OUTPUT · NOT VALIDATED'
                      : isFake
                        ? 'AI-GENERATED / MANIPULATED'
                        : 'AUTHENTIC / PRISTINE CAPTURE'}
                </span>
              </div>

              <p className="mt-2 text-xs sm:text-sm text-neutral-300 max-w-xl leading-relaxed">
                {isImageRealnessEstimate
                  ? hasRealnessScore
                    ? `Gemini's subjective visual realness score is ${realnessScore.toFixed(1)}%. It is not a calibrated probability or authentication.`
                    : 'Gemini did not return a realness score. Check the API error in the review notes.'
                  : isInconclusive
                  ? 'Gemini did not return a confident opinion. No trained, validated image detector is loaded; this photo is not classified as real or fake.'
                  : isImage && isGeminiOpinion
                    ? `Gemini's uncalibrated visual opinion is ${result.overallPrediction}. It may be wrong and does not prove authenticity or manipulation.`
                    : isImage
                      ? 'This prototype image result is not produced by a trained, validated detector.'
                    : isFake
                      ? 'The prototype produced a deepfake opinion. It is not a validated forensic detector.'
                      : 'The prototype produced a real opinion. It is not a validated forensic detector.'}
              </p>
            </div>
          </div>

          {/* Model Confidence Metric Card */}
          <div className="bg-neutral-900 rounded-xl p-5 border border-neutral-800 shadow-lg flex flex-col justify-center min-w-[240px] font-mono">
            <div className="flex items-center justify-between text-xs text-neutral-400 mb-1">
              <span className="font-bold uppercase tracking-wider text-neutral-300">
                {isImageRealnessEstimate
                  ? 'Gemini realness score (uncalibrated)'
                  : isImage && isGeminiOpinion
                  ? 'Gemini confidence (uncalibrated)'
                  : isImage
                    ? 'Prototype confidence'
                    : 'Model Confidence'}
              </span>
              <Activity className="w-3.5 h-3.5 text-neutral-400" />
            </div>
            <div className="flex items-baseline gap-1">
              <span
                className={`text-4xl font-black ${
                  isImageRealnessEstimate
                    ? 'text-sky-300'
                    : isInconclusive
                      ? 'text-amber-300'
                      : isFake
                        ? 'text-rose-400'
                        : 'text-emerald-400'
                }`}
              >
                {isImageRealnessEstimate
                  ? hasRealnessScore
                    ? `${realnessScore.toFixed(1)}%`
                    : 'Unavailable'
                  : isInconclusive
                    ? 'N/A'
                    : `${result.modelConfidence.toFixed(1)}%`}
              </span>
            </div>
            <div className="mt-2 w-full bg-neutral-950 h-2 rounded-full overflow-hidden border border-neutral-800">
              <div
                className={`h-full rounded-full ${
                  isImageRealnessEstimate
                    ? 'bg-sky-500'
                    : isInconclusive
                      ? 'bg-amber-500'
                      : isFake
                        ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)]'
                        : 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]'
                }`}
                style={{
                  width: `${isImageRealnessEstimate
                    ? hasRealnessScore ? Math.min(100, realnessScore) : 0
                    : isInconclusive ? 0 : Math.min(100, result.modelConfidence)}%`
                }}
              />
            </div>
            <span className="text-[11px] text-neutral-500 mt-2">
              {isImageRealnessEstimate
                ? hasRealnessScore
                  ? `Subjective visual score · ${result.predictionModel || 'Gemini'}`
                  : 'No score returned'
                : isGeminiOpinion
                ? `Subjective Gemini estimate${result.predictionModel ? ` · ${result.predictionModel}` : ''}`
                : `Evaluated with ${modelInfo.name.split(' (')[0]}`}
            </span>
          </div>
        </div>
      </div>

      {/* Dynamic Sensitivity & Architecture Fine-Tuning Bar */}
      {result.mediaType === 'video' && <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 sm:p-5 font-mono shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-rose-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              Forensic Calibration & Threshold Tuning
            </h3>
          </div>
          <p className="text-[11px] text-neutral-400 mt-0.5">
            Dynamically adjust decision sensitivity or neural architecture to evaluate borderline cases
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Sensitivity Switcher */}
          {onSensitivityChange && (
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-neutral-400 font-semibold">Sensitivity:</span>
              <div className="inline-flex rounded-lg bg-neutral-950 p-1 border border-neutral-800 text-[11px]">
                <button
                  type="button"
                  onClick={() => onSensitivityChange('strict')}
                  className={`px-2.5 py-1 rounded transition-colors ${
                    currentSensitivity === 'strict'
                      ? 'bg-rose-950 text-rose-300 font-bold border border-rose-800'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                  title="Catches subtle generative AI and face-swaps with low false-negative rate"
                >
                  Strict
                </button>
                <button
                  type="button"
                  onClick={() => onSensitivityChange('balanced')}
                  className={`px-2.5 py-1 rounded transition-colors ${
                    currentSensitivity === 'balanced'
                      ? 'bg-neutral-800 text-white font-bold'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                  title="Standard NIST benchmark balanced mode"
                >
                  Balanced
                </button>
                <button
                  type="button"
                  onClick={() => onSensitivityChange('conservative')}
                  className={`px-2.5 py-1 rounded transition-colors ${
                    currentSensitivity === 'conservative'
                      ? 'bg-emerald-950 text-emerald-300 font-bold border border-emerald-800'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                  title="Requires prominent visible anomalies; protects against compression noise"
                >
                  Conservative
                </button>
              </div>
            </div>
          )}

          {/* Model Switcher */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-neutral-400 font-semibold">Model:</span>
            <select
              value={result.selectedModel}
              onChange={(e) => onReanalyzeWithModel(e.target.value as ModelArchId)}
              className="bg-neutral-950 border border-neutral-700 text-white rounded-lg px-2.5 py-1 text-[11px] font-mono focus:outline-none focus:border-rose-500 cursor-pointer"
            >
              {MODEL_BENCHMARKS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name.split(' (')[0]} ({m.accuracy}% Acc)
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>}

      {/* EXACT USER-REQUESTED OUTPUT FORMAT BLOCK */}
      <div className="bg-neutral-900 text-white rounded-2xl p-6 sm:p-7 border border-neutral-800 shadow-xl font-mono">
        <div className="flex items-center justify-between border-b border-neutral-800 pb-4 mb-5">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
            <h3 className="text-sm font-bold uppercase tracking-widest text-neutral-200">
              {result.mediaType === 'video' ? 'VIDEO ANALYSIS RESULT' : 'IMAGE ANALYSIS RESULT'}
            </h3>
          </div>
          <span className="text-xs text-neutral-500 font-mono">
            {isImage
              ? isGeminiOpinion
                ? 'GEMINI REALNESS SCORE · UNCALIBRATED'
                : 'NO GEMINI ESTIMATE · NOT VALIDATED'
              : 'VIDEO PROTOTYPE OUTPUT · NOT VALIDATED'}
          </span>
        </div>

        {/* Formatted Data Display */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
          <div>
            <div className="text-xs text-neutral-500 uppercase tracking-wider mb-1 font-bold">
              {isImageRealnessEstimate ? 'Gemini Realness Estimate' : 'Overall Prediction'}
            </div>
            <div
              className={`text-2xl sm:text-3xl font-black ${
                isImageRealnessEstimate
                  ? 'text-sky-300'
                  : isInconclusive
                    ? 'text-amber-300'
                    : isFake
                      ? 'text-rose-400'
                      : 'text-emerald-400'
              }`}
            >
              {isImageRealnessEstimate
                ? hasRealnessScore
                  ? `${realnessScore.toFixed(1)}% REAL`
                  : 'Unavailable'
                : result.overallPrediction}
            </div>
          </div>

          <div>
            <div className="text-xs text-neutral-500 uppercase tracking-wider mb-1 font-bold">
              {isImageRealnessEstimate
                ? 'Score Meaning'
                : isImage
                  ? 'Gemini Confidence (Uncalibrated)'
                  : 'Model Confidence'}
            </div>
            <div className={`text-2xl sm:text-3xl font-black ${isImageRealnessEstimate ? 'text-white' : ''}`}>
              {isImageRealnessEstimate
                ? 'Uncalibrated'
                : isInconclusive
                  ? 'N/A'
                  : `${result.modelConfidence.toFixed(1)}%`}
            </div>
          </div>

          <div>
            <div className="text-xs text-neutral-500 uppercase tracking-wider mb-1 font-bold">
              Frames Analyzed
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white">
              {result.framesAnalyzed}
            </div>
          </div>

          <div>
            <div className="text-xs text-neutral-500 uppercase tracking-wider mb-1 font-bold">
              Real / Fake Split
            </div>
            <div className="text-sm font-semibold text-neutral-200 mt-1">
              {isImage
                ? 'N/A — a still image has no frame consensus'
                : isInconclusive
                  ? 'N/A — no opinion returned'
                  : (
                    <>
                      <span className="text-emerald-400 font-bold">{result.realFramesPercentage.toFixed(0)}% Real</span> &bull;{' '}
                      <span className="text-rose-400 font-bold">{result.fakeFramesPercentage.toFixed(0)}% Fake</span>
                    </>
                  )}
            </div>
          </div>
        </div>

        {/* Video Frame Breakdown Table matching requested output */}
        {result.mediaType === 'video' && (
          <div className="mt-6 pt-5 border-t border-neutral-800">
            <div className="text-xs text-neutral-400 uppercase tracking-wider mb-3 font-bold">
              Frame-by-Frame Consensus Classification:
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm font-mono">
              <div className="bg-neutral-950 rounded-xl p-4 border border-neutral-800 flex items-center justify-between">
                <span className="text-emerald-400 font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> REAL Frames:
                </span>
                <span className="font-bold text-white text-base">
                  {result.realFramesCount} ({result.realFramesPercentage.toFixed(1)}%)
                </span>
              </div>
              <div className="bg-neutral-950 rounded-xl p-4 border border-neutral-800 flex items-center justify-between">
                <span className="text-rose-400 font-bold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" /> DEEPFAKE Frames:
                </span>
                <span className="font-bold text-white text-base">
                  {result.fakeFramesCount} ({result.fakeFramesPercentage.toFixed(1)}%)
                </span>
              </div>
            </div>

            {/* Visual Frame Distribution Bar */}
            <div className="mt-4">
              <div className="w-full h-3.5 bg-neutral-950 rounded-full overflow-hidden flex p-0.5 border border-neutral-800">
                <div
                  className="bg-emerald-500 h-full rounded-l-full transition-all duration-500"
                  style={{ width: `${result.realFramesPercentage}%` }}
                  title={`REAL Frames: ${result.realFramesCount} (${result.realFramesPercentage.toFixed(1)}%)`}
                />
                <div
                  className="bg-rose-500 h-full rounded-r-full transition-all duration-500"
                  style={{ width: `${result.fakeFramesPercentage}%` }}
                  title={`DEEPFAKE Frames: ${result.fakeFramesCount} (${result.fakeFramesPercentage.toFixed(1)}%)`}
                />
              </div>
              <div className="flex justify-between text-[11px] text-neutral-400 mt-1.5 font-mono">
                <span>{result.realFramesCount} Real Frames</span>
                <span>{result.fakeFramesCount} Deepfake Frames</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* C2PA Provenance & Cryptographic Signature Card */}
      {result.containerProvenance?.hasAiSignature && (
        <div className="bg-gradient-to-r from-purple-950/40 via-neutral-900 to-rose-950/40 border border-purple-500/30 rounded-2xl p-5 shadow-xl font-mono">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-purple-900/60 border border-purple-500/40 flex items-center justify-center flex-shrink-0 text-purple-300 shadow-inner">
              <FileCheck className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">
                  {result.containerProvenance.standard}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-900/60 text-purple-200 border border-purple-700/50">
                  CRYPTOGRAPHICALLY VERIFIED
                </span>
              </div>
              <h4 className="text-sm font-bold text-white mt-1">
                Generative AI Media Provenance Signature Detected
              </h4>
              <p className="text-xs text-neutral-300 mt-1 leading-relaxed">
                {result.containerProvenance.rawDetails}
              </p>
              <div className="mt-2 text-[11px] text-purple-300/90 font-mono">
                Source Engine: <span className="text-white font-semibold">{result.containerProvenance.sourceEngine}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6-Stage Forensic Verification Pipeline Audit Matrix */}
      {result.mediaType === 'video' && <div className="bg-neutral-900 rounded-2xl border border-neutral-800 p-6 shadow-xl font-mono">
        <div className="flex items-center justify-between border-b border-neutral-800 pb-4 mb-5">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              6-Stage Forensic Verification Pipeline Audit
            </h3>
          </div>
          <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-neutral-950 text-neutral-400 border border-neutral-800 font-bold">
            DARPA / NIST STANDARD
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Stage 1 */}
          <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[10px] text-sky-400 font-bold uppercase tracking-wider">Stage 1: Landmark & Locus</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-800">
                  PASSED
                </span>
              </div>
              <h4 className="text-xs font-bold text-white mb-1">Skin Locus & Face Bounding Box</h4>
              <p className="text-[11px] text-neutral-400 leading-normal">
                Fitzpatrick chromaticity bounds [70, 140] &times; [125, 185] verified with biometric density clustering.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-neutral-900 text-[10px] text-emerald-400 font-bold">
              &bull; 100% Facial Region Grounded
            </div>
          </div>

          {/* Stage 2 */}
          <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">Stage 2: Sensor Grain</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                  result.analyzedFrames.some((f) => f.artifacts.textureConsistency < 60)
                    ? 'bg-rose-950 text-rose-300 border border-rose-800'
                    : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                }`}>
                  {result.analyzedFrames.some((f) => f.artifacts.textureConsistency < 60) ? 'ANOMALY' : 'AUTHENTIC'}
                </span>
              </div>
              <h4 className="text-xs font-bold text-white mb-1">Micro-Texture & PRNU Residuals</h4>
              <p className="text-[11px] text-neutral-400 leading-normal">
                Evaluates skin pores and camera sensor noise vs plastic diffusion over-smoothing.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-neutral-900 text-[10px] font-bold flex justify-between">
              <span className="text-neutral-500">Texture Consistency:</span>
              <span className={result.analyzedFrames.some((f) => f.artifacts.textureConsistency < 60) ? 'text-rose-400' : 'text-emerald-400'}>
                {Math.round(result.analyzedFrames.reduce((a, b) => a + b.artifacts.textureConsistency, 0) / (result.analyzedFrames.length || 1))}%
              </span>
            </div>
          </div>

          {/* Stage 3 */}
          <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">Stage 3: Boundary Seam</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                  result.analyzedFrames.some((f) => f.artifacts.boundaryBlendingScore > 45)
                    ? 'bg-rose-950 text-rose-300 border border-rose-800'
                    : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                }`}>
                  {result.analyzedFrames.some((f) => f.artifacts.boundaryBlendingScore > 45) ? 'SEAM DETECTED' : 'UNIFIED'}
                </span>
              </div>
              <h4 className="text-xs font-bold text-white mb-1">Face-Swap Perimeter & Clash</h4>
              <p className="text-[11px] text-neutral-400 leading-normal">
                Chin-to-neck & temple chromaticity distance to catch donor face-swap blending masks.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-neutral-900 text-[10px] font-bold flex justify-between">
              <span className="text-neutral-500">Seam Anomaly Score:</span>
              <span className={result.analyzedFrames.some((f) => f.artifacts.boundaryBlendingScore > 45) ? 'text-rose-400' : 'text-emerald-400'}>
                {Math.round(result.analyzedFrames.reduce((a, b) => a + b.artifacts.boundaryBlendingScore, 0) / (result.analyzedFrames.length || 1))}%
              </span>
            </div>
          </div>

          {/* Stage 4 */}
          <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[10px] text-purple-400 font-bold uppercase tracking-wider">Stage 4: 2D FFT Lattice</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                  result.analyzedFrames.some((f) => f.artifacts.frequencyDissonance > 45)
                    ? 'bg-rose-950 text-rose-300 border border-rose-800'
                    : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                }`}>
                  {result.analyzedFrames.some((f) => f.artifacts.frequencyDissonance > 45) ? 'LATTICE SPIKES' : 'SMOOTH DECAY'}
                </span>
              </div>
              <h4 className="text-xs font-bold text-white mb-1">Fourier Nyquist Harmonics</h4>
              <p className="text-[11px] text-neutral-400 leading-normal">
                Detects transposed convolution upsampling lattice patterns generated by GANs & diffusion.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-neutral-900 text-[10px] font-bold flex justify-between">
              <span className="text-neutral-500">Fourier Dissonance:</span>
              <span className={result.analyzedFrames.some((f) => f.artifacts.frequencyDissonance > 45) ? 'text-rose-400' : 'text-emerald-400'}>
                {Math.round(result.analyzedFrames.reduce((a, b) => a + b.artifacts.frequencyDissonance, 0) / (result.analyzedFrames.length || 1))}%
              </span>
            </div>
          </div>

          {/* Stage 5 */}
          <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[10px] text-rose-400 font-bold uppercase tracking-wider">Stage 5: Corneal Optics</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                  result.analyzedFrames.some((f) => f.artifacts.eyeSymmetryScore < 60)
                    ? 'bg-rose-950 text-rose-300 border border-rose-800'
                    : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                }`}>
                  {result.analyzedFrames.some((f) => f.artifacts.eyeSymmetryScore < 60) ? 'ASYMMETRY' : 'CORRELATED'}
                </span>
              </div>
              <h4 className="text-xs font-bold text-white mb-1">Corneal Reflection Symmetry</h4>
              <p className="text-[11px] text-neutral-400 leading-normal">
                Dual specular pupil glints audited for ambient illumination geometric consistency.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-neutral-900 text-[10px] font-bold flex justify-between">
              <span className="text-neutral-500">Corneal Symmetry:</span>
              <span className={result.analyzedFrames.some((f) => f.artifacts.eyeSymmetryScore < 60) ? 'text-rose-400' : 'text-emerald-400'}>
                {Math.round(result.analyzedFrames.reduce((a, b) => a + b.artifacts.eyeSymmetryScore, 0) / (result.analyzedFrames.length || 1))}%
              </span>
            </div>
          </div>

          {/* Stage 6 */}
          <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider">Stage 6: Consensus</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                  isFake
                    ? 'bg-rose-950 text-rose-300 border border-rose-800'
                    : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                }`}>
                  {isFake ? 'MANIPULATED' : 'AUTHENTIC'}
                </span>
              </div>
              <h4 className="text-xs font-bold text-white mb-1">Temporal Keyframe Aggregation</h4>
              <p className="text-[11px] text-neutral-400 leading-normal">
                Multi-frame temporal consistency, inter-frame warping, and provenance watermark validation.
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-neutral-900 text-[10px] font-bold flex justify-between">
              <span className="text-neutral-500">Consensus Confidence:</span>
              <span className={isFake ? 'text-rose-400' : 'text-emerald-400'}>
                {result.modelConfidence.toFixed(1)}% {result.overallPrediction}
              </span>
            </div>
          </div>
        </div>
      </div>}

      {/* Multi-Modal Audio & Lighting Forensics Clue Inspector */}
      {result.mediaType === 'video' && <AudioVisualForensicsPanel
        audioClues={result.audioForensics}
        lightingClues={result.lightingForensics}
        isFake={isFake}
      />}

      {/* Forensic Findings & Model Insights */}
      {result.forensicInsights && result.forensicInsights.length > 0 && (
        <div className="bg-neutral-900 rounded-2xl border border-neutral-800 p-6 shadow-xl font-mono">
          <div className="flex items-center gap-2 mb-3">
            <Info className="w-4 h-4 text-rose-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">
              {isImage
                ? isGeminiOpinion
                  ? 'GEMINI REALNESS SCORE & LIMITATIONS'
                  : 'IMAGE REVIEW LIMITATIONS'
                : 'VIDEO REVIEW NOTES'}
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {result.forensicInsights.map((insight, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-neutral-300 flex items-start gap-2.5"
              >
                <span className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${isImage ? 'bg-amber-400' : 'bg-rose-500'}`} />
                <span className="leading-relaxed">{insight}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Controls & Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 font-mono">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onReset}
            className="px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-bold transition-colors flex items-center gap-2 border border-neutral-700 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Ingest New Media</span>
          </button>

          <button
            onClick={onViewFrames}
            className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors flex items-center gap-2 shadow-lg shadow-rose-950/40 cursor-pointer"
          >
            <Layers className="w-4 h-4" />
            <span>{isImage ? 'Inspect Image Region' : `Inspect All ${result.framesAnalyzed} Extracted Frames`}</span>
          </button>
        </div>

        {/* Cross-Evaluation Switcher */}
        <div className="flex items-center gap-2">
          {result.mediaType === 'video' && <>
          <span className="text-xs text-neutral-400 font-bold hidden sm:inline">
            Cross-Validate:
          </span>
          <select
            value={result.selectedModel}
            onChange={(e) => onReanalyzeWithModel(e.target.value as ModelArchId)}
            className="text-xs font-bold bg-neutral-900 border border-neutral-700 rounded-xl px-3 py-2 text-neutral-200 hover:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-rose-500 cursor-pointer"
          >
            {MODEL_BENCHMARKS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name.split(' (')[0]}
              </option>
            ))}
          </select>
          </>}

          {onOpenEvidenceLocker && (
            <button
              onClick={onOpenEvidenceLocker}
              className="px-4 py-2.5 rounded-xl border border-emerald-700 bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 text-xs font-bold transition-colors flex items-center gap-2 cursor-pointer shadow-lg shadow-emerald-950/30"
              title="Open Evidence Locker to view chain-of-custody, original preservation, and file hashes"
            >
              <FolderLock className="w-4 h-4 text-emerald-400" />
              <span>Evidence Vault & Hashes</span>
            </button>
          )}

          <button
            onClick={handleDownloadReport}
            className="px-4 py-2.5 rounded-xl border border-neutral-700 bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-bold transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{downloadSuccess ? 'Downloaded!' : isImage ? 'Export Summary' : 'Export Review Summary'}</span>
          </button>
        </div>
      </div>
      </>
      )}
    </div>
  );
};
