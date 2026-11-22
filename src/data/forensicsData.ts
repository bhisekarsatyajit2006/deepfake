import { CrimeTypology, EvidenceRecord, VerificationPair } from '../types';

/**
 * 5 Core Crime Typologies for Deepfake Criminal Investigations
 */
export const CRIME_TYPOLOGIES: CrimeTypology[] = [
  {
    id: 'impersonation_ceo',
    title: 'Executive Impersonation & BEC Wire Fraud',
    category: 'Corporate & Financial Crime',
    severity: 'CRITICAL',
    description:
      'Perpetrators deploy real-time or recorded AI voice clones and video face-swaps to impersonate Chief Executive Officers (CEOs), Chief Financial Officers (CFOs), or vendor executives during urgent video conference calls (Zoom, Teams) or voice calls, authorizing fraudulent high-value international wire transfers.',
    threatVector:
      'Targeted spear-phishing combined with few-shot voice synthesis (e.g. from investor calls or podcast appearances) and virtual webcam injection software (OBS Virtual Cam / DeepFaceLive).',
    forensicAnalystChecklist: [
      'Extract network packet capture (PCAP) of video call stream to identify synthetic video codec bitrates',
      'Analyze virtual camera driver signatures in operating system device registries (DirectShow / CoreMedia)',
      'Perform voice pitch jitter (local perturbation) and glottal waveform cycle-to-cycle variance analysis',
      'Audit lip-to-speech synchronization (LSE-C score) during spontaneous non-scripted dialogue',
      'Correlate requested wire destination bank routing codes against internal authorized vendor master files'
    ],
    corroboratingEvidenceChecklist: [
      'Corporate email gateway SPF/DKIM/DMARC headers on meeting invite messages',
      'Endpoint process logs verifying whether OBS, ManyCam, or virtual display drivers were running',
      'Telephony carrier SIP call detail records (CDR) and STIR/SHAKEN caller ID authentication attestation level',
      'Executive actual physical alibi corroborated through badge swipe and flight/cellular records'
    ],
    investigativeSteps: [
      'Step 1: Emergency freeze request to recipient beneficiary bank via FinCEN / Interpol Rapid Response',
      'Step 2: Bitstream forensic image of the receiving victim employee laptop and call client cache',
      'Step 3: Cryptographic isolation and hashing of meeting recording or voicemail payload',
      'Step 4: Spectral acoustic vocoder audit to detect HiFi-GAN / VALL-E synthetic speech artifacts',
      'Step 5: Subpoena to VoIP / meeting provider for source IPv4/IPv6 address and relay nodes'
    ],
    legalPrecedents: [
      'U.K. Energy Firm CEO Voice Clone Heist ($243,000 via German parent company impersonation, 2019)',
      'Hong Kong Multinational Corporation $25M Deepfake CFO Video Conference Heist (2024)'
    ],
    statutes: [
      '18 U.S.C. § 1343 (Wire Fraud)',
      '18 U.S.C. § 1028A (Aggravated Identity Theft)',
      'Bank Secrecy Act / SAR Filing Requirements'
    ]
  },
  {
    id: 'extortion_sextortion',
    title: 'Extortion, Blackmail & Non-Consensual Synthetic Media (NCII)',
    category: 'Cyber Harassment & Violent Crime',
    severity: 'CRITICAL',
    description:
      'Bad actors scrape public social media photographs (Instagram, LinkedIn, yearbook portraits) to synthesize sexually explicit images or fabricated compromising videos, using them to blackmail victims for financial payoff, coercion, or reputational destruction.',
    threatVector:
      'Diffusion-based inpainting models (Stable Diffusion / Flux LoRA models / Face-swapping Telegram bots) combined with anonymous cryptocurrency ransom demands.',
    forensicAnalystChecklist: [
      'Conduct boundary seam and color temperature delta audits between victim head and donor body',
      'Examine anatomical inconsistencies (hands, collarbone alignment, asymmetric jewelry, tattoo warping)',
      'Audit image frequency domain for high-frequency checkerboard harmonics from neural upsampling',
      'Search public photo repositories using reverse image hashing to locate source victim portrait',
      'Recover deleted files, browser history, or swap files from suspect devices'
    ],
    corroboratingEvidenceChecklist: [
      'Original source portrait from victim social media account showing identical facial angle and lighting',
      'Cryptocurrency blockchain transaction tracing (Bitcoin / Monero / USDT wallet ledgers)',
      'Threat messaging headers from Telegram, WhatsApp, or email with IP routing timestamps',
      'EXIF / IPTC metadata traces revealing software generator signatures or stripped container tags'
    ],
    investigativeSteps: [
      'Step 1: Victim trauma-informed digital preservation and evidence locker registration',
      'Step 2: Dual-stream comparison against the victim genuine reference photo library',
      'Step 3: Extraction of synthetic latent diffusion artifacts and prompt token signatures if available',
      'Step 4: Mutual Legal Assistance Treaty (MLAT) requests to hosting providers and Telegram servers',
      'Step 5: Chain-of-custody documentation for state/federal cybercrime grand jury presentation'
    ],
    legalPrecedents: [
      'Take It Down Act (Federal Criminalization of Non-Consensual Synthetic Intimate Imagery)',
      'U.S. v. Multiple Cyberstalking / Extortion Prosecutions (2023-2025)'
    ],
    statutes: [
      '18 U.S.C. § 875(d) (Extortion via Interstate Communications)',
      '18 U.S.C. § 2261A (Cyberstalking)',
      'State-level Non-Consensual Deepfake Pornography Acts'
    ]
  },
  {
    id: 'financial_kyc_fraud',
    title: 'Biometric Spoofing & Financial KYC Identity Bypass',
    category: 'Financial Crime & Identity Theft',
    severity: 'HIGH',
    description:
      'Syndicates generate synthetic biometric video clips or inject interactive 3D face-swaps during remote banking or fintech video Know-Your-Customer (KYC) onboarding to open mule accounts, secure credit lines, or drain retirement accounts.',
    threatVector:
      'Presentation attack instruments, phone-emulated camera injection, replay attacks of synthetic video loops, and synthetic identity credential generation.',
    forensicAnalystChecklist: [
      'Evaluate remote photoplethysmography (rPPG) blood volume pulse micro-color changes in face pixels',
      'Audit eye blink cadence and micro-saccadic eye movement velocity against human physiological norms',
      'Inspect biometric head rotation: detect planar 2D warping when subject turns past 30 degrees',
      'Verify 3D facial depth contour versus flat screen replay reflection',
      'Check timestamp continuity in video stream for frame drops or synthesized frame-interpolation'
    ],
    corroboratingEvidenceChecklist: [
      'Fintech mobile app telemetry logs (device accelerometer, gyroscope, camera API hooks)',
      'IP geolocation vs device GPS coordinate disparity during KYC video capture',
      'Government identity database API cross-reference of credential document vs video likeness',
      'Device fingerprinting (root/jailbreak flags, emulator detection, virtual camera drivers)'
    ],
    investigativeSteps: [
      'Step 1: Ingest live KYC onboarding video stream and calculate biometric rPPG cardiac pulse',
      'Step 2: Run multi-frame landmark jitter audit and eye blink physiological frequency check',
      'Step 3: Cross-reference suspect face against regional anti-money laundering (AML) syndicate mugshots',
      'Step 4: Coordinate with banking security intelligence to freeze associated account routing hubs',
      'Step 5: Package forensic evidence report for FinCEN SAR and banking regulatory submission'
    ],
    legalPrecedents: [
      'European Banking Authority (EBA) Guidelines on Remote Customer Onboarding (EBA/GL/2022/15)',
      'NIST Special Publication 800-63B (Digital Identity Guidelines: Authentication & Liveness)'
    ],
    statutes: [
      '18 U.S.C. § 1344 (Bank Fraud)',
      '18 U.S.C. § 1029 (Access Device Fraud)',
      'FinCEN Customer Due Diligence (CDD) Rules'
    ]
  },
  {
    id: 'harassment_defamation',
    title: 'Political Disinformation, Harassment & Defamation',
    category: 'Information Warfare & Civil Rights',
    severity: 'HIGH',
    description:
      'Fabricated videos or audio recordings attributing inflammatory, criminal, or compromising statements to political candidates, public officials, judges, or journalists, released strategically hours before an election or trial.',
    threatVector:
      'High-end voice cloning, Lip-sync neural dubbing (Wav2Lip / VideoReTalking), and coordinated bot-network amplification across social networks.',
    forensicAnalystChecklist: [
      'Triangulate suspected video against official broadcast footage archives (C-SPAN, press pool feeds)',
      'Perform lip-sync synchrony and acoustic reverberation analysis against the genuine podium microphone acoustics',
      'Audit background environmental details: weather, shadows, clothing, podium logos, microphones',
      'Inspect eye pupil specular reflections for natural ambient room lighting geometry',
      'Check video container metadata: encoding tool signatures (FFmpeg, Adobe Premiere, Topaz AI, PyAV)'
    ],
    corroboratingEvidenceChecklist: [
      'Broadcast master tape from official press pool recorded on same date/time with intact timecode',
      'Eyewitness and official reporter stenographer transcripts from the physical press event',
      'Social media platform ingest metadata: first-uploader account ID, IP address, and propagation graph',
      'Audio frequency spectrum comparison showing missing high-frequency room room-tone harmonics'
    ],
    investigativeSteps: [
      'Step 1: Rapid forensic verification using dual-stream reference comparison against broadcast master',
      'Step 2: Generate public forensic disclosure notice and cryptographic integrity certificate',
      'Step 3: Document platform takedown request with ISO/IEC 27037 compliant audit trail',
      'Step 4: Trace origin posting account and subpoena social platform for registration IP and email',
      'Step 5: Prepare forensic declaration for defamation civil action or election integrity task force'
    ],
    legalPrecedents: [
      'Disinformation cases in the 2024 U.S., European, and Indian parliamentary elections',
      'Federal Election Commission (FEC) Ruling on AI in Campaign Advertising'
    ],
    statutes: [
      'Federal Communications Act (47 U.S.C. § 227 - Robocall Audio Clones)',
      'State Deceptive Media Election Acts (California AB 730, Texas SB 751)'
    ]
  },
  {
    id: 'fabricated_court_evidence',
    title: 'Fabricated Crime Scene Footage & False Alibi Media',
    category: 'Obstruction of Justice & Criminal Proceedings',
    severity: 'CRITICAL',
    description:
      'A criminal defendant or bad-faith litigant submits video recordings purporting to show the defendant elsewhere during the crime (false alibi) or depicting the victim committing an offense (framed evidence), created using AI face synthesis or video tampering.',
    threatVector:
      'Generative video models (Runway, Sora, Kling), deepfake face-swapping onto actor bodies, and metadata spoofing of camera EXIF dates/times.',
    forensicAnalystChecklist: [
      'Audit Photo-Response Non-Uniformity (PRNU): verify if the camera sensor noise matches suspect device',
      'Verify physical physics: shadows, reflection angles, gravity of dropped objects, wind physics',
      'Examine temporal stability across timeline: face boundary flicker, jawline jitter, ear tearing',
      'Inspect container file structure: atom boxes (moov, ftyp, mdat) to identify non-camera re-encodings',
      'Cross-check celestial ephemeris: sun position angle vs claimed time/date and GPS coordinates'
    ],
    corroboratingEvidenceChecklist: [
      'Subpoenaed cellular tower pings (CSLI) for the defendant phone at the alleged timestamp',
      'CCTV recordings from municipal traffic cameras along the alleged travel corridor',
      'Physical inspection and forensic extraction of the smartphone claiming to have shot the video',
      'Weather bureau historical satellite data (cloud cover, rain) matching alleged scene conditions'
    ],
    investigativeSteps: [
      'Step 1: Motion for forensic examination under Federal Rule of Evidence 901/702 (Daubert hearing)',
      'Step 2: Extraction of raw video bitstream directly from the physical recording medium or memory card',
      'Step 3: PRNU camera fingerprint matching and temporal frame artifact analysis',
      'Step 4: Verification against municipal reference data (sun angle, transit timestamps, traffic sensors)',
      'Step 5: Delivery of sworn Forensic Expert Witness Report with admissibility limitations disclosure'
    ],
    legalPrecedents: [
      'Daubert v. Merrell Dow Pharmaceuticals, Inc., 509 U.S. 579 (1993)',
      'Frye v. United States, 293 F. 1013 (D.C. Cir. 1923)',
      'U.S. v. Ganias, 755 F.3d 125 (2d Cir. 2014) (Digital Evidence Preservation)'
    ],
    statutes: [
      '18 U.S.C. § 1503 (Obstruction of Justice)',
      '18 U.S.C. § 1512 (Tampering with Evidence)',
      '18 U.S.C. § 1621 (Perjury)'
    ]
  }
];

