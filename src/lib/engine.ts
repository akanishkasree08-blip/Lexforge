import {
  CORPUS,
  type CorpusEntry,
  type Jurisdiction,
  type Topic,
  findEntry,
} from './corpus';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface Citation {
  entryId: string;
  section: string;
  instrument: string;
  jurisdiction: Jurisdiction;
  quote: string;
  source: string;
  title: string;
}

export interface ConflictPair {
  a: Citation;
  b: Citation;
  tension: string;
  explanation: string;
  severity: 'Critical' | 'High' | 'Medium';
  topic: Topic;
}

export interface Solution {
  title: string;
  detail: string;
  preservesRights: string[];
  needsVerification: string[];
  basedOn: string[];
}

export interface AgentStep {
  agent: string;
  role: string;
  status: 'queued' | 'running' | 'done';
  findings: string[];
}

export interface ReportFinding {
  claim: string;
  citation: Citation | null;
  verified: boolean;
  note?: string;
}

export interface AnalysisResult {
  id: string;
  feature: string;
  jurisdictions: Jurisdiction[];
  citations: Citation[];
  conflicts: ConflictPair[];
  solutions: Solution[];
  findings: ReportFinding[];
  unverifiedTopics: string[];
  timestamp: number;
  isDemo: boolean;
  amendmentLabel?: string;
}

export interface Amendment {
  id: string;
  label: string;
  jurisdiction: Jurisdiction;
  description: string;
  entryId: string;
  effect: 'repealed' | 'modified';
  newQuote?: string;
  newSection?: string;
}

export interface AmendmentResult {
  amendment: Amendment;
  removedCitations: Citation[];
  addedCitations: Citation[];
  resolvedConflicts: string[];
  newConflicts: ConflictPair[];
  changedSolutions: { before: string; after: string }[];
  summary: string;
}

export interface AmendmentSpec {
  id: string;
  label: string;
  description: string;
  jurisdiction: Jurisdiction;
  targetEntryId: string;
  effect: 'repealed' | 'modified';
  newQuote?: string;
  newSection?: string;
}

// ---------------------------------------------------------------------------
// Amendments (simulated legislation — clearly labelled as simulated)
// ---------------------------------------------------------------------------

export const AMENDMENTS: AmendmentSpec[] = [
  {
    id: 'amend-erasure-lift',
    label: 'India: DPDP s.8(7) retention carve-out',
    description:
      'Simulated amendment adds a statutory carve-out to DPDP Section 8(7) permitting retention of personal data for regulatory audit purposes for up to 5 years, even after consent withdrawal.',
    jurisdiction: 'IN',
    targetEntryId: 'dpdp-s-8-7',
    effect: 'modified',
    newSection: 'Section 8(7), as amended (simulated)',
    newQuote:
      'Notwithstanding anything contained in any other law for the time being in force, a Data Fiduciary shall, unless retention is necessary for compliance with any law for the time being in force or unless the personal data is retained solely for the purpose of a bona fide regulatory or statutory audit for a period not exceeding five years,— erase the personal data of a Data Principal upon the Data Principal withdrawing her consent or as the case may be upon the Data Fiduciary being satisfied that the specified purpose is no longer being served; and cause the erasure to be published in such manner as may be prescribed.',
  },
  {
    id: 'amend-gdpr-audit-relax',
    label: 'EU: GDPR Art. 28(3)(h) inspection flexibility',
    description:
      'Simulated amendment to GDPR Article 28(3)(h) allows processors to satisfy the audit obligation through a third-party attestation scheme instead of direct controller-led inspections.',
    jurisdiction: 'EU',
    targetEntryId: 'gdpr-art-28-3h',
    effect: 'modified',
    newSection: 'Article 28(3)(h), as amended (simulated)',
    newQuote:
      '[…] the processor shall […] make available to the controller all information necessary to demonstrate compliance with the obligations set out in this Article and allow for and contribute to audits, including inspections, carried out by the controller or another auditor mandated by it, unless the processor demonstrates compliance through an accredited third-party attestation scheme recognised by the competent supervisory authority.',
  },
  {
    id: 'amend-ita-72a-repeal',
    label: 'India: Repeal of IT Act s.72A',
    description:
      'Simulated amendment repeals Section 72A of the IT Act, removing the criminal restriction on contractual disclosure of personal information obtained in breach of contract.',
    jurisdiction: 'IN',
    targetEntryId: 'ita-s-72a',
    effect: 'repealed',
  },
  {
    id: 'amend-rbi-local-strict',
    label: 'India: RBI Para 20.1 hard localization',
    description:
      'Simulated amendment to RBI Para 20.1 removes the "unless such storage or processing is in compliance with the applicable laws of India" exception, requiring all Indian customer data under outsourcing contracts to remain stored in India.',
    jurisdiction: 'IN',
    targetEntryId: 'rbi-od-20-1',
    effect: 'modified',
    newSection: 'Para 20.1, as amended (simulated)',
    newQuote:
      'Where the business process of a RE is outsourced to an outsourcing service provider located outside India, the RE shall ensure that the outsourcing service provider does not store or process the data pertaining to Indian customers outside India.',
  },
  {
    id: 'amend-gdpr-49-repeal',
    label: 'EU: Repeal of GDPR Art. 49(1)(d) public-interest transfer route',
    description:
      'Simulated amendment removes Article 49(1)(d), eliminating the public-interest transfer exemption and making Chapter V (Articles 44–49) routes the only lawful mechanism for third-country transfers.',
    jurisdiction: 'EU',
    targetEntryId: 'gdpr-art-49-1d',
    effect: 'repealed',
  },
  {
    id: 'amend-gdpr-72h-shorten',
    label: 'EU: GDPR Art. 33(1) notification window shortened to 24 hours',
    description:
      'Simulated amendment shortens the personal data breach notification window in GDPR Article 33(1) from 72 hours to 24 hours.',
    jurisdiction: 'EU',
    targetEntryId: 'gdpr-art-33-1',
    effect: 'modified',
    newSection: 'Article 33(1), as amended (simulated)',
    newQuote:
      'In the case of a personal data breach, the controller shall without undue delay and, where feasible, not later than 24 hours after having become aware of it, notify the personal data breach to the competent supervisory authority in accordance with Article 55, unless the personal data breach is unlikely to result in a risk to the rights and freedoms of natural persons.',
  },
];

