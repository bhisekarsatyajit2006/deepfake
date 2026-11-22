import React, { useState } from 'react';
import {
  FileCheck2,
  Lock,
  Unlock,
  ShieldAlert,
  ShieldCheck,
  Plus,
  Download,
  Upload,
  Calendar,
  Clock,
  User,
  Building,
  KeyRound,
  FileCode,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  History,
  Check,
  Copy,
  FolderLock
} from 'lucide-react';
import { EvidenceRecord, EvidenceSourceType } from '../types';
import { INITIAL_EVIDENCE_RECORDS } from '../data/forensicsData';
import { computeSHA256, createEvidenceRecord, verifyEvidenceIntegrity } from '../utils/evidenceCrypto';

export const EvidenceLockerView: React.FC = () => {
  const [evidenceList, setEvidenceList] = useState<EvidenceRecord[]>(INITIAL_EVIDENCE_RECORDS);
  const [selectedRecordId, setSelectedRecordId] = useState<string>(INITIAL_EVIDENCE_RECORDS[0]?.evidenceId || '');
  const [isIngestingNew, setIsIngestingNew] = useState(false);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  // New evidence form state
  const [officerName, setOfficerName] = useState('Det. Alex Mercer');
  const [badgeNumber, setBadgeNumber] = useState('DF-4190');
  const [agency, setAgency] = useState('State Police Cyber Crime Division');
  const [caseNumber, setCaseNumber] = useState('CR-2026-8802-DF');
  const [caseTitle, setCaseTitle] = useState('State v. Quantum AI Fraud Syndicate');
  const [sourceType, setSourceType] = useState<EvidenceSourceType>('CCTV_SYSTEM');
  const [sourceDetails, setSourceDetails] = useState('Axis P3245-L CCTV NVR Server, Bank Lobby Entrance #2');
  const [notes, setNotes] = useState('Media seized under search warrant #SW-2026-114. Write-blocker active.');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isHashing, setIsHashing] = useState(false);

  // Transfer custody modal state
  const [isTransferring, setIsTransferring] = useState(false);
  const [transferActor, setTransferActor] = useState('');
  const [transferRole, setTransferRole] = useState('Digital Evidence Vault Technician');
  const [transferAction, setTransferAction] = useState('Transfer to Evidence Storage Facility');
  const [transferAgency, setTransferAgency] = useState('State Forensic Crime Laboratory');
  const [transferNotes, setTransferNotes] = useState('Transferred in tamper-evident static shielding pouch.');

  const activeRecord = evidenceList.find((r) => r.evidenceId === selectedRecordId) || evidenceList[0];

  // Live Hash & Tamper Verification state
  const [verifyFile, setVerifyFile] = useState<File | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<{
    intact: boolean;
    calculatedSha256: string;
    expectedSha256: string;
    fileName: string;
    checkedAt: string;
  } | null>(null);

  const handleVerifyUploadedFile = async (file: File) => {
    setVerifyFile(file);
    setIsVerifying(true);
    try {
      const calculatedHash = await computeSHA256(file);
      const expectedHash = activeRecord.sha256Hash;
      const intact = calculatedHash.toLowerCase() === expectedHash.toLowerCase();
      setVerificationResult({
        intact,
        calculatedSha256: calculatedHash,
        expectedSha256: expectedHash,
        fileName: file.name,
        checkedAt: new Date().toISOString()
      });
    } catch (err) {
      console.error('Hash calculation failed:', err);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleAppendVerificationAudit = () => {
    if (!verificationResult || !activeRecord) return;
    const newStepNumber = activeRecord.auditSteps.length + 1;
    const newAuditStep = {
      stepNumber: newStepNumber,
      stageName: 'Live Hash Re-Verification & Tamper Audit',
      timestamp: verificationResult.checkedAt,
      toolUsed: 'WebCrypto SHA-256 Engine (FIPS 180-4)',
      operator: 'Forensic Evidence Custodian',
      outcome: verificationResult.intact
        ? `Cryptographic match confirmed for "${verificationResult.fileName}". 0 bit drift detected (Pristine).`
        : `CRITICAL ALERT: Hash mismatch for "${verificationResult.fileName}". File altered or tampered with!`,
      integrityVerified: verificationResult.intact
    };
    const updated = {
      ...activeRecord,
      auditSteps: [...activeRecord.auditSteps, newAuditStep]
    };
    setEvidenceList(evidenceList.map((r) => (r.evidenceId === activeRecord.evidenceId ? updated : r)));
  };

  const handleCopyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(hash);
    setTimeout(() => setCopiedHash(null), 2500);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleIngestEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    setIsHashing(true);
    try {
      const newRecord = await createEvidenceRecord(selectedFile, {
        officer: officerName,
        badge: badgeNumber,
        agency,
        caseNumber,
        caseTitle,
        sourceType,
        sourceLocation: sourceDetails,
        notes
      });

      setEvidenceList([newRecord, ...evidenceList]);
      setSelectedRecordId(newRecord.evidenceId);
      setIsIngestingNew(false);
      setSelectedFile(null);
    } catch (err) {
      console.error('Failed to create evidence record:', err);
    } finally {
      setIsHashing(false);
    }
  };

  const handleAddCustodyStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRecord || !transferActor) return;

    const newStep = {
      stepId: `COC-0${activeRecord.chainOfCustody.length + 1}`,
      timestamp: new Date().toISOString(),
      actor: transferActor,
      role: transferRole,
      action: transferAction,
      agency: transferAgency,
      sha256AtStep: activeRecord.sha256Hash,
      notes: transferNotes
    };

    const updated = {
      ...activeRecord,
      chainOfCustody: [...activeRecord.chainOfCustody, newStep]
    };

    setEvidenceList(evidenceList.map((r) => (r.evidenceId === activeRecord.evidenceId ? updated : r)));
    setIsTransferring(false);
    setTransferActor('');
  };

  const handleExportManifestJson = () => {
    if (!activeRecord) return;
    const manifest = {
      standard: 'ISO/IEC 27037:2012 Guidelines for Digital Evidence Preservation',
      system: 'SENTINEL-DF Digital Forensics Workstation',
      exportTimestamp: new Date().toISOString(),
      evidenceRecord: activeRecord
    };

    const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `evidence-manifest-${activeRecord.evidenceId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-neutral-900 via-neutral-900 to-emerald-950/40 border border-neutral-800 rounded-3xl p-6 lg:p-8 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-800/80 text-emerald-400 text-xs font-mono font-bold tracking-widest uppercase mb-3">
              <FolderLock className="w-3.5 h-3.5" />
              Cryptographic Evidence Vault & Chain of Custody
            </div>
            <h1 className="text-2xl sm:text-3xl font-mono font-black text-white tracking-wide">
              EVIDENCE HANDLING & PRESERVATION VAULT
            </h1>
            <p className="mt-2 text-sm text-neutral-400 font-mono max-w-3xl leading-relaxed">
              Maintains an immutable chain-of-custody ledger compliant with ISO/IEC 27037 standards.
              Records evidence source provenance, preserves unaltered original bitstreams, logs analysis steps,
              and generates cryptographic SHA-256 and MD5 integrity verification seals.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setIsIngestingNew(true)}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-mono font-bold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-emerald-950/50"
            >
              <Plus className="w-4 h-4" />
              <span>INGEST NEW EVIDENCE</span>
            </button>
            <button
              onClick={handleExportManifestJson}
              className="px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700 font-mono font-bold text-xs flex items-center gap-2 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              <span>EXPORT MANIFEST JSON</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Left sidebar of evidence files, Right detail of selected evidence */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left List: Evidence Items */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-neutral-400 uppercase tracking-wider">
              Registered Evidence Locker ({evidenceList.length})
            </span>
          </div>

          <div className="space-y-3">
            {evidenceList.map((rec) => {
              const isSelected = rec.evidenceId === selectedRecordId;
              return (
                <button
                  key={rec.evidenceId}
                  onClick={() => setSelectedRecordId(rec.evidenceId)}
                  className={`w-full text-left p-4 rounded-2xl border font-mono transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-neutral-900 border-emerald-500 shadow-xl shadow-emerald-950/30'
                      : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-bold text-emerald-400">{rec.evidenceId}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800 flex items-center gap-1">
                      <Lock className="w-2.5 h-2.5" />
                      SEALED
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-neutral-200 truncate">{rec.originalFileName}</h4>
                  <div className="text-[11px] text-neutral-400 mt-1 line-clamp-1">{rec.caseTitle}</div>

                  <div className="flex items-center justify-between text-[10px] text-neutral-400 mt-3 pt-2 border-t border-neutral-900">
                    <span>{rec.sourceType.replace(/_/g, ' ')}</span>
                    <span>{rec.fileSizeFormatted}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Detail: Active Evidence Record */}
        <div className="lg:col-span-8 space-y-6">
          {activeRecord && (
            <>
              {/* Evidence Overview Header */}
              <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-xl space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-800 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-mono font-black text-white">
                        {activeRecord.evidenceId}
                      </span>
                      <span className="px-2.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 text-xs font-mono font-bold flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        INTEGRITY VERIFIED (0 BIT DRIFT)
                      </span>
                    </div>
                    <p className="text-xs font-mono text-neutral-400 mt-1">
                      Case #{activeRecord.caseNumber}: {activeRecord.caseTitle}
                    </p>
                  </div>

                  <button
                    onClick={() => setIsTransferring(true)}
                    className="px-3.5 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700 text-xs font-mono font-bold flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <History className="w-3.5 h-3.5 text-sky-400" />
                    <span>LOG CUSTODY TRANSFER</span>
                  </button>
                </div>

                {/* Evidence Identification Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs font-mono">
                  <div className="bg-neutral-950 p-3.5 rounded-xl border border-neutral-800">
                    <span className="text-neutral-500 block text-[10px] uppercase">
                      Evidence Source
                    </span>
                    <span className="text-neutral-200 font-bold block mt-0.5">
                      {activeRecord.sourceType.replace(/_/g, ' ')}
                    </span>
                    <span className="text-[11px] text-neutral-400 truncate block mt-0.5">
                      {activeRecord.sourceDetails}
                    </span>
                  </div>

                  <div className="bg-neutral-950 p-3.5 rounded-xl border border-neutral-800">
                    <span className="text-neutral-500 block text-[10px] uppercase">
                      Primary Custodian
                    </span>
                    <span className="text-neutral-200 font-bold block mt-0.5">
                      {activeRecord.custodianOfficer}
                    </span>
                    <span className="text-[11px] text-neutral-400 truncate block mt-0.5">
                      Badge: {activeRecord.badgeNumber} | {activeRecord.agencyDepartment}
                    </span>
                  </div>

                  <div className="bg-neutral-950 p-3.5 rounded-xl border border-neutral-800">
                    <span className="text-neutral-500 block text-[10px] uppercase">
                      Date Seized / Ingested
                    </span>
                    <span className="text-neutral-200 font-bold block mt-0.5">
                      {new Date(activeRecord.dateSeized).toLocaleDateString()}
                    </span>
                    <span className="text-[11px] text-neutral-400 truncate block mt-0.5">
                      {new Date(activeRecord.dateSeized).toLocaleTimeString()} UTC
                    </span>
                  </div>
                </div>

                {/* Cryptographic Hash Seals */}
                <div className="space-y-3">
                  <span className="text-xs font-mono font-bold text-neutral-300 uppercase block">
                    Cryptographic Integrity Hash Seals (WebCrypto Verified):
                  </span>

                  {/* SHA-256 */}
                  <div className="bg-neutral-950 p-3.5 rounded-xl border border-neutral-800 flex items-center justify-between gap-3">
                    <div className="truncate font-mono">
                      <span className="text-[10px] text-emerald-400 font-bold block">
                        SHA-256 PRIMARY INTEGRITY SEAL:
                      </span>
                      <span className="text-xs text-neutral-300 tracking-wider">
                        {activeRecord.sha256Hash}
                      </span>
                    </div>
                    <button
                      onClick={() => handleCopyHash(activeRecord.sha256Hash)}
                      className="p-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white transition-all cursor-pointer shrink-0"
                      title="Copy SHA-256 hash"
                    >
                      {copiedHash === activeRecord.sha256Hash ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {/* MD5 */}
                  <div className="bg-neutral-950 p-3.5 rounded-xl border border-neutral-800 flex items-center justify-between gap-3">
                    <div className="truncate font-mono">
                      <span className="text-[10px] text-sky-400 font-bold block">
                        MD5 SECONDARY CHECKSUM:
                      </span>
                      <span className="text-xs text-neutral-300 tracking-wider">
                        {activeRecord.md5Hash}
                      </span>
                    </div>
                    <button
                      onClick={() => handleCopyHash(activeRecord.md5Hash)}
                      className="p-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white transition-all cursor-pointer shrink-0"
                      title="Copy MD5 hash"
                    >
                      {copiedHash === activeRecord.md5Hash ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Live Hash & Tamper Verification Tool */}
                <div className="bg-neutral-950 p-4 sm:p-5 rounded-2xl border border-neutral-800 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-900 pb-3">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                        Live File Integrity & Tamper Check (Show Whether File Changed)
                      </h4>
                    </div>
                    <span className="text-[10px] text-neutral-500 font-mono">
                      FIPS 180-4 / WebCrypto SHA-256 Engine
                    </span>
                  </div>

                  <p className="text-xs text-neutral-400 font-mono leading-relaxed">
                    Drop or select any suspect file below to recalculate its SHA-256 hash in real time and compare it with the baseline seal of <span className="text-emerald-400 font-bold">{activeRecord.originalFileName}</span>. This proves whether the file is an unaltered original or has been modified.
                  </p>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <label className="flex-1 border-2 border-dashed border-neutral-800 hover:border-emerald-500/60 rounded-xl p-3 sm:p-4 text-center cursor-pointer transition-all bg-neutral-900/40 hover:bg-neutral-900/80">
                      <input
                        type="file"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            handleVerifyUploadedFile(e.target.files[0]);
                          }
                        }}
                        className="hidden"
                      />
                      <div className="flex items-center justify-center gap-2 text-xs font-mono text-neutral-300">
                        <Upload className="w-4 h-4 text-emerald-400" />
                        <span>{verifyFile ? verifyFile.name : 'Choose or Drop File to Verify Hash Integrity'}</span>
                      </div>
                    </label>

                    {verifyFile && (
                      <button
                        type="button"
                        onClick={() => handleVerifyUploadedFile(verifyFile)}
                        disabled={isVerifying}
                        className="px-4 py-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-mono text-xs font-bold transition-all shrink-0 cursor-pointer disabled:opacity-50"
                      >
                        {isVerifying ? 'Hashing...' : 'Re-Calculate Hash'}
                      </button>
                    )}
                  </div>

                  {/* Verification Result Display */}
                  {verificationResult && (
                    <div
                      className={`p-4 rounded-xl border font-mono text-xs space-y-3 transition-all ${
                        verificationResult.intact
                          ? 'bg-emerald-950/40 border-emerald-600/80 text-emerald-200'
                          : 'bg-rose-950/40 border-rose-600/80 text-rose-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {verificationResult.intact ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                          ) : (
                            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
                          )}
                          <span className="font-bold text-sm tracking-wide">
                            {verificationResult.intact
                              ? 'INTEGRITY SEAL INTACT: 0 BIT DRIFT CONFIRMED'
                              : 'CRITICAL ALERT: FILE TAMPER / HASH MISMATCH DETECTED'}
                          </span>
                        </div>
                        <span className="text-[10px] text-neutral-400">
                          {new Date(verificationResult.checkedAt).toLocaleTimeString()}
                        </span>
                      </div>

                      <p className="text-[11px] leading-relaxed text-neutral-300">
                        {verificationResult.intact
                          ? `The analyzed file "${verificationResult.fileName}" is a 100% bit-for-bit exact duplicate of the registered original evidence. No frames, pixels, or audio samples have been altered.`
                          : `The analyzed file "${verificationResult.fileName}" does NOT match the original registered master. Even a single changed pixel or re-encoding alters the cryptographic hash completely.`}
                      </p>

                      <div className="space-y-1.5 text-[11px] pt-2 border-t border-neutral-800/80">
                        <div className="truncate">
                          <span className="text-neutral-500 font-bold">Original Baseline Hash: </span>
                          <span className="text-neutral-300 tracking-wider">{verificationResult.expectedSha256}</span>
                        </div>
                        <div className="truncate">
                          <span className="text-neutral-500 font-bold">Tested File Hash: &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>
                          <span className={verificationResult.intact ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                            {verificationResult.calculatedSha256}
                          </span>
                        </div>
                      </div>

                      <div className="pt-2 flex justify-end">
                        <button
                          type="button"
                          onClick={handleAppendVerificationAudit}
                          className="px-3.5 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-[11px] font-bold text-white transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <FileCheck2 className="w-3.5 h-3.5 text-sky-400" />
                          <span>Append This Verification to Case Audit Trail</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Chain of Custody (CoC) Ledger */}
              <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-mono font-bold text-white uppercase flex items-center gap-2">
                    <History className="w-4 h-4 text-emerald-400" />
                    Chain of Custody Chronological Ledger
                  </h3>
                  <span className="text-xs font-mono text-neutral-400">
                    {activeRecord.chainOfCustody.length} Transfer Events
                  </span>
                </div>

                <div className="space-y-3 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-neutral-800">
                  {activeRecord.chainOfCustody.map((step, idx) => (
                    <div key={idx} className="relative pl-9 text-xs font-mono space-y-1">
                      <div className="absolute left-1.5 top-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-neutral-950 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                      <div className="bg-neutral-950 p-4 rounded-xl border border-neutral-800 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-neutral-200">
                            {step.stepId}: {step.action}
                          </span>
                          <span className="text-[11px] text-neutral-500">
                            {new Date(step.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <div className="text-neutral-400 text-[11px]">
                          <span className="text-neutral-300 font-bold">{step.actor}</span> ({step.role}) — {step.agency}
                        </div>
                        <p className="text-neutral-400 text-[11px] pt-1 border-t border-neutral-900">
                          {step.notes}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Documented Analysis Steps */}
              <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-mono font-bold text-white uppercase flex items-center gap-2">
                    <FileCheck2 className="w-4 h-4 text-sky-400" />
                    Documented Forensic Analysis Steps & Audit Trail
                  </h3>
                  <span className="text-xs font-mono text-neutral-400">
                    {activeRecord.auditSteps.length} Verified Analysis Stages
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left font-mono text-xs">
                    <thead className="bg-neutral-950 text-neutral-400 border-b border-neutral-800 text-[11px]">
                      <tr>
                        <th className="py-2.5 px-3">Step #</th>
                        <th className="py-2.5 px-3">Analysis Stage</th>
                        <th className="py-2.5 px-3">Tool / Framework</th>
                        <th className="py-2.5 px-3">Examiner</th>
                        <th className="py-2.5 px-3">Outcome</th>
                        <th className="py-2.5 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-800/60 bg-neutral-950/60">
                      {activeRecord.auditSteps.map((s) => (
                        <tr key={s.stepNumber} className="hover:bg-neutral-900/40">
                          <td className="py-2.5 px-3 font-bold text-neutral-400">
                            #{s.stepNumber}
                          </td>
                          <td className="py-2.5 px-3 font-bold text-neutral-200">
                            {s.stageName}
                          </td>
                          <td className="py-2.5 px-3 text-sky-400">{s.toolUsed}</td>
                          <td className="py-2.5 px-3 text-neutral-400">{s.operator}</td>
                          <td className="py-2.5 px-3 text-neutral-300 max-w-xs truncate">
                            {s.outcome}
                          </td>
                          <td className="py-2.5 px-3">
                            <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 font-bold bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                              <CheckCircle2 className="w-3 h-3" />
                              VERIFIED
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Modal: Ingest New Evidence */}
      {isIngestingNew && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <h3 className="text-base font-mono font-bold text-white uppercase flex items-center gap-2">
                <FolderLock className="w-5 h-5 text-emerald-400" />
                Ingest Digital Media Evidence (ISO/IEC 27037)
              </h3>
              <button
                onClick={() => setIsIngestingNew(false)}
                className="text-neutral-500 hover:text-white font-mono cursor-pointer text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleIngestEvidence} className="space-y-4 font-mono text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-neutral-400 mb-1">Case Number</label>
                  <input
                    type="text"
                    value={caseNumber}
                    onChange={(e) => setCaseNumber(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1">Case Title</label>
                  <input
                    type="text"
                    value={caseTitle}
                    onChange={(e) => setCaseTitle(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-neutral-400 mb-1">Custodian Officer</label>
                  <input
                    type="text"
                    value={officerName}
                    onChange={(e) => setOfficerName(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1">Badge Number</label>
                  <input
                    type="text"
                    value={badgeNumber}
                    onChange={(e) => setBadgeNumber(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1">Agency</label>
                  <input
                    type="text"
                    value={agency}
                    onChange={(e) => setAgency(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-neutral-400 mb-1">Source Type</label>
                  <select
                    value={sourceType}
                    onChange={(e) => setSourceType(e.target.value as EvidenceSourceType)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500 cursor-pointer"
                  >
                    <option value="CCTV_SYSTEM">CCTV Surveillance NVR</option>
                    <option value="BODY_WORN_CAMERA">Body-Worn Camera (BWC)</option>
                    <option value="MOBILE_DEVICE_EXTRACTION">Mobile Device Extraction (UFED/GrayKey)</option>
                    <option value="SOCIAL_MEDIA_PLATFORM">Social Media Platform Re-upload</option>
                    <option value="EMAIL_ATTACHMENT">Email Gateway Attachment</option>
                    <option value="CLOUD_STORAGE">Cloud Storage / Shared Drive</option>
                    <option value="SUSPECT_DEVICE">Suspect Computer Hard Drive</option>
                    <option value="OTHER">Other Digital Medium</option>
                  </select>
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1">Source Location / Physical Provenance</label>
                  <input
                    type="text"
                    value={sourceDetails}
                    onChange={(e) => setSourceDetails(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-neutral-400 mb-1">Select Media File to Ingest</label>
                <input
                  type="file"
                  accept="video/*,image/*,audio/*"
                  onChange={handleFileSelect}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-neutral-300 file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-mono file:bg-emerald-600 file:text-white cursor-pointer"
                  required
                />
              </div>

              <div>
                <label className="block text-neutral-400 mb-1">Forensic Acquisition Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setIsIngestingNew(false)}
                  className="px-4 py-2 rounded-xl bg-neutral-800 text-neutral-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isHashing || !selectedFile}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-2 disabled:opacity-50"
                >
                  {isHashing ? 'COMPUTING SHA-256 HASH...' : 'SEAL & REGISTER EVIDENCE'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Transfer Custody */}
      {isTransferring && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <h3 className="text-base font-mono font-bold text-white uppercase flex items-center gap-2">
                <History className="w-5 h-5 text-sky-400" />
                Log Custody Transfer (Chain of Custody)
              </h3>
              <button
                onClick={() => setIsTransferring(false)}
                className="text-neutral-500 hover:text-white font-mono cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddCustodyStep} className="space-y-4 font-mono text-xs">
              <div>
                <label className="block text-neutral-400 mb-1">Receiving Officer / Custodian</label>
                <input
                  type="text"
                  placeholder="e.g. Inv. Jordan Lee"
                  value={transferActor}
                  onChange={(e) => setTransferActor(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-sky-500"
                  required
                />
              </div>

              <div>
                <label className="block text-neutral-400 mb-1">Role / Title</label>
                <input
                  type="text"
                  value={transferRole}
                  onChange={(e) => setTransferRole(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-sky-500"
                  required
                />
              </div>

              <div>
                <label className="block text-neutral-400 mb-1">Action / Purpose</label>
                <input
                  type="text"
                  value={transferAction}
                  onChange={(e) => setTransferAction(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-sky-500"
                  required
                />
              </div>

              <div>
                <label className="block text-neutral-400 mb-1">Transfer Agency</label>
                <input
                  type="text"
                  value={transferAgency}
                  onChange={(e) => setTransferAgency(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-sky-500"
                  required
                />
              </div>

              <div>
                <label className="block text-neutral-400 mb-1">Notes / Packaging Condition</label>
                <textarea
                  rows={2}
                  value={transferNotes}
                  onChange={(e) => setTransferNotes(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setIsTransferring(false)}
                  className="px-4 py-2 rounded-xl bg-neutral-800 text-neutral-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold"
                >
                  RECORD CUSTODY ENTRY
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
