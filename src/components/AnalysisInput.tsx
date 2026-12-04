import { useId, useState } from 'react';
import { Play, Loader2, AlertCircle } from 'lucide-react';
import { JURISDICTIONS, type Jurisdiction } from '@/lib/corpus';
import { DEMO_FEATURE } from '@/lib/engine';

export default function AnalysisInput({
  onRun,
  running,
  error,
}: {
  onRun: (feature: string, jurisdictions: Jurisdiction[]) => void;
  running: boolean;
  error: string | null;
}) {
  const [feature, setFeature] = useState('');
  const [selected, setSelected] = useState<Jurisdiction[]>([]);
  const id = useId();

  const toggle = (code: Jurisdiction) =>
    setSelected((prev) => (prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]));

  const canRun = feature.trim().length >= 12 && selected.length >= 1 && !running;

  return (
    <div className="card p-6 sm:p-7">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-5">
        <div>
          <h2 className="font-display text-xl font-semibold text-navy-900">New compliance analysis</h2>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Describe a product feature and pick at least one jurisdiction. LexForge will only cite
            provisions that exist in its statutory corpus.
          </p>
        </div>
        <button
          onClick={() => {
            setFeature(DEMO_FEATURE);
            setSelected(['EU', 'IN']);
          }}
          disabled={running}
          className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-navy-200 bg-navy-50 px-3.5 py-2 text-[13px] font-medium text-navy-800 hover:bg-navy-100 transition-colors disabled:opacity-50"
        >
          Load demo scenario
        </button>
      </div>

      <label htmlFor={`${id}-feature`} className="block text-[13px] font-medium text-slate-700 mb-1.5">
        Proposed business product feature
      </label>
      <textarea
        id={`${id}-feature`}
        value={feature}
        onChange={(e) => setFeature(e.target.value)}
        rows={3}
        placeholder="e.g. Global customer-data auditing: our overseas audit team needs record-level access to customer information stored in another jurisdiction…"
        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-[14px] leading-relaxed text-ink-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-navy-300 focus:border-navy-400 transition resize-none"
      />

      <p className="block text-[13px] font-medium text-slate-700 mt-5 mb-2">Regulatory jurisdictions</p>
      <div className="grid sm:grid-cols-2 gap-3">
        {JURISDICTIONS.map((j) => {
          const active = selected.includes(j.code);
          return (
            <button
              key={j.code}
              onClick={() => toggle(j.code)}
              aria-pressed={active}
              className={`text-left rounded-xl border px-4 py-3.5 transition-all duration-200 ${
                active
                  ? 'border-navy-500 bg-navy-50 ring-1 ring-navy-400'
                  : 'border-slate-200 bg-white hover:border-navy-300 hover:bg-navy-50/40'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="text-lg" aria-hidden>{j.flag}</span>
                <span className="font-semibold text-[14px] text-navy-900">{j.name}</span>
                <span
                  className={`ml-auto w-4 h-4 rounded-full border-2 transition-colors ${
                    active ? 'border-navy-600 bg-navy-600' : 'border-slate-300'
                  }`}
                >
                  {active && <span className="block w-full h-full rounded-full bg-navy-600" />}
                </span>
              </div>
              <p className="text-[12px] text-slate-500 mt-1 leading-relaxed">
                Corpus: {j.instruments.length} instrument{j.instruments.length !== 1 ? 's' : ''}
              </p>
            </button>
          );
        })}
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
          <p className="text-[13px] text-red-700">{error}</p>
        </div>
      )}

      <div className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <button
          onClick={() => canRun && onRun(feature.trim(), selected)}
          disabled={!canRun}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy-900 px-6 py-3 text-[14px] font-semibold text-white shadow-sm hover:bg-navy-800 active:scale-[0.99] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
          {running ? 'Agents working…' : 'Run five-agent analysis'}
        </button>
        <p className="text-[12px] text-slate-400">
          {feature.trim().length < 12
            ? 'Describe the feature in at least a sentence.'
            : selected.length < 1
              ? 'Select at least one jurisdiction.'
              : 'Ready. Every output will carry exact statutory quotations.'}
        </p>
      </div>
    </div>
  );
}