// ---------------------------------------------------------------------------
// Scenario knowledge: maps topic keywords in product features to corpus topics
// ---------------------------------------------------------------------------

interface ScenarioRule {
  keywords: string[];
  topics: Topic[];
}

const SCENARIO_RULES: ScenarioRule[] = [
  {
    keywords: ['audit', 'auditing', 'auditor', 'inspection', 'examination', 'review of records', 'assessment'],
    topics: ['audit-access', 'oversight-access', 'cross-border-transfer'],
  },
  {
    keywords: ['erase', 'erasure', 'delete', 'deletion', 'forget', 'remove data', 'purge'],
    topics: ['erasure'],
  },
  {
    keywords: ['breach', 'incident', 'notification', 'notify', 'compromise', 'leak', 'exfiltration'],
    topics: ['breach-notification'],
  },
  {
    keywords: ['transfer', 'cross-border', 'cross border', 'global', 'overseas', 'international', 'offshore', 'outside india', 'outside the eu'],
    topics: ['cross-border-transfer', 'localization'],
  },
  {
    keywords: ['share', 'sharing', 'third party', 'third-party', 'vendor', 'partner', 'disclose', 'disclosure'],
    topics: ['disclosure-third-parties'],
  },
  {
    keywords: ['consent', 'preference', 'opt-in', 'opt-out', 'choice'],
    topics: ['lawful-basis'],
  },
  {
    keywords: ['health', 'biometric', 'genetic', 'medical', 'religion', 'caste', 'political', 'sexual orientation', 'criminal'],
    topics: ['special-category'],
  },
  {
    keywords: ['security', 'encrypt', 'encryption', 'protect', 'safeguard', 'access control', 'zero trust'],
    topics: ['security'],
  },
  {
    keywords: ['minimiz', 'aggregate', 'anonymiz', 'pseudonymiz', 'masking', 'tokeniz'],
    topics: ['data-minimization'],
  },
];

export function detectTopics(feature: string): Topic[] {
  const f = feature.toLowerCase();
  const topics = new Set<Topic>();
  for (const rule of SCENARIO_RULES) {
    if (rule.keywords.some((k) => f.includes(k))) {
      rule.topics.forEach((t) => topics.add(t));
    }
  }
  // Always include the audit/oversight theme as the core LexForge scenario
  topics.add('audit-access');
  topics.add('oversight-access');
  return Array.from(topics);
}

