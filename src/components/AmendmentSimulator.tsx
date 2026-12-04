import { FlaskConical, RotateCcw, MinusCircle, PlusCircle, GitCompareArrows, Info } from 'lucide-react';
import { useState } from 'react';
import { SectionTitle, Badge, CitationCard } from './ui';
import { JURISDICTIONS, type Jurisdiction } from '@/lib/corpus';
import { AMENDMENTS, type AmendmentSpec, type AmendmentResult } from '@/lib/engine';

const jName = (code: Jurisdiction) => JURISDICTIONS.find((j) => j.code === code)?.name ?? code;

export default function AmendmentSimulator({
  amendments,
  onInject,
  activeAmendment,
  lastResult,
  running,
}: {
  amendments: AmendmentSpec[];
  onInject: (spec: AmendmentSpec) => void;
  activeAmendment: AmendmentSpec | null;
  lastResult: AmendmentResult | null;
  running: boolean;
}) {
  const [selected, setSelected] = useState<string>(amendments[0]?.id ?? '');

  const spec = amendments.find((a) => a.id === selected) ?? null;

  return (
    <div className="space-y-5">
      <SectionTitle hint="Inject a simulated legislative amendment into the corpus view. LexForge instantly re-runs conflict detection and solution generation, then shows exactly what changed — no re-analysis needed. All amendments are clearly marked as simulations.">
        Live Amendment Simulator
      </SectionTitle>

      <div className="card p-6">
        <div className="grid lg:grid-cols-[1fr_auto] gap-4 items-end">
          <div>
            <label htmlFor="amend-select" className="block text-[13px] font-medium text-slate-700 mb-1.5">
              Simulated amendment to inject
            </label>
            <select
              id="amend-select"
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-[14px] text-ink-900 focus:outline-none focus:ring-2 focus:ring-navy-300 focus:border-navy-400 transition"
            >
              {amendments.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </select>
            {spec && (
              <div className="mt-3 flex flex-wrap items-center gap-2 text-[12.5px] text-slate-600">
                <Badge tone={spec.effect === 'repealed' ? 'red' : 'gold'}>
                  {spec.effect === 'repealed' ? 'Repeal' : 'Text modification'}
                </Badge>
                <Badge tone="slate">{jName(spec.jurisdiction)}</Badge>
                <span className="text-slate-500">{spec.description}</span>
              </div>
            )}
          </div>
          <button
            onClick={() => spec && onInject(spec)}
            disabled={!spec || running}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gold-500 px-5 py-2.5 text-[14px] font-semibold text-navy-950 shadow-sm hover:bg-gold-400 active:scale-[0.99] transition-all disabled:opacity-40"
          >
            <FlaskConical className="w-4 h-4" />
            Inject & re-evaluate
          </button>
        </div>
      </div>

      {running && (
        <div className="card p-6 flex items-center gap-3">
          <RotateCcw className="w-5 h-5 text-gold-600 animate-spin" />
          <p className="text-[14px] text-slate-600 font-medium">Re-running conflict detection against the amended corpus…</p>
        </div>
      )}

      {lastResult && !running && (
        <div className="space-y-5 animate-fadeUp">
          <div className="rounded-xl border border-gold-200 bg-gold-50 px-5 py-4 flex items-start gap-3">
            <Info className="w-4 h-4 text-gold-700 mt-0.5 shrink-0" />
            <p className="text-[13.5px] text-gold-900 leading-relaxed">
              <span className="font-semibold">Result of simulation:</span> {lastResult.summary}{' '}
              <span className="text-gold-700">(Simulated amendment — not real legislation.)</span>
            </p>
          </div>

          {(lastResult.removedCitations.length > 0 || lastResult.addedCitations.length > 0) && (
            <div className="card p-6">
              <h3 className="font-display font-semibold text-navy-900 mb-4 flex items-center gap-2">
                <GitCompareArrows className="w-5 h-5 text-gold-600" /> What changed in the corpus view
              </h3>
              <div className="space-y-4">
                {lastResult.removedCitations.map((c) => (
                  <div key={c.entryId} className="relative">
                    <div className="absolute -top-2 right-0 z-10">
                      <Badge tone="red"><MinusCircle className="w-3 h-3" /> {lastResult.amendment.effect === 'repealed' ? 'Repealed' : 'Replaced'}</Badge>
                    </div>
                    <div className="opacity-60">
                      <CitationCard
                        section={c.section}
                        instrument={c.instrument}
                        jurisdiction={jName(c.jurisdiction)}
                        quote={c.quote}
                        source={c.source}
                        title={c.title}
                      />
                    </div>
                  </div>
                ))}
                {lastResult.addedCitations.map((c, i) => (
                  <div key={i} className="relative">
                    <div className="absolute -top-2 right-0 z-10">
                      <Badge tone="green"><PlusCircle className="w-3 h-3" /> Amended text</Badge>
                    </div>
                    <CitationCard
                      section={c.section}
                      instrument={c.instrument}
                      jurisdiction={jName(c.jurisdiction)}
                      quote={c.quote}
                      source={c.source}
                      title={c.title}
                      simulated
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {lastResult.resolvedConflicts.length > 0 && (
            <div className="card p-6 border-emerald-200 bg-emerald-50/40">
              <h3 className="font-display font-semibold text-emerald-900 mb-3">Conflicts resolved by the amendment</h3>
              <ul className="space-y-2">
                {lastResult.resolvedConflicts.map((t, i) => (
                  <li key={i} className="text-[13.5px] text-emerald-900 flex gap-2 leading-relaxed">
                    <MinusCircle className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" /> {t}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {lastResult.newConflicts.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-display font-semibold text-navy-900">New conflicts surfaced</h3>
              {lastResult.newConflicts.map((c, i) => (
                <div key={i} className="card p-5 border-red-200">
                  <Badge tone="red">New conflict</Badge>
                  <p className="font-medium text-navy-900 mt-2">{c.tension}</p>
                  <p className="text-[13.5px] text-slate-700 mt-1.5 leading-relaxed">{c.explanation}</p>
                  <p className="text-[12px] text-slate-500 mt-2 font-mono">
                    {c.a.section} vs. {c.b.section} · severity: {c.severity}
                  </p>
                </div>
              ))}
            </div>
          )}

          {lastResult.changedSolutions.length > 0 && (
            <div className="card p-6">
              <h3 className="font-display font-semibold text-navy-900 mb-3">Revised technical recommendations</h3>
              <ul className="space-y-2.5">
                {lastResult.changedSolutions.map((s, i) => (
                  <li key={i} className="text-[13.5px] flex flex-wrap items-center gap-2 text-slate-700">
                    <span className="text-slate-400 line-through">{s.before}</span>
                    <RotateCcw className="w-3.5 h-3.5 text-gold-600" />
                    <span className="font-medium text-navy-900">{s.after}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {activeAmendment && !lastResult && !running && (
        <p className="text-[13px] text-slate-500">Amendment “{activeAmendment.label}” applied. Inject another to re-evaluate again.</p>
      )}
    </div>
  );
}