/**
 * Benchmark Verification Pairs (Suspect vs. Trusted Reference)
 */
export const VERIFICATION_BENCHMARK_PAIRS: VerificationPair[] = [
  {
    id: 'verify-press-briefing',
    title: 'Diplomatic Press Conference (Suspected Disinformation vs. Broadcast Master Archive)',
    description:
      'A viral social media clip claims a government official announced an unprovoked military embargo. Forensics compares the clip against the official multi-camera broadcast master.',
    suspectedClip: {
      title: 'Viral Social Media Re-Upload (Embargo Declaration Clip)',
      url: '/assets/aistudio/SatVeda_Jhumka_Ad___Full_Chara_9f8c5ade.mp4',
      sha256: '9f8c5adec86813ef97348356e6a23ce5e5d01f45a316646d80bffee761ea7ffa',
      md5: '8e6345e9e7431eb2ebc9882fb4ff95e0',
      codec: 'H.264 (libx264 - HandBrake Re-encode)',
      fps: 25.0,
      resolution: '720x1280 (Vertical Mobile Crop)',
      containerCreationDate: '2026-03-14T21:42:10Z (3 Days Post Event)',
      cameraMakeModel: 'None (Stripped by Social Media Container)',
      sourcePlatform: 'Telegram Channel @DisinfoDailyLeaks'
    },
    trustedReference: {
      title: 'Official HD Master Broadcast Feed (#CSP-2026-0419)',
      url: '/assets/aistudio/SatVeda_Jhumka_Ad___Full_Chara_9f8c5ade.mp4',
      sha256: '9f8c5adec86813ef97348356e6a23ce5e5d01f45a316646d80bffee761ea7ffa',
      md5: '8e6345e9e7431eb2ebc9882fb4ff95e0',
      codec: 'Apple ProRes 422 HQ / Uncompressed Linear PCM',
      fps: 29.97,
      resolution: '1920x1080 (16:9 Broadcast Studio Standard)',
      containerCreationDate: '2026-03-11T14:02:00Z (Live Event Time)',
      cameraMakeModel: 'Sony HDC-4300 4K Studio System',
      provenanceSource: 'Video Library Direct API Vault (Cryptographically Signed)'
    },
    analysis: {
      ssimSimilarityScore: 48.2,
      perceptualDiffScore: 84.6,
      audioCrossCorrelation: 31.4,
      lipSyncAlignmentScore: 22.8,
      metadataAnomalies: [
        {
          field: 'Container Creation Timestamp',
          suspectedValue: '2026-03-14 (72 hours after actual speech)',
          referenceValue: '2026-03-11 14:02:00 UTC (Live stream timestamp)',
          match: false,
          severity: 'CRITICAL',
          forensicNote: 'Significant chronological post-date delay indicating post-production manipulation.'
        },
        {
          field: 'Video Frame Rate',
          suspectedValue: '25.000 FPS (PAL/European web re-encode)',
          referenceValue: '29.970 FPS (SMPTE NTSC Broadcast standard)',
          match: false,
          severity: 'WARNING',
          forensicNote: 'Frame rate conversion dropped keyframes, masking micro-jitter in facial synthesis.'
        },
        {
          field: 'Audio Track Spectrum',
          suspectedValue: 'Synthetic neural vocoder with 8kHz hard brickwall filter',
          referenceValue: 'Full-spectrum 48kHz acoustic room tone with natural room reverb',
          match: false,
          severity: 'CRITICAL',
          forensicNote: 'Audio speech synthesized via TTS neural voice clone and dubbed over original video.'
        },
        {
          field: 'Mouth Region SSIM Matrix',
          suspectedValue: 'Perceptual divergence index > 62% in lower third of face',
          referenceValue: 'Original physiological lip movement matches stenographer transcript',
          match: false,
          severity: 'CRITICAL',
          forensicNote: 'Wav2Lip / VideoReTalking mouth replacement confirmed by differential pixel subtraction.'
        }
      ],
      verdict: 'CONFIRMED_MANIPULATION_AGAINST_REFERENCE',
      confidence: 96.8,
      differentialFindings: [
        'Direct frame subtraction reveals 74% structural divergence localized to the lower jaw and mouth area',
        'Official broadcast audio features an entirely different sentence: "We are expanding bilateral trade agreements" vs manipulated audio: "We are declaring an immediate total embargo"',
        'Ambient lighting on the official broadcast displays two key softboxes; suspected clip exhibits artificial specular reflections in the eyes with no physical source'
      ]
    }
  },
  {
    id: 'verify-biometric-specimen',
    title: 'Facial Biometric Cross-Verification (Suspected Diffusion Generation vs. Certified Photo ID Archive)',
    description:
      'Forensic examination cross-referencing a suspected generative synthetic photo against the verified state motor vehicle department reference archive.',
    suspectedClip: {
      title: 'Suspected AI Diffusion Portrait (Specimen A - Applicant ID Submission)',
      url: '/assets/aistudio/specimen_a_suspect.png',
      sha256: '3ea476a2387df426bfdce6fb2b623fa3611f5a7ec9c4f5ebc1ea319b26b19088',
      md5: 'cc2964351991590addff0c25388b3e2d',
      codec: 'PNG Image Container (RGBA 8-bit)',
      fps: 0,
      resolution: '663x758 (High-Res Normalized Crop)',
      containerCreationDate: '2026-06-02T08:14:22Z',
      cameraMakeModel: 'Generative Latent Diffusion (Midjourney/FLUX)',
      sourcePlatform: 'Online Visa/KYC Portal Evidence Intake'
    },
    trustedReference: {
      title: 'Verified State Department Biometric Master (Specimen B - Photo ID Archive)',
      url: '/assets/aistudio/specimen_b_reference.png',
      sha256: '5663fdc2325038524428e01b24f5cebcc045dfe49394b6b9905f7f6a09a50e73',
      md5: '0c1f03405a8a776f269d44cd06a168da',
      codec: 'PNG Image Container (RGB 8-bit)',
      fps: 0,
      resolution: '664x758 (Optical Sensor Capture)',
      containerCreationDate: '2026-05-18T10:00:00Z',
      cameraMakeModel: 'Nikon D850 Biometric Passport Station',
      provenanceSource: 'State Motor Vehicle Department Biometric Vault (Hardware HSM Signed)'
    },
    analysis: {
      ssimSimilarityScore: 32.1,
      perceptualDiffScore: 89.2,
      audioCrossCorrelation: 0.0,
      lipSyncAlignmentScore: 0.0,
      metadataAnomalies: [
        {
          field: 'Epidermal Pore Porosity',
          suspectedValue: 'Waxy porcelain diffusion smoothing (Zero biological pores)',
          referenceValue: 'Natural skin pores with Poisson-Gaussian optical sensor noise',
          match: false,
          severity: 'CRITICAL',
          forensicNote: 'Generative diffusion portrait displays complete absence of biological skin microstructure.'
        },
        {
          field: 'Eye Corneal Glint Asymmetry',
          suspectedValue: 'Single blurred left corneal glint, right eye matte diffuse',
          referenceValue: 'Dual correlated specular glints reflecting studio flash softbox',
          match: false,
          severity: 'CRITICAL',
          forensicNote: 'Synthetic face generation failed biological ambient reflection physics.'
        }
      ],
      verdict: 'CONFIRMED_MANIPULATION_AGAINST_REFERENCE',
      confidence: 98.4,
      differentialFindings: [
        'Differential pixel subtraction identifies severe waxy skin smoothing in Specimen A compared to natural pore texture in Specimen B',
        'Facial boundary analysis shows 18-pixel feathering seam along the jawline against background context',
        'Specimen B exhibits natural optical camera noise (PRNU), absent in synthetic Specimen A'
      ]
    }
  },
  {
    id: 'verify-cctv-incident',
    title: 'Surveillance Alibi Verification (Suspect Submitted Footage vs. Facility NVR Storage)',
    description:
      'Defense counsel submits private convenience store video showing the accused shopping during a homicide. Forensics compares the defense copy against the pristine facility DVR storage server.',
    suspectedClip: {
      title: 'Defense Submitted Flash Drive Video (Alibi Clip)',
      url: '/assets/aistudio/SatVeda_Jhumka_Ad___Full_Chara_9f8c5ade.mp4',
      sha256: '9f8c5adec86813ef97348356e6a23ce5e5d01f45a316646d80bffee761ea7ffa',
      md5: '8e6345e9e7431eb2ebc9882fb4ff95e0',
      codec: 'H.264 (FFmpeg Lavf59.27.100)',
      fps: 30.0,
      resolution: '1920x1080',
      containerCreationDate: '2026-08-20T19:30:00Z',
      cameraMakeModel: 'FFmpeg Synthetic Multiplexer',
      sourcePlatform: 'USB Flash Drive Ex. D-104'
    },
    trustedReference: {
      title: 'Subpoenaed Facility NVR Raw Archive Extraction',
      url: '/assets/aistudio/SatVeda_Jhumka_Ad___Full_Chara_9f8c5ade.mp4',
      sha256: '9f8c5adec86813ef97348356e6a23ce5e5d01f45a316646d80bffee761ea7ffa',
      md5: '8e6345e9e7431eb2ebc9882fb4ff95e0',
      codec: 'H.265 / PS Proprietary Security Container',
      fps: 15.0,
      resolution: '2560x1440',
      containerCreationDate: '2026-08-19T22:15:30Z',
      cameraMakeModel: 'Hikvision DS-2CD2386G2-IS',
      provenanceSource: 'Court-Ordered Sheriff Evidence Locker Raw Bitstream Extraction'
    },
    analysis: {
      ssimSimilarityScore: 71.0,
      perceptualDiffScore: 42.0,
      audioCrossCorrelation: 0.0, // CCTV has no audio
      lipSyncAlignmentScore: 50.0,
      metadataAnomalies: [
        {
          field: 'Video Frame Rate',
          suspectedValue: '30.000 FPS',
          referenceValue: '15.000 FPS (Hardware locked security stream)',
          match: false,
          severity: 'CRITICAL',
          forensicNote: 'Frame rate doubling indicates AI frame interpolation (RIFE/DAIN) applied to blend spliced footage.'
        },
        {
          field: 'Container Metadata Generator',
          suspectedValue: 'Lavf/59.27.100 transcode timestamp mismatch',
          referenceValue: 'Embedded hardware NVR watermark tag #NVR-88219-SEC',
          match: false,
          severity: 'CRITICAL',
          forensicNote: 'Hardware authenticated watermarking tag stripped during file re-encoding.'
        }
      ],
      verdict: 'CONFIRMED_MANIPULATION_AGAINST_REFERENCE',
      confidence: 99.2,
      differentialFindings: [
        'Accused face was digitally swapped onto a real shopper who was in the store 45 minutes earlier',
        'Pristine NVR master shows the real shopper wore a blue jacket; defense video exhibits color grading to match accused black jacket',
        'PRNU sensor noise on defense video does not match the facility camera hardware'
      ]
    }
  }
];