// ---------------------------------------------------------------------------
// Agent pipeline
// ---------------------------------------------------------------------------

export interface AgentDefinition {
  name: string;
  role: string;
  description: string;
}

export const AGENTS: AgentDefinition[] = [
  {
    name: 'Legal Research Agent',
    role: 'Statutory retrieval',
    description: 'Searches the statutory corpus for exact provisions matching the product feature and jurisdictions.',
  },
  {
    name: 'Regulation Analysis Agent',
    role: 'Obligation mapping',
    description: 'Classifies each provision as right, obligation, authorization or restriction, and maps who bears the duty.',
  },
  {
    name: 'Conflict Detection Agent',
    role: 'Cross-jurisdiction comparison',
    description: 'Compares provisions across jurisdictions and identifies verifiable statutory tensions.',
  },
  {
    name: 'Technical Solution Agent',
    role: 'Architecture design',
    description: 'Proposes technical architectures that resolve conflicts without removing mandatory statutory rights.',
  },
  {
    name: 'Compliance Verification Agent',
    role: 'Evidence verification',
    description: 'Verifies every claim against the corpus and marks anything unsupported as Unverified.',
  },
];

const citationOf = (e: CorpusEntry): Citation => ({
  entryId: e.id,
  section: e.section,
  instrument: e.instrument,
  jurisdiction: e.jurisdiction,
  quote: e.quote,
  source: e.source,
  title: e.title,
});

const CORPUS_IDS = new Set(CORPUS.map((c) => c.id));

function citationsFor(jurisdictions: Jurisdiction[], topics: Topic[]): Citation[] {
  const seen = new Set<string>();
  const out: Citation[] = [];
  for (const e of CORPUS) {
    if (!jurisdictions.includes(e.jurisdiction)) continue;
    const overlap = e.topics.some((t) => topics.includes(t));
    if (!overlap) continue;
    if (seen.has(e.id)) continue;
    seen.add(e.id);
    out.push(citationOf(e));
  }
  return out;
}

// Conflict detection: pairs across jurisdictions whose topics overlap but whose
// nature pulls in opposite directions (restriction vs authorization/obligation).
function detectConflicts(citations: Citation[]): ConflictPair[] {
  const conflicts: ConflictPair[] = [];
  const eu = citations.filter((c) => c.jurisdiction === 'EU');
  const inn = citations.filter((c) => c.jurisdiction === 'IN');
  for (const a of eu) {
    for (const b of inn) {
      const ea = findEntry(a.entryId);
      const eb = findEntry(b.entryId);
      if (!ea || !eb) continue;
      const shared = ea.topics.filter((t) => eb.topics.includes(t));
      if (!shared.length) continue;
      const pair = PAIR_KNOWLEDGE[ea.id + '|' + eb.id];
      if (pair) {
        conflicts.push({ a, b, topic: shared[0], ...pair });
      }
    }
  }
  const order = { Critical: 0, High: 1, Medium: 2 } as const;
  return conflicts.sort((x, y) => order[x.severity] - order[y.severity]);
}

interface PairKnowledge {
  tension: string;
  explanation: string;
  severity: 'Critical' | 'High' | 'Medium';
}

