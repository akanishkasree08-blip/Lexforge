import { useCallback, useMemo, useRef, useState } from 'react';
import { Landmark, ScrollText } from 'lucide-react';
import { Logo, DisclaimerBanner, EmptyState, SectionTitle, Badge } from '@/components/ui';
import AnalysisInput from '@/components/AnalysisInput';
import AgentPipeline from '@/components/AgentPipeline';
import Dashboard from '@/components/Dashboard';
import ConflictMatrix from '@/components/ConflictMatrix';
import Solutions from '@/components/Solutions';
import AmendmentSimulator from '@/components/AmendmentSimulator';
import EvidencePanel from '@/components/EvidencePanel';
import ReportGenerator from '@/components/ReportGenerator';
import { CORPUS, JURISDICTIONS, type Jurisdiction } from '@/lib/corpus';
import {
  AGENTS,
  AMENDMENTS,
  runAnalysis,
  runDemoAnalysis,
  recomputeWithAmendment,
  type AnalysisResult,
  type AmendmentResult,
  type AmendmentSpec,
} from '@/lib/engine';

type Tab = 'overview' | 'evidence' | 'conflicts' | 'solutions' | 'simulator' | 'report';

const TABS: { id: Tab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'evidence', label: 'Statutory evidence' },
  { id: 'conflicts', label: 'Conflict Matrix' },
  { id: 'solutions', label: 'Solutions' },
  { id: 'simulator', label: 'Amendment Simulator' },
  { id: 'report', label: 'Report' },
];

const toCitation = (e: (typeof CORPUS)[number]) => ({
  entryId: e.id,
  section: e.section,
  instrument: e.instrument,
  jurisdiction: e.jurisdiction,
  quote: e.quote,
  source: e.source,
  title: e.title,
});

