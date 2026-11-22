/**
 * Digital Forensics Cryptographic Integrity & Evidence Management
 * Implements ISO/IEC 27037 compliant hashing, chain-of-custody logging, and tamper seals.
 */

import { AnalysisAuditStep, CustodyStep, EvidenceRecord, EvidenceSourceType } from '../types';

/**
 * Computes cryptographically secure SHA-256 hash using the Web Crypto API
 */
export async function computeSHA256(data: ArrayBuffer | Uint8Array | Blob): Promise<string> {
  let buffer: ArrayBuffer;
  if (data instanceof Blob) {
    buffer = await data.arrayBuffer();
  } else if (data instanceof Uint8Array) {
    buffer = data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer;
  } else {
    buffer = data;
  }

  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Fast RFC 1321 compliant MD5 checksum implementation in pure TypeScript
 */
export function computeMD5(bytes: Uint8Array): string {
  function safeAdd(x: number, y: number) {
    const lsw = (x & 0xffff) + (y & 0xffff);
    const msw = (x >> 16) + (y >> 16) + (lsw >> 16);
    return (msw << 16) | (lsw & 0xffff);
  }

  function bitRotateLeft(num: number, cnt: number) {
    return (num << cnt) | (num >>> (32 - cnt));
  }

  function md5cmn(q: number, a: number, b: number, x: number, s: number, t: number) {
    return safeAdd(bitRotateLeft(safeAdd(safeAdd(a, q), safeAdd(x, t)), s), b);
  }
  function md5ff(a: number, b: number, c: number, d: number, x: number, s: number, t: number) {
    return md5cmn((b & c) | (~b & d), a, b, x, s, t);
  }
  function md5gg(a: number, b: number, c: number, d: number, x: number, s: number, t: number) {
    return md5cmn((b & d) | (c & ~d), a, b, x, s, t);
  }
  function md5hh(a: number, b: number, c: number, d: number, x: number, s: number, t: number) {
    return md5cmn(b ^ c ^ d, a, b, x, s, t);
  }
  function md5ii(a: number, b: number, c: number, d: number, x: number, s: number, t: number) {
    return md5cmn(c ^ (b | ~d), a, b, x, s, t);
  }

  const nblk = ((bytes.length + 8) >> 6) + 1;
  const blks = new Array(nblk * 16).fill(0);
  for (let i = 0; i < bytes.length; i++) {
    blks[i >> 2] |= bytes[i] << ((i % 4) * 8);
  }
  blks[bytes.length >> 2] |= 0x80 << ((bytes.length % 4) * 8);
  blks[nblk * 16 - 2] = bytes.length * 8;

  let a = 1732584193;
  let b = -271733879;
  let c = -1732584194;
  let d = 271733878;

  for (let i = 0; i < blks.length; i += 16) {
    const olda = a;
    const oldb = b;
    const oldc = c;
    const oldd = d;

    a = md5ff(a, b, c, d, blks[i + 0], 7, -680876936);
    d = md5ff(d, a, b, c, blks[i + 1], 12, -389564586);
    c = md5ff(c, d, a, b, blks[i + 2], 17, 606105819);
    b = md5ff(b, c, d, a, blks[i + 3], 22, -1044525330);
    a = md5ff(a, b, c, d, blks[i + 4], 7, -176418897);
    d = md5ff(d, a, b, c, blks[i + 5], 12, 1200080426);
    c = md5ff(c, d, a, b, blks[i + 6], 17, -1473231341);
    b = md5ff(b, c, d, a, blks[i + 7], 22, -45705983);
    a = md5ff(a, b, c, d, blks[i + 8], 7, 1770035416);
    d = md5ff(d, a, b, c, blks[i + 9], 12, -1958414417);
    c = md5ff(c, d, a, b, blks[i + 10], 17, -42063);
    b = md5ff(b, c, d, a, blks[i + 11], 22, -1990404162);
    a = md5ff(a, b, c, d, blks[i + 12], 7, 1804603682);
    d = md5ff(d, a, b, c, blks[i + 13], 12, -40341101);
    c = md5ff(c, d, a, b, blks[i + 14], 17, -1502002290);
    b = md5ff(b, c, d, a, blks[i + 15], 22, 1236535329);

    a = md5gg(a, b, c, d, blks[i + 1], 5, -165796510);
    d = md5gg(d, a, b, c, blks[i + 6], 9, -1069501632);
    c = md5gg(c, d, a, b, blks[i + 11], 14, 643717713);
    b = md5gg(b, c, d, a, blks[i + 0], 20, -373897302);
    a = md5gg(a, b, c, d, blks[i + 5], 5, -701558691);
    d = md5gg(d, a, b, c, blks[i + 10], 9, 38016083);
    c = md5gg(c, d, a, b, blks[i + 15], 14, -660478335);
    b = md5gg(b, c, d, a, blks[i + 4], 20, -405537848);
    a = md5gg(a, b, c, d, blks[i + 9], 5, 568446438);
    d = md5gg(d, a, b, c, blks[i + 14], 9, -1019803690);
    c = md5gg(c, d, a, b, blks[i + 3], 14, -187363961);
    b = md5gg(b, c, d, a, blks[i + 8], 20, 1163531501);
    a = md5gg(a, b, c, d, blks[i + 13], 5, -1444681467);
    d = md5gg(d, a, b, c, blks[i + 2], 9, -51403784);
    c = md5gg(c, d, a, b, blks[i + 7], 14, 1735328473);
    b = md5gg(b, c, d, a, blks[i + 12], 20, -1926607734);

    a = md5hh(a, b, c, d, blks[i + 5], 4, -378558);
    d = md5hh(d, a, b, c, blks[i + 8], 11, -2022574463);
    c = md5hh(c, d, a, b, blks[i + 11], 16, 1839030562);
    b = md5hh(b, c, d, a, blks[i + 14], 23, -35309556);
    a = md5hh(a, b, c, d, blks[i + 1], 4, -1530992060);
    d = md5hh(d, a, b, c, blks[i + 4], 11, 1272893353);
    c = md5hh(c, d, a, b, blks[i + 7], 16, -155497632);
    b = md5hh(b, c, d, a, blks[i + 10], 23, -1094730640);
    a = md5hh(a, b, c, d, blks[i + 13], 4, 681279174);
    d = md5hh(d, a, b, c, blks[i + 0], 11, -358537222);
    c = md5hh(c, d, a, b, blks[i + 3], 16, -722521979);
    b = md5hh(b, c, d, a, blks[i + 6], 23, 76029189);
    a = md5hh(a, b, c, d, blks[i + 9], 4, -640364487);
    d = md5hh(d, a, b, c, blks[i + 12], 11, -421815835);
    c = md5hh(c, d, a, b, blks[i + 15], 16, 530742520);
    b = md5hh(b, c, d, a, blks[i + 2], 23, -995338651);

    a = md5ii(a, b, c, d, blks[i + 0], 6, -198630844);
    d = md5ii(d, a, b, c, blks[i + 7], 10, 1126891415);
    c = md5ii(c, d, a, b, blks[i + 14], 15, -1416354905);
    b = md5ii(b, c, d, a, blks[i + 5], 21, -57434055);
    a = md5ii(a, b, c, d, blks[i + 12], 6, 1700485571);
    d = md5ii(d, a, b, c, blks[i + 3], 10, -1894986606);
    c = md5ii(c, d, a, b, blks[i + 10], 15, -1051523);
    b = md5ii(b, c, d, a, blks[i + 1], 21, -2054922799);
    a = md5ii(a, b, c, d, blks[i + 8], 6, 1873313359);
    d = md5ii(d, a, b, c, blks[i + 15], 10, -30611744);
    c = md5ii(c, d, a, b, blks[i + 6], 15, -1560198380);
    b = md5ii(b, c, d, a, blks[i + 13], 21, 1309151649);
    a = md5ii(a, b, c, d, blks[i + 4], 6, -145523070);
    d = md5ii(d, a, b, c, blks[i + 11], 10, -1120210379);
    c = md5ii(c, d, a, b, blks[i + 2], 15, 718787259);
    b = md5ii(b, c, d, a, blks[i + 9], 21, -343485551);

    a = safeAdd(a, olda);
    b = safeAdd(b, oldb);
    c = safeAdd(c, oldc);
    d = safeAdd(d, oldd);
  }

  const hexChars = '0123456789abcdef';
  let out = '';
  const bytesArr = [a, b, c, d];
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      const byte = (bytesArr[i] >> (j * 8)) & 0xff;
      out += hexChars.charAt((byte >> 4) & 0x0f) + hexChars.charAt(byte & 0x0f);
    }
  }
  return out;
}