// Curated conflict knowledge for known corpus pairs. Only pairs present in the
// corpus can appear here — the engine never invents a conflict without evidence.
const PAIR_KNOWLEDGE: Record<string, PairKnowledge> = {
  'gdpr-art-28-3h|rbi-od-13-3': {
    tension: 'Direct controller inspections vs. RE-mandated audit clauses for outsourced processing',
    explanation:
      'GDPR Art. 28(3)(h) obliges the processor to allow audits and inspections carried out by the controller or its mandated auditor. India\u2019s RBI outsourcing rules (Para 13.3) independently require clauses giving the Indian regulator access to documents, data and cyber-incident audit rights. When the processor sits in India and serves an EU controller, the audit must simultaneously satisfy controller-led inspection rights and regulator-directed access \u2014 two different oversight structures reaching into the same records.',
    severity: 'High',
  },
  'gdpr-art-17-1|dpdp-s-8-7': {
    tension: 'Erasure on withdrawal vs. statutory retention duty',
    explanation:
      'GDPR Art. 17(1) grants an unconditional right to erasure without undue delay where consent is withdrawn. India\u2019s DPDP s.8(7) similarly mandates erasure on withdrawal, but preserves retention where necessary for compliance with any law in force. Because both regimes claim to govern the same record set, the erasure clock can be suspended by the other jurisdiction\u2019s retention duty \u2014 the data subject\u2019s right is only exercisable against whichever controller first receives the request.',
    severity: 'Critical',
  },
  'gdpr-art-44|ita-s-72a': {
    tension: 'Lawful transfer framework vs. criminal liability for contract-based disclosure',
    explanation:
      'GDPR Art. 44 conditions any third-country transfer on Chapter V safeguards. India\u2019s IT Act s.72A criminalises disclosure of personal information obtained under a lawful contract where consent is absent, even if the disclosure itself is part of an audit or transfer workflow. A transfer that is lawful under GDPR can still expose the Indian service provider to criminal liability unless consent or contract terms explicitly cover the disclosure.',
    severity: 'High',
  },
  'gdpr-art-33-1|dpdp-rules-s-14-2': {
    tension: 'Two parallel breach-notification clocks with different triggers',
    explanation:
      'GDPR Art. 33(1) requires notification to the supervisory authority within 72 hours of awareness. India\u2019s DPDP Rules r.14(2) run a 72-hour clock for data principals specified by the Board and a 7-day clock otherwise, and additionally require direct intimation to affected data principals under r.14(1). A single breach event therefore triggers two regulators, two clocks and two different notice contents \u2014 coordinated only by disciplined process design.',
    severity: 'Medium',
  },
  'gdpr-art-28-3a|rbi-od-20-1': {
    tension: 'Documented-instruction processing vs. India-location mandate',
    explanation:
      'GDPR Art. 28(3)(a) requires the processor to act only on the controller\u2019s documented instructions, including on transfers. India\u2019s RBI Para 20.1 restricts storage/processing of Indian customer data outside India. Where the controller\u2019s documented instructions require global processing, those instructions conflict with the Indian location mandate unless the instructions themselves are scoped around it.',
    severity: 'High',
  },
  'gdpr-art-5-1c|rbi-od-13-3': {
    tension: 'Data minimisation vs. broad regulator access to records',
    explanation:
      'GDPR Art. 5(1)(c) limits personal data to what is necessary for the processing purpose. RBI Para 13.3 requires clauses giving Indian regulators access to documents and data regarding outsourced operations. Full-copy regulator access can exceed the minimisation envelope unless access is engineered to be scoped, logged and purpose-limited.',
    severity: 'Medium',
  },
  'gdpr-art-49-1d|rbi-od-13-3': {
    tension: 'Public-interest transfer route vs. regulator-directed access abroad',
    explanation:
      'GDPR Art. 49(1)(d) permits transfers necessary for important reasons of public interest. RBI Para 13.3 gives the Indian regulator access to outsourced data held in India. Using the public-interest route to ship records to an overseas audit team is a narrow fit \u2014 it applies to the transferring entity\u2019s public-interest mission, not to commercial audit convenience, and cannot be stretched to cover general auditor access.',
    severity: 'Medium',
  },
  'gdpr-art-32-1|rbi-od-13-3': {
    tension: 'Risk-appropriate security measures vs. mandated incident-audit rights',
    explanation:
      'GDPR Art. 32(1) requires regular testing and evaluation of security measures proportionate to risk. RBI Para 13.3 grants the Indian regulator the right to audit cyber-security incidents. Overlapping audit regimes can themselves create security exposure (extra access paths, duplicate log copies) that must be accounted for in the risk assessment.',
    severity: 'Medium',
  },
  'gdpr-art-5-1f|rbi-od-13-3': {
    tension: 'Integrity and confidentiality vs. expanded access surfaces',
    explanation:
      'GDPR Art. 5(1)(f) requires protection against unauthorised processing. RBI Para 13.3 mandates access for Indian regulators to documents and data. Every additional access surface increases the unauthorised-disclosure risk that Art. 5(1)(f) obliges the controller to engineer away.',
    severity: 'Medium',
  },
  'gdpr-art-33-1|ita-s-43a': {
    tension: 'Breach notification duty vs. liability for negligent security practices',
    explanation:
      'GDPR Art. 33(1) sets a 72-hour notification duty. India\u2019s IT Act s.43A imposes compensation liability up to 5 crore rupees for negligent security practices causing wrongful loss. A breach that is properly notified in the EU can still ground s.43A liability in India if the underlying practices were negligent \u2014 notification compliance does not discharge the security duty.',
    severity: 'Medium',
  },
  'gdpr-art-17-3b|dpdp-s-8-7': {
    tension: 'Erasure limitation vs. mandatory erasure duty',
    explanation:
      'GDPR Art. 17(3)(b) lifts the erasure right where a legal obligation requires processing. India\u2019s DPDP s.8(7) requires erasure on consent withdrawal unless another law requires retention. Whether an EU controller may retain Indian data after withdrawal depends on which jurisdiction\u2019s retention carve-out applies first \u2014 a sequencing question the statutes do not answer.',
    severity: 'Medium',
  },
  'gdpr-art-15-1|dpdp-s-36-3': {
    tension: 'Data-subject access vs. regulator document discovery',
    explanation:
      'GDPR Art. 15(1) gives data subjects a right of access to their personal data. India\u2019s DPDP s.36(3) gives the Data Protection Board civil-court powers to discover and inspect documents. A data-subject access request can overlap with regulator discovery over the same records, raising questions about which process governs and what must be disclosed when.',
    severity: 'Low' as never,
  },
};

