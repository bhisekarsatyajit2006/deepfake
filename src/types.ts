/**
 * Types and interfaces for the Deepfake Detection System
 */

export type MediaType = 'video' | 'image';

export type PredictionLabel = 'REAL' | 'DEEPFAKE' | 'INCONCLUSIVE';

export type ModelArchId = 'efficientnet-b4' | 'xception' | 'resnet-50';

export interface AudioForensicClues {
  hasAudioTrack: boolean;
  lipSyncErrorScore: number; // 0-100 (Phoneme-Viseme Sync Error / LSE-C)
  acousticNoiseDiscontinuity: number; // 0-100 (Unusual background noise breaks / room reverberation shifts)
  syntheticVocoderScore: number; // 0-100 (Robotic neural vocoder harmonic peaks from ElevenLabs/VALL-E)
  voiceCloneProbability: number; // 0-100
  audioWaveformData?: number[];
  audioSpectrumUrl?: string;
  anomalySummary: string[];
}

export interface LightingForensicClues {
  lightingVectorMismatch: number; // 0-100 (Discrepancy between face shadow direction and scene light source)
  shadowAngleDeg: number;
  specularConsistencyScore: number; // 0-100
  ambientColorTemperatureKelvin: number;
}

export interface BoundingBox {
  x: number; // 0 to 1 normalized or pixel
  y: number;
  width: number;
  height: number;
}

export interface FrameAnalysis {
  frameIndex: number;
  timestamp: number; // seconds
  timestampFormatted: string; // e.g. "00:02.40"
  prediction: PredictionLabel;
  confidence: number; // 0 to 100 percentage
  realnessScore?: number; // subjective, uncalibrated Gemini score from 0 to 100
  fakeScore: number; // 0 to 1
  realScore: number; // 0 to 1
  faceDetected: boolean;
  boundingBox?: BoundingBox;
  faceCropUrl?: string;
  frameDataUrl?: string;
  heatmapDataUrl?: string;
  fftSpectrumDataUrl?: string;
  landmarksDataUrl?: string;
  artifacts: {
    boundaryBlendingScore: number; // 0-100
    frequencyDissonance: number; // 0-100 (DCT high-freq noise)
    eyeSymmetryScore: number; // 0-100
    textureConsistency: number; // 0-100
    lightingAnomalyScore?: number; // 0-100
    lipSyncDissonance?: number; // 0-100 (Wav2Lip / SadTalker mouth blur disparity)
    maskPerimeterScore?: number; // 0-100 (Face-swap border blending gradient)
  };
  audioClues?: AudioForensicClues;
  lightingClues?: LightingForensicClues;
}

export interface SingleCollageSideAnalysis {
  side: 'left' | 'right';
  title: string; // e.g. "Photo A (Left)"
  prediction: PredictionLabel;
  confidence: number;
  fakeScore: number;
  realScore: number;
  imageUrl: string;
  faceCropUrl?: string;
  heatmapUrl?: string;
  fftSpectrumUrl?: string;
  landmarksUrl?: string;
  boundingBox?: BoundingBox;
  artifacts: {
    boundaryBlendingScore: number;
    frequencyDissonance: number;
    eyeSymmetryScore: number;
    textureConsistency: number;
    lipSyncDissonance?: number;
    maskPerimeterScore?: number;
  };
  forensicPoints: string[];
}

export interface CollageComparisonResult {
  isCollage: boolean;
  whichIsFake: 'LEFT' | 'RIGHT' | 'BOTH' | 'NEITHER';
  verdictSentence: string;
  leftAnalysis: SingleCollageSideAnalysis;
  rightAnalysis: SingleCollageSideAnalysis;
  differentialFindings: string[];
  fullCollageUrl: string;
}

export interface DetectionResult {
  mediaType: MediaType;
  fileName: string;
  fileSizeFormatted: string;
  duration?: number; // seconds for video
  dimensions: {
    width: number;
    height: number;
  };
  overallPrediction: PredictionLabel;
  modelConfidence: number; // e.g. 93.4
  framesAnalyzed: number;
  realFramesCount: number;
  realFramesPercentage: number;
  fakeFramesCount: number;
  fakeFramesPercentage: number;
  selectedModel: ModelArchId;
  predictionSource?: 'gemini';
  predictionModel?: string;
  analyzedFrames: FrameAnalysis[];
  executionTimeMs: number;
  samplingInterval: number; // e.g. every 10 frames
  forensicInsights?: string[];
  sha256Checksum?: string;
  md5Checksum?: string;
  codecInfo?: string;
  collageComparison?: CollageComparisonResult;
  biometrics?: {
    ppgPulseDetected: boolean;
    blinkCadencePerMin: number;
    landmarkJitterScore: number;
    bloodVolumePulseRate: number;
  };
  audioForensics?: AudioForensicClues;
  lightingForensics?: LightingForensicClues;
  containerProvenance?: {
    hasAiSignature: boolean;
    standard: string;
    sourceEngine: string;
    rawDetails: string;
  };
  evidenceChainId?: string;
}