export default function App() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [statuses, setStatuses] = useState<Array<'queued' | 'running' | 'done'>>(() => AGENTS.map(() => 'queued'));
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('overview');
  const [activeAmendment, setActiveAmendment] = useState<AmendmentSpec | null>(null);
  const [amendmentResult, setAmendmentResult] = useState<AmendmentResult | null>(null);
  const [amendRunning, setAmendRunning] = useState(false);
  const [showCorpus, setShowCorpus] = useState(false);
  const runSeq = useRef(0);

  const runAgents = useCallback(async (feature: string, jurisdictions: Jurisdiction[], isDemo: boolean) => {
    const seq = ++runSeq.current;
    setError(null);
    setRunning(true);
    setAmendmentResult(null);
    setActiveAmendment(null);
    setTab('overview');
    setStatuses(AGENTS.map(() => 'queued'));

    const next = (i: number) => {
      if (seq !== runSeq.current) return;
      setStatuses((prev) => prev.map((s, idx) => (idx < i ? 'done' : idx === i ? 'running' : 'queued')));
    };

    try {
      const waits = [900, 850, 1100, 900, 750];
      for (let i = 0; i < waits.length; i++) {
        next(i);
        await new Promise((r) => setTimeout(r, waits[i]));
        if (seq !== runSeq.current) return;
      }
      const res = runAnalysis(feature, jurisdictions, isDemo);
      setStatuses(AGENTS.map(() => 'done'));
      setResult(res);
      setRunning(false);
    } catch {
      if (seq !== runSeq.current) return;
      setError('The analysis engine hit an unexpected error. Please adjust the input and try again.');
      setRunning(false);
    }
  }, []);

  const handleRun = useCallback(
    (feature: string, jurisdictions: Jurisdiction[]) => runAgents(feature, jurisdictions, false),
    [runAgents]
  );

  const handleDemo = useCallback(() => {
    const demo = runDemoAnalysis();
    void runAgents(demo.feature, demo.jurisdictions, true);
  }, [runAgents]);

  const handleInject = useCallback(
    async (spec: AmendmentSpec) => {
      if (!result) return;
      setAmendRunning(true);
      setError(null);
      await new Promise((r) => setTimeout(r, 1100));
      try {
        const applied = recomputeWithAmendment(result, spec);
        const delta: AmendmentResult = {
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
          removedCitations: result.citations.filter((c) => c.entryId === spec.targetEntryId),
          addedCitations:
            spec.effect === 'modified' ? applied.citations.filter((c) => c.entryId === spec.targetEntryId) : [],
          resolvedConflicts: result.conflicts
            .filter(
              (c) =>
                (c.a.entryId === spec.targetEntryId || c.b.entryId === spec.targetEntryId) &&
                !applied.conflicts.some((n) => n.tension === c.tension)
            )
            .map((c) => c.tension),
          newConflicts: applied.conflicts.filter((n) => !result.conflicts.some((c) => c.tension === n.tension)),
          changedSolutions: applied.solutions
            .filter((s) => !result.solutions.some((o) => JSON.stringify(o) === JSON.stringify(s)))
            .map((s) => {
              const old = result.solutions.find((o) => o.title === s.title);
              return { before: old ? old.title : '(not previously recommended)', after: s.title };
            }),
          summary: '',
        };
        const bits: string[] = [];
        if (delta.removedCitations.length) bits.push(`${delta.removedCitations.length} citation${delta.removedCitations.length > 1 ? 's' : ''} ${spec.effect === 'repealed' ? 'retired from the analysis' : 'replaced with the amended text'}`);
        if (delta.resolvedConflicts.length) bits.push(`${delta.resolvedConflicts.length} conflict${delta.resolvedConflicts.length > 1 ? 's' : ''} resolved`);
        if (delta.newConflicts.length) bits.push(`${delta.newConflicts.length} new conflict${delta.newConflicts.length > 1 ? 's' : ''} identified`);
        if (delta.changedSolutions.length) bits.push(`${delta.changedSolutions.length} recommendation${delta.changedSolutions.length > 1 ? 's' : ''} revised`);
        if (!bits.length) bits.push('no material change to the analysis');
        delta.summary = bits.join('; ') + '.';

        setActiveAmendment(spec);
        setAmendmentResult(delta);
        setResult({
          ...result,
          citations: applied.citations,
          conflicts: applied.conflicts,
          solutions: applied.solutions,
          amendmentLabel: spec.label,
        });
      } catch {
        setError('Could not apply the simulated amendment. Please try again.');
      } finally {
        setAmendRunning(false);
      }
    },
    [result]
  );

  const corpusStats = useMemo(
    () => ({
      provisions: CORPUS.length,
      instruments: new Set(CORPUS.map((c) => c.instrument)).size,
      jurisdictions: JURISDICTIONS.length,
    }),
    []
  );

  const corpusCitations = useMemo(() => CORPUS.map(toCitation), []);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Logo />
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleDemo}
              disabled={running}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-navy-200 bg-navy-50 px-3.5 py-2 text-[13px] font-medium text-navy-800 hover:bg-navy-100 transition-colors disabled:opacity-50"
            >
              <Landmark className="w-4 h-4" /> Run demo project
            </button>
            <button
              onClick={() => setShowCorpus((v) => !v)}
              aria-expanded={showCorpus}
              className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-[13px] font-medium text-slate-600 hover:bg-slate-50 transition-colors"
            >
              <ScrollText className="w-4 h-4" /> {corpusStats.provisions} provisions
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 pb-20">
        {/* Hero */}
        <section className="pt-10 pb-8 sm:pt-14">
          <div className="max-w-3xl">
            <Badge tone="gold">Hackathon build · simulated multi-agent engine</Badge>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-navy-900 leading-[1.1] mt-4">
              Cross-border compliance, argued from the{' '}
              <span className="text-gold-600">actual statutory text</span>.
            </h1>
            <p className="mt-4 text-[16px] text-slate-600 leading-relaxed">
              LexForge runs five focused agents over a curated corpus of real statutory provisions,
              detects cross-jurisdictional conflicts with exact quotations, and engineers solutions
              that preserve mandatory rights. Every claim is verifiable — anything the corpus cannot
              establish is marked <span className="font-medium text-amber-700">Unverified</span>,
              never invented.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              {['India · DPDP Act 2023', 'EU · GDPR', 'IT Act 2000', 'RBI Outsourcing Directions', 'DORA', 'DPDP Rules 2025'].map((t) => (
                <span key={t} className="rounded-full bg-white border border-slate-200 px-3 py-1 text-[12px] text-slate-600">
                  {t}
                </span>
              ))}
            </div>
          </div>
        </section>

        <DisclaimerBanner />

        {/* Corpus explorer */}
        {showCorpus && (
          <section className="mt-6 animate-fadeUp">
            <div className="card p-6">
              <SectionTitle hint="The full corpus LexForge can cite. Provisions absent from this list cannot be asserted as verified.">
                Statutory corpus ({corpusStats.provisions} provisions · {corpusStats.instruments} instruments · {corpusStats.jurisdictions} jurisdictions)
              </SectionTitle>
              <EvidencePanel citations={corpusCitations} />
            </div>
          </section>
        )}

        {/* Input */}
        <section className="mt-8">
          <AnalysisInput onRun={handleRun} running={running} error={error} />
        </section>

        {/* Results */}
        {result && !running && (
          <section className="mt-10 animate-fadeUp">
            <div className="flex gap-1.5 overflow-x-auto pb-1 mb-6 -mx-1 px-1">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`shrink-0 rounded-xl px-4 py-2 text-[13.5px] font-medium transition-all ${
                    tab === t.id
                      ? 'bg-navy-900 text-white shadow-sm'
                      : 'bg-white border border-slate-200 text-slate-600 hover:border-navy-300 hover:text-navy-800'
                  }`}
                >
                  {t.label}
                  {t.id === 'conflicts' && result.conflicts.length > 0 && (
                    <span
                      className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[11px] ${
                        tab === t.id ? 'bg-gold-400 text-navy-950' : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {result.conflicts.length}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {tab === 'overview' && (
              <div className="space-y-6">
                <Dashboard result={result} />
                <div className="grid lg:grid-cols-[1fr_1.4fr] gap-6">
                  <div className="card p-6">
                    <h3 className="font-display font-semibold text-navy-900 mb-1">Agent pipeline</h3>
                    <p className="text-[12.5px] text-slate-500 mb-4">
                      Analysis complete — all five agents finished. Results are deterministic given the same input.
                    </p>
                    <AgentPipeline statuses={statuses} />
                  </div>
                  <div className="card p-6">
                    <h3 className="font-display font-semibold text-navy-900 mb-1">Scenario summary</h3>
                    <p className="text-[13px] text-slate-500 mb-4">
                      {result.isDemo ? 'Demo data — loaded for evaluation.' : 'Live analysis of your input.'}
                    </p>
                    <p className="text-[14px] text-slate-700 leading-relaxed border-l-2 border-gold-300 pl-4">
                      {result.feature}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {result.jurisdictions.map((j) => {
                        const info = JURISDICTIONS.find((x) => x.code === j);
                        return <Badge key={j} tone="navy">{info?.flag} {info?.name}</Badge>;
                      })}
                      {result.isDemo && <Badge tone="gold">Demo scenario</Badge>}
                      {result.amendmentLabel && <Badge tone="amber">Amendment simulated: {result.amendmentLabel}</Badge>}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'evidence' && <EvidencePanel citations={result.citations} />}

            {tab === 'conflicts' && (
              <div>
                <SectionTitle hint="Both statutory texts are shown verbatim, with the reasoning that connects them. If the corpus cannot evidence a conflict, LexForge reports none.">
                  Conflict Matrix
                </SectionTitle>
                <ConflictMatrix conflicts={result.conflicts} />
              </div>
            )}

            {tab === 'solutions' && <Solutions solutions={result.solutions} />}

            {tab === 'simulator' && (
              <AmendmentSimulator
                amendments={AMENDMENTS}
                onInject={handleInject}
                activeAmendment={activeAmendment}
                lastResult={amendmentResult}
                running={amendRunning}
              />
            )}

            {tab === 'report' && <ReportGenerator result={result} />}
          </section>
        )}

        {running && (
          <section className="mt-10 grid lg:grid-cols-[1fr_1.4fr] gap-6 animate-fadeUp">
            <div className="card p-6">
              <h3 className="font-display font-semibold text-navy-900 mb-4">Agent pipeline</h3>
              <AgentPipeline statuses={statuses} />
            </div>
            <div className="card p-10 flex items-center justify-center">
              <div className="text-center">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full border-2 border-gold-300 border-t-gold-500 animate-spin" />
                <p className="text-[14px] font-medium text-navy-900">Five agents are reviewing the statutory corpus…</p>
                <p className="text-[13px] text-slate-500 mt-1">
                  Retrieval, analysis, conflict detection, solution design, verification.
                </p>
              </div>
            </div>
          </section>
        )}

        {!result && !running && (
          <section className="mt-10">
            <EmptyState
              title="No analysis yet"
              body="Describe a feature and select jurisdictions above, or click “Run demo project” in the header to see the full pipeline: input → five-agent analysis → Conflict Matrix → engineered solutions → amendment simulation."
            />
          </section>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <Logo />
          <p className="text-[12px] text-slate-400 max-w-md leading-relaxed">
            LexForge provides compliance-engineering drafts for informational purposes only and does
            not constitute formal legal advice.
          </p>
        </div>
      </footer>
    </div>
  );
}