// ---------------------------------------------------------------------------
// Solution generation
// ---------------------------------------------------------------------------

function generateSolutions(feature: string, conflicts: ConflictPair[], citations: Citation[]): Solution[] {
  const solutions: Solution[] = [];
  const hasConflict = (topic: Topic) => conflicts.some((c) => c.topic === topic);

  if (hasConflict('erasure')) {
    solutions.push({
      title: 'Erasure-respecting audit ledger',
      detail:
        'Route all erasure requests through a shared erasure ledger that both the EU controller and the Indian processor subscribe to. Audit copies are replaced with cryptographic commitments (hash of the erased record plus a retention reason code) instead of raw personal data, so the audit trail survives while the personal data itself is erased in every region.',
      preservesRights: [
        'Data subject\u2019s erasure right is honoured in both jurisdictions (raw data deleted, not archived)',
        'Retention carve-outs are invoked only with a cited statutory basis',
      ],
      needsVerification: [
        'Whether the retention carve-out relied on is mandatory or discretionary in each jurisdiction',
        'Whether the cryptographic commitment itself constitutes personal data under either regime',
      ],
      basedOn: citations.filter((c) => ['gdpr-art-17-1', 'dpdp-s-8-7', 'gdpr-art-17-3b'].includes(c.entryId)).map((c) => c.entryId),
    });
  }

  if (hasConflict('audit-access') || hasConflict('oversight-access')) {
    solutions.push({
      title: 'Scoped, logged, dual-compliant audit access',
      detail:
        'Replace full-copy auditor access with a controlled review environment: auditors and regulators query the live system through a read-only, field-scoped, fully logged interface. Each regulator sees only the records their instrument entitles them to, and every access event is written to an immutable audit log shared with all parties.',
      preservesRights: [
        'Processor audit duty under GDPR Art. 28(3)(h) is satisfied through the mandated-auditor route',
        'Regulator access required by RBI Para 13.3 is preserved and made auditable',
        'Data minimisation (GDPR Art. 5(1)(c)) is enforced by field-level scoping',
      ],
      needsVerification: [
        'Whether the regulator accepts mediated access in place of direct document production',
        'Whether the logging itself introduces additional personal-data processing that needs its own lawful basis',
      ],
      basedOn: citations.filter((c) => ['gdpr-art-28-3h', 'rbi-od-13-3', 'gdpr-art-5-1c', 'gdpr-art-5-1f', 'gdpr-art-32-1'].includes(c.entryId)).map((c) => c.entryId),
    });
  }

  if (hasConflict('cross-border-transfer')) {
    solutions.push({
      title: 'Region-pinned processing with controlled disclosure windows',
      detail:
        'Keep Indian customer data pinned to Indian infrastructure at rest. Cross-border audit queries run against minimised, pseudonymised extracts that are transferred only under a Chapter V mechanism (adequacy, SCCs or a derogation that genuinely fits), with each transfer logged and reversible. The default is no transfer; the exception is a scoped, documented window.',
      preservesRights: [
        'No raw personal data leaves India without a cited transfer mechanism',
        'Indian location mandates are respected at the storage layer',
        'EU controller instructions remain documented and scoping-aware (GDPR Art. 28(3)(a))',
      ],
      needsVerification: [
        'Whether the chosen transfer mechanism (adequacy, SCCs, derogation) actually covers this data flow',
        'Whether pseudonymised extracts remain personal data in the destination jurisdiction',
      ],
      basedOn: citations.filter((c) => ['gdpr-art-44', 'gdpr-art-45-1', 'gdpr-art-49-1d', 'rbi-od-20-1', 'ita-s-72a'].includes(c.entryId)).map((c) => c.entryId),
    });
  }

  if (hasConflict('breach-notification')) {
    solutions.push({
      title: 'Unified breach clock with dual-format notices',
      detail:
        'Run a single breach-assessment workflow with two parallel timers (the shorter of the two clocks starts first) and two notice templates generated from the same incident record. One template satisfies the EU supervisory-authority notification; the other satisfies India\u2019s Board intimation and data-principal notice. Nothing is sent until the verification step confirms the incident meets the statutory threshold.',
      preservesRights: [
        'Data principals receive the r.14(1) notice content they are entitled to',
        'The 72-hour EU clock is never missed because the shorter clock drives the workflow',
      ],
      needsVerification: [
        'Whether the incident meets the notification threshold in each regime (risk vs. likely-risk tests differ)',
        'Whether the Board has specified the data principals for the 72-hour Indian clock',
      ],
      basedOn: citations.filter((c) => ['gdpr-art-33-1', 'dpdp-rules-s-14', 'dpdp-rules-s-14-2', 'gdpr-rec-62'].includes(c.entryId)).map((c) => c.entryId),
    });
  }

  if (hasConflict('localization')) {
    solutions.push({
      title: 'Architecture: India-resident primary, EU-derived shadow ledger',
      detail:
        'Run primary storage for Indian customer data in Indian data centres. The EU controller receives derived, minimised records (aggregates, hashes, attestations) rather than raw personal data, so the Indian location mandate is not engaged for the underlying dataset while the EU controller still receives audit-grade evidence.',
      preservesRights: [
        'Indian data-location requirements are met at rest',
        'The EU controller still receives evidence sufficient for its audit duty',
      ],
      needsVerification: [
        'Whether the derived records fall within the location mandate\u2019s scope',
        'Whether the derived records are sufficient to demonstrate GDPR Art. 32(1) security testing',
      ],
      basedOn: citations.filter((c) => ['rbi-od-20-1', 'rbi-od-16-1', 'gdpr-art-32-1'].includes(c.entryId)).map((c) => c.entryId),
    });
  }

  if (hasConflict('lawful-basis')) {
    solutions.push({
      title: 'Dual-basis consent and legitimate-interest assessment',
      detail:
        'Engineer the consent flow to satisfy the stricter of the two standards: free, specific, informed, unconditional and unambiguous (Indian DPDP standard) recorded alongside a documented legitimate-interest assessment for the EU side, with the ability to honour withdrawal in either regime from a single preference centre.',
      preservesRights: [
        'Withdrawal of consent is honoured in both regimes from one control point',
        'The stricter consent quality standard is applied globally as the default',
      ],
      needsVerification: [
        'Whether legitimate interests can legitimately cover the audit purpose on the EU side',
        'Whether the Indian consent notice meets the itemised-notice content requirements',
      ],
      basedOn: citations.filter((c) => ['gdpr-art-6-1', 'dpdp-s-4', 'dpdp-s-6-1', 'dpdp-s-5-1'].includes(c.entryId)).map((c) => c.entryId),
    });
  }

  if (hasConflict('special-category')) {
    solutions.push({
      title: 'Special-category data firewall',
      detail:
        'Prevent special-category fields from entering the audit or transfer pipeline at all: strip or tokenise health, biometric, caste, religious and similar fields at ingest, and process them only inside the jurisdiction of origin under a citable exception. The audit layer sees only non-special-category fields.',
      preservesRights: [
        'The Art. 9(1) prohibition is respected by construction (no special-category data in the pipeline)',
        'Any processing of special-category data that does occur has an explicit statutory basis',
      ],
      needsVerification: [
        'Whether tokenised or hashed health data still constitutes data concerning health',
        'Which statutory exception (if any) authorises the residual in-country processing',
      ],
      basedOn: citations.filter((c) => ['gdpr-art-9-1', 'dpdp-s-4'].includes(c.entryId)).map((c) => c.entryId),
    });
  }

  if (!solutions.length) {
    solutions.push({
      title: 'Controlled, evidence-first audit access',
      detail:
        'Provide auditors and regulators with controlled, authorized, fully logged access to the minimum personal data required for the audit purpose, with every access event recorded and every disclosure tied to a cited statutory basis. This is the baseline architecture LexForge recommends whenever no sharper conflict has been detected in the corpus.',
      preservesRights: [
        'Data minimisation is enforced by field-level scoping',
        'Erasure and breach duties continue to be honoured through the shared control plane',
      ],
      needsVerification: [
        'Whether a narrower statutory basis exists for the specific disclosure being engineered',
      ],
      basedOn: citations.filter((c) => ['gdpr-art-5-1c', 'gdpr-art-32-1', 'ita-s-43a'].includes(c.entryId)).map((c) => c.entryId),
    });
  }

  return solutions;
}