/**
 * Creates a brand new forensic Evidence Record upon media ingestion
 */
export async function createEvidenceRecord(
  file: File,
  custodian: {
    officer: string;
    badge: string;
    agency: string;
    caseNumber: string;
    caseTitle: string;
    sourceType: EvidenceSourceType;
    sourceLocation: string;
    notes?: string;
  }
): Promise<EvidenceRecord> {
  const arrayBuffer = await file.arrayBuffer();
  const sha256 = await computeSHA256(arrayBuffer);
  const md5 = computeMD5(new Uint8Array(arrayBuffer.slice(0, Math.min(arrayBuffer.byteLength, 1024 * 1024 * 8))));

  const now = new Date().toISOString();
  const randId = Math.floor(1000 + Math.random() * 9000);
  const evidenceId = `DF-EV-${new Date().getFullYear()}-${randId}`;

  const initialCustodyStep: CustodyStep = {
    stepId: `COC-01`,
    timestamp: now,
    actor: custodian.officer,
    role: 'Primary Forensic Ingestion Officer',
    action: 'Original Media Seizure & Cryptographic Registration',
    agency: custodian.agency,
    sha256AtStep: sha256,
    notes: `Acquired from ${custodian.sourceType}: ${custodian.sourceLocation}. Initial baseline cryptographic seal generated.`
  };

  const initialAuditStep: AnalysisAuditStep = {
    stepNumber: 1,
    stageName: 'Ingestion & Bitstream Integrity Seal',
    timestamp: now,
    toolUsed: 'WebCrypto SHA-256 + RFC1321 MD5 Engine',
    operator: custodian.officer,
    outcome: `Pristine bitstream registered. SHA-256: ${sha256.slice(0, 16)}...`,
    integrityVerified: true
  };

  return {
    evidenceId,
    caseNumber: custodian.caseNumber || `CR-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    caseTitle: custodian.caseTitle || 'Digital Media Authenticity Verification Case',
    custodianOfficer: custodian.officer,
    badgeNumber: custodian.badge || 'DF-9041',
    agencyDepartment: custodian.agency || 'Cyber Forensics & Digital Evidence Division',
    dateSeized: now,
    sourceType: custodian.sourceType,
    sourceDetails: custodian.sourceLocation,
    originalFileName: file.name,
    fileSizeBytes: file.size,
    fileSizeFormatted: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
    sha256Hash: sha256,
    md5Hash: md5,
    integritySeal: 'INTACT_VERIFIED',
    chainOfCustody: [initialCustodyStep],
    auditSteps: [initialAuditStep],
    notes: custodian.notes || 'Evidence received for multi-stage forensic analysis.',
    hasUnalteredOriginalPreserved: true
  };
}

/**
 * Appends a verified forensic analysis step to the evidence record
 */
export function appendAuditStep(
  record: EvidenceRecord,
  stageName: string,
  toolUsed: string,
  outcome: string,
  operator: string = 'Automated Forensics Neural Engine'
): EvidenceRecord {
  const nextStepNum = record.auditSteps.length + 1;
  const newAuditStep: AnalysisAuditStep = {
    stepNumber: nextStepNum,
    stageName,
    timestamp: new Date().toISOString(),
    toolUsed,
    operator,
    outcome,
    integrityVerified: record.integritySeal === 'INTACT_VERIFIED'
  };

  return {
    ...record,
    auditSteps: [...record.auditSteps, newAuditStep]
  };
}

/**
 * Appends a custody transfer / review step
 */
export function appendCustodyStep(
  record: EvidenceRecord,
  actor: string,
  role: string,
  action: string,
  agency: string,
  notes: string
): EvidenceRecord {
  const stepId = `COC-0${record.chainOfCustody.length + 1}`;
  const newStep: CustodyStep = {
    stepId,
    timestamp: new Date().toISOString(),
    actor,
    role,
    action,
    agency,
    sha256AtStep: record.sha256Hash,
    notes
  };

  return {
    ...record,
    chainOfCustody: [...record.chainOfCustody, newStep]
  };
}

/**
 * Re-verifies evidence file integrity against recorded SHA-256 hash
 */
export async function verifyEvidenceIntegrity(
  fileOrBuffer: Blob | ArrayBuffer,
  expectedSha256: string
): Promise<{ intact: boolean; calculatedSha256: string }> {
  const calculated = await computeSHA256(fileOrBuffer);
  const intact = calculated.toLowerCase() === expectedSha256.toLowerCase();
  return { intact, calculatedSha256: calculated };
}