export interface ModelBenchmark {
  id: ModelArchId;
  name: string;
  architecture: string;
  parameters: string;
  inputResolution: string;
  trainingDataset: string;
  ffppAucRoc: number; // FaceForensics++ c23
  celebDfAucRoc: number; // Celeb-DF v2
  accuracy: number;
  f1Score: number;
  inferenceLatencyMs: number;
  description: string;
  strengths: string[];
}

export interface DatasetSplitMetrics {
  name: string;
  totalVideos: number;
  totalFrames: number;
  trainSplit: {
    videos: number;
    percentage: number;
    subjects: string;
  };
  valSplit: {
    videos: number;
    percentage: number;
    subjects: string;
  };
  testSplit: {
    videos: number;
    percentage: number;
    subjects: string;
  };
  zeroLeakageProtocol: string;
}

/**
 * Digital Forensics Evidence Item & Chain of Custody
 */
export type EvidenceSourceType =
  | 'CCTV_SYSTEM'
  | 'BODY_WORN_CAMERA'
  | 'SOCIAL_MEDIA_PLATFORM'
  | 'MOBILE_DEVICE_EXTRACTION'
  | 'EMAIL_ATTACHMENT'
  | 'CLOUD_STORAGE'
  | 'SUSPECT_DEVICE'
  | 'BROADCAST_STREAM'
  | 'OTHER';

export interface CustodyStep {
  stepId: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  agency: string;
  sha256AtStep: string;
  notes: string;
}

export interface AnalysisAuditStep {
  stepNumber: number;
  stageName: string;
  timestamp: string;
  toolUsed: string;
  operator: string;
  outcome: string;
  integrityVerified: boolean;
}

export interface EvidenceRecord {
  evidenceId: string; // e.g. "DF-EV-2026-0849"
  caseNumber: string; // e.g. "CR-2026-9912-FC"
  caseTitle: string;
  custodianOfficer: string;
  badgeNumber: string;
  agencyDepartment: string;
  dateSeized: string;
  sourceType: EvidenceSourceType;
  sourceDetails: string; // e.g. "CCTV NVR Server - Hallway East Angle"
  originalFileName: string;
  fileSizeBytes: number;
  fileSizeFormatted: string;
  sha256Hash: string;
  md5Hash: string;
  integritySeal: 'INTACT_VERIFIED' | 'COMPROMISED' | 'PENDING';
  chainOfCustody: CustodyStep[];
  auditSteps: AnalysisAuditStep[];
  mediaBlobUrl?: string;
  notes: string;
  hasUnalteredOriginalPreserved: boolean;
}

/**
 * Verification & Reference Comparison
 */
export interface MetadataFieldComparison {
  field: string;
  suspectedValue: string;
  referenceValue: string;
  match: boolean;
  severity: 'CRITICAL' | 'WARNING' | 'MATCH';
  forensicNote: string;
}

export interface VerificationPair {
  id: string;
  title: string;
  description: string;
  suspectedClip: {
    title: string;
    url: string;
    sha256: string;
    md5: string;
    codec: string;
    fps: number;
    resolution: string;
    containerCreationDate: string;
    cameraMakeModel: string;
    sourcePlatform: string;
  };
  trustedReference: {
    title: string;
    url: string;
    sha256: string;
    md5: string;
    codec: string;
    fps: number;
    resolution: string;
    containerCreationDate: string;
    cameraMakeModel: string;
    provenanceSource: string; // e.g. "Verified C-SPAN Broadcast Master Archive"
  };
  analysis: {
    ssimSimilarityScore: number; // 0-100 (Structural similarity index)
    perceptualDiffScore: number; // 0-100
    audioCrossCorrelation: number; // 0-100
    lipSyncAlignmentScore: number; // 0-100
    metadataAnomalies: MetadataFieldComparison[];
    verdict: 'CONFIRMED_MANIPULATION_AGAINST_REFERENCE' | 'AUTHENTIC_MATCHES_REFERENCE' | 'INCONCLUSIVE_INSUFFICIENT_OVERLAP';
    confidence: number;
    differentialFindings: string[];
  };
}

/**
 * Investigation Typology & Case Assessment
 */
export interface CrimeTypology {
  id: 'impersonation_ceo' | 'extortion_sextortion' | 'financial_kyc_fraud' | 'harassment_defamation' | 'fabricated_court_evidence';
  title: string;
  category: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  description: string;
  threatVector: string;
  forensicAnalystChecklist: string[];
  corroboratingEvidenceChecklist: string[];
  investigativeSteps: string[];
  legalPrecedents: string[];
  statutes: string[];
}

export interface CaseAssessmentForm {
  caseTitle: string;
  caseNumber: string;
  selectedTypology: CrimeTypology['id'];
  suspectName?: string;
  victimAffiliation?: string;
  financialHarmClaimed?: string;
  selectedEvidenceChecklist: string[];
  investigatorNotes: string;
}