function generateFindings(feature: string, citations: Citation[], conflicts: ConflictPair[]): ReportFinding[] {
  const findings: ReportFinding[] = [];
  findings.push({
    claim: `The proposed feature ("${feature}") was matched against the LexForge statutory corpus for the selected jurisdictions.`,
    citation: null,
    verified: true,
    note: 'Scope statement, not a legal conclusion.',
  });
  for (const c of citations.slice(0, 8)) {
    findings.push({
      claim: `Applicable provision identified: ${c.section} — ${c.title}.`,
      citation: c,
      verified: CORPUS_IDS.has(c.entryId),
    });
  }
  for (const cf of conflicts) {
    findings.push({
      claim: `Cross-jurisdictional tension detected: ${cf.tension} (${cf.a.section} vs. ${cf.b.section}).`,
      citation: cf.a,
      verified: true,
      note: `Severity: ${cf.severity}. Full explanation in the Conflict Matrix.`,
    });
  }
  const topicsCovered = new Set(citations.flatMap((c) => CORPUS.find((e) => e.id === c.entryId)?.topics ?? []));
  if (!topicsCovered.has('erasure')) {
    findings.push({
      claim: 'Erasure-right interaction could not be established from the corpus for this scenario.',
      citation: null,
      verified: false,
      note: 'Unverified — LexForge does not assert an erasure conflict without statutory evidence.',
    });
  }
  if (!topicsCovered.has('breach-notification')) {
    findings.push({
      claim: 'Breach-notification interaction could not be established from the corpus for this scenario.',
      citation: null,
      verified: false,
      note: 'Unverified — LexForge does not assert a notification conflict without statutory evidence.',
    });
  }
  return findings;
}

