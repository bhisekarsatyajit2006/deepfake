import React, { useState, useEffect } from 'react';
import { FrameAnalysis, MediaType, PredictionLabel } from '../types';
import {
  X,
  ChevronLeft,
  ChevronRight,
  ScanFace,
  Flame,
  Activity,
  Crosshair,
  ShieldAlert,
  ShieldCheck,
  Maximize2,
  Sparkles,
  Loader2,
  Info
} from 'lucide-react';

interface FrameDetailModalProps {
  frame: FrameAnalysis;
  allFrames: FrameAnalysis[];
  mediaType: MediaType;
  isGeminiOpinion?: boolean;
  onClose: () => void;
  onNavigate: (frame: FrameAnalysis) => void;
}

export const FrameDetailModal: React.FC<FrameDetailModalProps> = ({
  frame,
  allFrames,
  mediaType,
  isGeminiOpinion = false,
  onClose,
  onNavigate
}) => {
  const [viewMode, setViewMode] = useState<'crop' | 'heatmap' | 'fft' | 'mesh' | 'raw'>('crop');
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [auditResult, setAuditResult] = useState<{
    prediction?: PredictionLabel;
    confidence?: number;
    realnessScore?: number;
    detectedArtifacts?: string[];
    summary?: string;
  } | null>(null);

  const isFake = frame.prediction === 'DEEPFAKE';
  const isInconclusive = frame.prediction === 'INCONCLUSIVE';
  const isImage = mediaType === 'image';
  const isImageAuditEstimate = isImage && auditResult?.prediction === 'INCONCLUSIVE';

  const currentIndex = allFrames.findIndex((f) => f.frameIndex === frame.frameIndex);
  const prevFrame = currentIndex > 0 ? allFrames[currentIndex - 1] : null;
  const nextFrame = currentIndex < allFrames.length - 1 ? allFrames[currentIndex + 1] : null;

  // Reset audit result when navigating between frames
  useEffect(() => {
    setAuditResult(null);
    setAuditError(null);
  }, [frame.frameIndex]);

  const handleRunAiAudit = async () => {
    setIsAuditing(true);
    setAuditError(null);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 30_000);

    try {
      const res = await fetch('/api/forensic-inspect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: frame.faceCropUrl,
          fullFrameBase64: frame.frameDataUrl,
          modelName: 'EfficientNet-B4',
          mediaType: isImage ? 'image' : 'isolated_video_frame'
        }),
        signal: controller.signal
      });
      const data: unknown = await res.json().catch(() => null);
      if (!res.ok) {
        const message =
          typeof data === 'object' &&
          data !== null &&
          'error' in data &&
          typeof data.error === 'string'
            ? data.error
            : `Gemini request failed (HTTP ${res.status}).`;
        setAuditError(message);
      } else if (
        typeof data === 'object' &&
        data !== null &&
        'prediction' in data &&
        (data.prediction === 'REAL' ||
          data.prediction === 'DEEPFAKE' ||
          data.prediction === 'INCONCLUSIVE')
      ) {
        setAuditResult({
          prediction: data.prediction,
          confidence: 'confidence' in data && typeof data.confidence === 'number' ? data.confidence : undefined,
          realnessScore:
            'realnessScore' in data &&
            typeof data.realnessScore === 'number' &&
            Number.isFinite(data.realnessScore) &&
            data.realnessScore >= 0 &&
            data.realnessScore <= 100
              ? data.realnessScore
              : undefined,
          detectedArtifacts:
            'detectedArtifacts' in data && Array.isArray(data.detectedArtifacts)
              ? data.detectedArtifacts.filter((artifact: unknown): artifact is string => typeof artifact === 'string')
              : undefined,
          summary: 'summary' in data && typeof data.summary === 'string' ? data.summary : undefined
        });
      } else {
        setAuditError('Gemini returned an unsupported opinion.');
      }
    } catch (err) {
      console.error('Gemini frame review failed:', err);
      setAuditError(
        controller.signal.aborted
          ? 'Gemini frame review timed out after 30 seconds.'
          : 'Could not reach Gemini. Check the server and API key.'
      );
    } finally {
      window.clearTimeout(timeoutId);
      setIsAuditing(false);
    }
  };

  // Keyboard navigation support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' && prevFrame) {
        onNavigate(prevFrame);
      } else if (e.key === 'ArrowRight' && nextFrame) {
        onNavigate(nextFrame);
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [prevFrame, nextFrame, onNavigate, onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md font-mono text-neutral-200">
      <div className="bg-neutral-900 rounded-2xl max-w-4xl w-full max-h-[94vh] overflow-y-auto shadow-2xl border border-neutral-800">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-neutral-800 sticky top-0 bg-neutral-950/95 backdrop-blur z-10">
          <div className="flex items-center gap-3">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                isImage && isInconclusive
                  ? 'bg-sky-950 text-sky-200 border border-sky-800'
                  : isInconclusive
                  ? 'bg-amber-950 text-amber-200 border border-amber-800'
                  : isFake
                    ? 'bg-rose-950 text-rose-300 border border-rose-700'
                    : 'bg-emerald-950 text-emerald-300 border border-emerald-700'
              }`}
            >
              {isImage && isInconclusive
                ? typeof frame.realnessScore === 'number'
                  ? `REALNESS ESTIMATE: ${frame.realnessScore.toFixed(1)}%`
                  : 'REALNESS ESTIMATE UNAVAILABLE'
                : isImage && isGeminiOpinion
                  ? `GEMINI OPINION: ${frame.prediction}`
                  : frame.prediction}
              {!isInconclusive && ` (${frame.confidence}%${isImage ? ', uncalibrated' : ''})`}
            </span>
            <span className="text-xs text-neutral-400">
              {isImage
                ? 'STILL IMAGE REVIEW'
                : `SEQUENCE FRAME #${frame.frameIndex.toString().padStart(3, '0')} · TIMECODE: ${frame.timestampFormatted}`}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => prevFrame && onNavigate(prevFrame)}
              disabled={!prevFrame}
              className="p-1.5 rounded-lg border border-neutral-700 text-neutral-300 hover:bg-neutral-800 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
              title="Previous frame (Left arrow)"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => nextFrame && onNavigate(nextFrame)}
              disabled={!nextFrame}
              className="p-1.5 rounded-lg border border-neutral-700 text-neutral-300 hover:bg-neutral-800 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
              title="Next frame (Right arrow)"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg border border-neutral-700 text-neutral-400 hover:text-white hover:bg-neutral-800 ml-2 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6">
          {/* View Layer Mode Selector */}
          <div className="flex justify-center">
            <div className="inline-flex rounded-xl bg-neutral-950 p-1 border border-neutral-800 text-xs font-semibold gap-1">
              <button
                onClick={() => setViewMode('crop')}
                className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
                  viewMode === 'crop'
                    ? 'bg-neutral-800 text-white font-bold shadow-xs'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <ScanFace className="w-3.5 h-3.5 text-rose-400" />
                <span>Face ROI (224x224)</span>
              </button>

              {mediaType === 'video' && <button
                onClick={() => setViewMode('heatmap')}
                className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
                  viewMode === 'heatmap'
                    ? 'bg-rose-950 text-rose-300 border border-rose-800 font-bold shadow-xs'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <Flame className="w-3.5 h-3.5 text-rose-500" />
                <span>Grad-CAM</span>
              </button>}

              {mediaType === 'video' && <button
                onClick={() => setViewMode('fft')}
                className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
                  viewMode === 'fft'
                    ? 'bg-sky-950 text-sky-300 border border-sky-800 font-bold shadow-xs'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <Activity className="w-3.5 h-3.5 text-sky-400" />
                <span>2D FFT Spectrum</span>
              </button>}

              {mediaType === 'video' && <button
                onClick={() => setViewMode('mesh')}
                className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
                  viewMode === 'mesh'
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800 font-bold shadow-xs'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <Crosshair className="w-3.5 h-3.5 text-emerald-400" />
                <span>68-Pt Mesh</span>
              </button>}

              <button
                onClick={() => setViewMode('raw')}
                className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 ${
                  viewMode === 'raw'
                    ? 'bg-neutral-800 text-white font-bold shadow-xs'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <span>Full Frame</span>
              </button>
            </div>
          </div>

          {/* Visual Display Stage */}
          <div className="bg-black rounded-2xl p-4 flex items-center justify-center min-h-[300px] border border-neutral-800 relative">
            {viewMode === 'crop' && (
              <img
                src={frame.faceCropUrl || frame.frameDataUrl}
                alt="Cropped Face"
                className="max-h-[280px] max-w-full rounded-xl object-contain shadow-2xl border border-neutral-800"
              />
            )}
            {viewMode === 'heatmap' && (
              <img
                src={frame.heatmapDataUrl || frame.faceCropUrl}
                alt="Grad-CAM Heatmap"
                className="max-h-[280px] max-w-full rounded-xl object-contain shadow-2xl border border-neutral-800"
              />
            )}
            {viewMode === 'fft' && (
              <img
                src={frame.fftSpectrumDataUrl || frame.faceCropUrl}
                alt="2D FFT Magnitude"
                className="max-h-[280px] max-w-full rounded-xl object-contain shadow-2xl border border-neutral-800"
              />
            )}
            {viewMode === 'mesh' && (
              <img
                src={frame.landmarksDataUrl || frame.faceCropUrl}
                alt="68-Point Mesh"
                className="max-h-[280px] max-w-full rounded-xl object-contain shadow-2xl border border-neutral-800"
              />
            )}
            {viewMode === 'raw' && (
              <div className="relative">
                <img
                  src={frame.frameDataUrl}
                  alt="Full Frame"
                  className="max-h-[280px] max-w-full rounded-xl object-contain"
                />
                {frame.boundingBox && (
                  <div
                    className={`absolute border-2 pointer-events-none ${
                      isImage
                        ? 'border-amber-400 bg-amber-400/10'
                        : isFake
                          ? 'border-rose-500 bg-rose-500/15 shadow-[0_0_15px_rgba(244,63,94,0.4)]'
                          : 'border-emerald-500 bg-emerald-500/15 shadow-[0_0_15px_rgba(16,185,129,0.4)]'
                    }`}
                    style={{
                      left: `${(frame.boundingBox.x / 640) * 100}%`,
                      top: `${(frame.boundingBox.y / 360) * 100}%`,
                      width: `${(frame.boundingBox.width / 640) * 100}%`,
                      height: `${(frame.boundingBox.height / 360) * 100}%`
                    }}
                  >
                    <span className="absolute -top-5 left-0 px-1 py-0.2 rounded bg-neutral-900 text-white font-mono text-[9px]">
                      {isImage ? 'FACE REGION' : `FACE 01 [${frame.prediction}]`}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Forensic Metrics Grid */}
          {!isImage && <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800">
              <span className="text-[11px] text-neutral-400 block mb-1">
                Boundary Seam Discontinuity
              </span>
              <span className="text-xl font-bold font-mono text-white">
                {frame.artifacts.boundaryBlendingScore}%
              </span>
              <div className="w-full bg-neutral-800 h-1.5 rounded-full mt-2 overflow-hidden">
                <div
                  className="bg-rose-500 h-full rounded-full"
                  style={{ width: `${frame.artifacts.boundaryBlendingScore}%` }}
                />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800">
              <span className="text-[11px] text-neutral-400 block mb-1">
                High-Freq FFT Noise
              </span>
              <span className="text-xl font-bold font-mono text-white">
                {frame.artifacts.frequencyDissonance}%
              </span>
              <div className="w-full bg-neutral-800 h-1.5 rounded-full mt-2 overflow-hidden">
                <div
                  className="bg-sky-500 h-full rounded-full"
                  style={{ width: `${frame.artifacts.frequencyDissonance}%` }}
                />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800">
              <span className="text-[11px] text-neutral-400 block mb-1">
                Corneal Specular Symmetry
              </span>
              <span className="text-xl font-bold font-mono text-white">
                {frame.artifacts.eyeSymmetryScore}%
              </span>
              <div className="w-full bg-neutral-800 h-1.5 rounded-full mt-2 overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full"
                  style={{ width: `${frame.artifacts.eyeSymmetryScore}%` }}
                />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800">
              <span className="text-[11px] text-neutral-400 block mb-1">
                Biological Texture Porosity
              </span>
              <span className="text-xl font-bold font-mono text-white">
                {frame.artifacts.textureConsistency}%
              </span>
              <div className="w-full bg-neutral-800 h-1.5 rounded-full mt-2 overflow-hidden">
                <div
                  className="bg-amber-500 h-full rounded-full"
                  style={{ width: `${frame.artifacts.textureConsistency}%` }}
                />
              </div>
            </div>
          </div>}

          {/* On-Demand Multimodal AI Frame Audit */}
          {!isImage && <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider">
                  <Sparkles className="w-4 h-4 text-rose-400" />
                  <span>On-Demand Multimodal AI Frame Audit</span>
                </div>
                <p className="text-[11px] text-neutral-400 mt-0.5">
                  Isolate this specific frame (# {frame.frameIndex}) and perform a deep computer-vision inspection with Gemini
                </p>
              </div>

              <button
                type="button"
                onClick={handleRunAiAudit}
                disabled={isAuditing}
                className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-bold font-mono transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-rose-950/40"
              >
                {isAuditing ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Auditing Frame...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Audit This Frame with AI Vision</span>
                  </>
                )}
              </button>
            </div>

            {auditError && (
              <p role="alert" className="text-xs text-amber-300 bg-amber-950/40 p-3 rounded-lg border border-amber-800/60">
                {auditError}
              </p>
            )}

            {auditResult && (
              <div className="mt-3 pt-3 border-t border-neutral-800 space-y-2.5">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded text-[11px] font-bold uppercase ${
                      isImageAuditEstimate
                        ? 'bg-sky-950 text-sky-200 border border-sky-800'
                        : auditResult.prediction === 'INCONCLUSIVE'
                        ? 'bg-amber-950 text-amber-200 border border-amber-800'
                        : auditResult.prediction === 'DEEPFAKE'
                          ? 'bg-rose-950 text-rose-300 border border-rose-800'
                          : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                    }`}
                  >
                    {isImageAuditEstimate
                      ? typeof auditResult.realnessScore === 'number'
                        ? `Gemini realness score: ${auditResult.realnessScore.toFixed(1)}% (uncalibrated)`
                        : 'Gemini realness score unavailable'
                      : `Gemini opinion (not validated): ${auditResult.prediction}`}
                  </span>
                  {!isImageAuditEstimate && typeof auditResult.confidence === 'number' && (
                    <span className="text-xs text-neutral-300">
                      Confidence: {auditResult.confidence.toFixed(1)}%
                    </span>
                  )}
                </div>

                {auditResult.summary && (
                  <p className="text-xs text-neutral-300 leading-relaxed bg-neutral-900/80 p-3 rounded-lg border border-neutral-800/80">
                    {auditResult.summary}
                  </p>
                )}

                {auditResult.detectedArtifacts && auditResult.detectedArtifacts.length > 0 && (
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">
                      Specific Findings on this Frame:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {auditResult.detectedArtifacts.map((art, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded bg-neutral-900 border border-neutral-800 text-[11px] text-neutral-300"
                        >
                          &bull; {art}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>}
        </div>
      </div>
    </div>
  );
};