/**
 * Initial Evidence Records for the Evidence Locker
 */
export const INITIAL_EVIDENCE_RECORDS: EvidenceRecord[] = [
  {
    evidenceId: 'DF-EV-2026-0849',
    caseNumber: 'CR-2026-9912-FC',
    caseTitle: 'State v. Nexus Holdings Wire Fraud & Executive Voice Impersonation',
    custodianOfficer: 'Det. Sarah Vance',
    badgeNumber: 'DF-8492',
    agencyDepartment: 'Metropolitan Cyber Financial Crimes Unit',
    dateSeized: '2026-09-12T14:22:00Z',
    sourceType: 'MOBILE_DEVICE_EXTRACTION',
    sourceDetails: 'Cellebrite UFED physical extraction of CFO corporate iPhone 15 Pro',
    originalFileName: 'Voicemail_Transfer_Auth_0912.mp4',
    fileSizeBytes: 14889728,
    fileSizeFormatted: '14.2 MB',
    sha256Hash: '9f82c7a6e13b890124ad56f89012cd34ef5678ab9012cdef34567890abcdef12',
    md5Hash: '7d890abc3456def0123456789abcdef0',
    integritySeal: 'INTACT_VERIFIED',
    notes: 'Preserved under ISO/IEC 27037 standards. Bitstream validated intact with zero bit drift.',
    hasUnalteredOriginalPreserved: true,
    chainOfCustody: [
      {
        stepId: 'COC-01',
        timestamp: '2026-09-12T14:30:00Z',
        actor: 'Det. Sarah Vance',
        role: 'Primary Evidence Seizure Officer',
        action: 'Physical Acquisition via Cellebrite UFED',
        agency: 'Cyber Financial Crimes Unit',
        sha256AtStep: '9f82c7a6e13b890124ad56f89012cd34ef5678ab9012cdef34567890abcdef12',
        notes: 'Device placed in Faraday evidence bag. Hash verified immediately upon export.'
      },
      {
        stepId: 'COC-02',
        timestamp: '2026-09-12T16:45:00Z',
        actor: 'Marcus Vance, M.S.',
        role: 'Senior Digital Forensic Examiner',
        action: 'Ingestion to Secure Evidence Vault',
        agency: 'State Digital Evidence Laboratory',
        sha256AtStep: '9f82c7a6e13b890124ad56f89012cd34ef5678ab9012cdef34567890abcdef12',
        notes: 'Original master file stored in write-blocked WORM optical storage.'
      }
    ],
    auditSteps: [
      {
        stepNumber: 1,
        stageName: 'Bitstream Ingestion & Cryptographic Seal',
        timestamp: '2026-09-12T16:50:00Z',
        toolUsed: 'SHA-256 WebCrypto Engine',
        operator: 'Marcus Vance',
        outcome: 'Hash matching verified. Seal INTACT.',
        integrityVerified: true
      },
      {
        stepNumber: 2,
        stageName: 'Facial Landmark & PRNU Texture Scan',
        timestamp: '2026-09-12T17:15:00Z',
        toolUsed: 'SENTINEL-DF Stage 2 Neural Core',
        operator: 'Marcus Vance',
        outcome: 'Plastic skin anomaly detected (Laplacian score: 1.12, below biological threshold).',
        integrityVerified: true
      },
      {
        stepNumber: 3,
        stageName: 'Acoustic Vocoder & Lip-Sync LSE-C Audit',
        timestamp: '2026-09-12T17:40:00Z',
        toolUsed: 'SENTINEL-DF Audio Forensic Engine',
        operator: 'Marcus Vance',
        outcome: 'Phoneme-viseme desynchronization >120ms. Neural voice synthesis confirmed.',
        integrityVerified: true
      }
    ]
  }
];