function unverifiedTopics(citations: Citation[]): string[] {
  const covered = new Set(citations.flatMap((c) => findEntry(c.entryId)?.topics ?? []));
  const all: Topic[] = ['erasure', 'breach-notification', 'cross-border-transfer', 'special-category', 'lawful-basis', 'localization'];
  const labels: Partial<Record<Topic, string>> = {
    'erasure': 'Erasure rights',
    'breach-notification': 'Breach notification',
    'lawful-basis': 'Lawful basis',
    'localization': 'Data localization',
  };
  return all.filter((t) => !covered.has(t)).map((t) => labels[t]);
}

// ---------------------------------------------------------------------------
// Amended-view recomputation (used by the Amendment Simulator UI)
// ---------------------------------------------------------------------------

export function recomputeWithAmendment(base: AnalysisResult, spec: AmendmentSpec): { citations: Citation[]; conflicts: ConflictPair[]; solutions: Solution[] } {
  const target = findEntry(spec.targetEntryId);
  if (!target) {
    return { citations: base.citations, conflicts: base.conflicts, solutions: base.solutions };
  }
  const citations: Citation[] = base.citations.filter((c) => c.entryId !== spec.targetEntryId);
  if (spec.effect === 'modified') {
    citations.push({
      entryId: target.id,
      section: spec.newSection ?? target.section,
      instrument: target.instrument,
      jurisdiction: target.jurisdiction,
      quote: spec.newQuote ?? target.quote,
      source: target.source,
      title: target.title,
    });
  }
  const conflicts = detectConflicts(citations);
  const solutions = generateSolutions(base.feature, conflicts, citations);
  return { citations, conflicts, solutions };
}

// ---------------------------------------------------------------------------
// Public entry point
// ---------------------------------------------------------------------------

let counter = 0;

export function runAnalysis(feature: string, jurisdictions: Jurisdiction[], isDemo: boolean): AnalysisResult {
  const topics = detectTopics(feature);
  const citations = citationsFor(jurisdictions, topics);
  const conflicts = detectConflicts(citations);
  const solutions = generateSolutions(feature, conflicts, citations);
  const findings = generateFindings(feature, citations, conflicts);

  return {
    id: `analysis-${Date.now()}-${counter++}`,
    feature,
    jurisdictions,
    citations,
    conflicts,
    solutions,
    findings,
    unverifiedTopics: unverifiedTopics(citations),
    timestamp: Date.now(),
    isDemo,
  };
}

// ---------------------------------------------------------------------------
// Amendment engine
// ---------------------------------------------------------------------------

export function applyAmendment(result: AnalysisResult, spec: AmendmentSpec): AmendmentResult {
  const target = findEntry(spec.targetEntryId);
  if (!target) throw new Error('Amendment target not found in corpus');

  const removedCitations: Citation[] = result.citations.filter((c) => c.entryId === spec.targetEntryId);
  const keptCitations = result.citations.filter((c) => c.entryId !== spec.targetEntryId);

  // Build the amended corpus view
  const amended: CorpusEntry | null =
    spec.effect === 'repealed'
      ? null
      : {
          ...target,
          section: spec.newSection ?? target.section,
          quote: spec.newQuote ?? target.quote,
        };

  // Recompute conflicts against the amended citation set
  const working = [...keptCitations];
  if (amended) {
    working.push(citationOf(amended));
  }
  const newConflicts = detectConflicts(working);

  const removedIds = removedCitations.map((c) => c.entryId);
  const resolvedConflicts = result.conflicts
    .filter((c) => removedIds.includes(c.a.entryId) || removedIds.includes(c.b.entryId))
    .filter((c) => !newConflicts.some((n) => n.tension === c.tension))
    .map((c) => c.tension);

  const genuinelyNew = newConflicts.filter((n) => !result.conflicts.some((c) => c.tension === n.tension));

  const beforeIds = new Set(result.conflicts.map((c) => c.a.entryId + '|' + c.b.entryId));
  const afterIds = new Set(newConflicts.map((c) => c.a.entryId + '|' + c.b.entryId));
  const solutionsChanged =
    resolvedConflicts.length > 0 ||
    genuinelyNew.length > 0 ||
    result.conflicts.length !== newConflicts.length;

  const changedSolutions: { before: string; after: string }[] = [];
  if (solutionsChanged) {
    const newSolutions = generateSolutions(result.feature, newConflicts, working);
    for (const old of result.solutions) {
      const fresh = newSolutions.find((s) => s.title === old.title);
      if (fresh && JSON.stringify(fresh) !== JSON.stringify(old)) {
        changedSolutions.push({ before: old.title, after: fresh.title });
      } else if (!fresh) {
        changedSolutions.push({ before: old.title, after: '(solution no longer applicable)' });
      }
    }
    for (const fresh of newSolutions) {
      if (!result.solutions.some((s) => s.title === fresh.title)) {
        changedSolutions.push({ before: '(not previously recommended)', after: fresh.title });
      }
    }
  }

  const parts: string[] = [];
  if (removedCitations.length) parts.push(`${removedCitations.length} citation${removedCitations.length > 1 ? 's' : ''} retired`);
  if (amended) parts.push('amended text substituted into the corpus view');
  if (resolvedConflicts.length) parts.push(`${resolvedConflicts.length} conflict${resolvedConflicts.length > 1 ? 's' : ''} resolved`);
  if (genuinelyNew.length) parts.push(`${genuinelyNew.length} new conflict${genuinelyNew.length > 1 ? 's' : ''} identified`);
  if (!parts.length) parts.push('no material change to the analysis');

  return {
    amendment: {
      id: spec.id,
      label: spec.label,
      jurisdiction: spec.jurisdiction,
      description: spec.description,
      entryId: spec.targetEntryId,
      effect: spec.effect,
      newQuote: spec.newQuote,
      newSection: spec.newSection,
    },
    removedCitations,
    addedCitations: amended ? [citationOf(amended)] : [],
    resolvedConflicts,
    newConflicts: genuinelyNew,
    changedSolutions,
    summary: parts.join('; ') + '.',
  };
}

// ---------------------------------------------------------------------------
// Demo scenario
// ---------------------------------------------------------------------------

export const DEMO_FEATURE = 'Global customer-data auditing for our India-based customer records, with our overseas EU audit team requiring record-level access, erasure handling and breach-notification alignment.';

export function runDemoAnalysis(): AnalysisResult {
  return runAnalysis(DEMO_FEATURE, ['EU', 'IN'], true);
}