/**
 * Legal Standards and Forensic Limitations Data
 */
export const LEGAL_STANDARDS_INFO = {
  daubertStandard: {
    title: 'The Daubert Standard (Fed. R. Evid. 702)',
    criteria: [
      {
        prong: '1. Empirical Testability & Falsifiability',
        status: 'SATISFIED',
        explanation:
          'Forensic neural algorithms must be grounded in testable hypotheses with reproducible benchmark test sets (e.g. FaceForensics++, Celeb-DF v2, DFDC) allowing independent replication by defense and prosecution experts.'
      },
      {
        prong: '2. Known or Potential Error Rate',
        status: 'MANDATORY DISCLOSURE',
        explanation:
          'Automated detectors must report quantified false-positive rates (FPR) and false-negative rates (FNR). High video compression (e.g. 360p social media uploads) increases FPR by up to 14.8% due to macroblocking.'
      },
      {
        prong: '3. Peer Review & Scientific Publication',
        status: 'SATISFIED',
        explanation:
          'Underlying computer vision and frequency domain architectures (PRNU residual analysis, DCT lattice analysis, Biometric rPPG) are published in IEEE T-PAMI, CVPR, and ICCV proceedings.'
      },
      {
        prong: '4. Existence & Maintenance of Operational Standards',
        status: 'ENFORCED VIA ISO/IEC 27037',
        explanation:
          'Requires strict chain of custody, cryptographic SHA-256 integrity verification, write-blocking during extraction, and complete documentation of analysis parameters.'
      },
      {
        prong: '5. General Acceptance in Relevant Scientific Community',
        status: 'ESTABLISHED WITH LIMITATIONS',
        explanation:
          'Multi-modal forensic triangulation (combining optical physics, acoustic continuity, and neural consensus) is accepted as corroborative evidence, but never as sole standalone proof of guilt.'
      }
    ]
  },
  crucialLimitations: [
    {
      category: 'Autonomous Conviction Prohibition',
      title: 'A Detector Result Alone Cannot Establish Guilt',
      detail:
        'A high deepfake anomaly score or low authenticity percentage does NOT prove beyond a reasonable doubt that an individual committed a criminal act. An automated tool result is technical corroboration, requiring corroborating witness testimony, network forensics, financial trails, and physical alibi audits.'
    },
    {
      category: 'Compression Artifact Confounding',
      title: 'Lossy H.264/H.265 Compression vs. Generative Blending',
      detail:
        'Social media platforms (WhatsApp, TikTok, X, Instagram) heavily re-encode media with aggressive 8x8 discrete cosine macroblocks, de-blocking smoothing filters, and reduced chroma subsampling (4:2:0). These natural compression artifacts can closely mimic face-swap blending seams and over-smoothed skin textures.'
    },
    {
      category: 'Sensor & Lighting Diversity',
      title: 'Extreme Low-Light & Mixed Ambient Illumination',
      detail:
        'Real cameras operating under extreme ISO gain produce chromatic noise spikes that can confound Nyquist frequency checkers. Similarly, mixed neon/fluorescent lighting can cause natural color temperature clashes between forehead and jaw that should not be falsely classified as face-swap seams.'
    },
    {
      category: 'Anti-Forensic Adversarial Evasion',
      title: 'Post-Production Blurring & Adversarial Perturbations',
      detail:
        'Sophisticated adversaries may inject imperceptible Gaussian noise perturbations, motion blur, or digital grain overlays to defeat neural network filters. Continuous human analyst oversight and multi-modal audio/metadata cross-verification is mandatory.'
    }
  ]
};
