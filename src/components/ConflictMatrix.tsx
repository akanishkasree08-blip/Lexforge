import { Scale, ArrowRight } from 'lucide-react';
import { CitationCard, SectionTitle, SeverityPill, Badge } from './ui';
import { TOPIC_LABELS, JURISDICTIONS, type Jurisdiction } from '@/lib/corpus';
import type { ConflictPair } from '@/lib/engine';

const jName = (code: Jurisdiction) => JURISDICTIONS.find((j) => j.code === code)?.name ?? code;
const jFlag = (code: Jurisdiction) => JURISDICTIONS.find((j) => j.code === code)?.flag ?? '';

export default function ConflictMatrix({ conflicts }: { conflicts: ConflictPair[] }) {
  if (!conflicts.length) {
    return (
      <div className="card p-8 text-center">
        <Scale className="w-8 h-8 text-emerald-500 mx-auto mb-3" strokeWidth={1.5} />
        <h3 className="font-display font-semibold text-navy-900 mb-1">No cross-jurisdiction conflicts detected</h3>
        <p className="text-sm text-slate-500 max-w-md mx-auto">
          For the provisions retrieved from the corpus, LexForge found no pair of statutes whose
          obligations pull in opposite directions. This is an evidence-based negative finding, not a
          guarantee of compliance.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {conflicts.map((c, i) => (
        <div key={i} className="card overflow-hidden animate-fadeUp" style={{ animationDelay: `${i * 60}ms` }}>
          <div className="px-5 py-3.5 border-b border-slate-100 bg-gradient-to-r from-navy-50/80 to-white flex flex-wrap items-center gap-2.5">
            <SeverityPill severity={c.severity} />
            <Badge tone="slate">{TOPIC_LABELS[c.topic]}</Badge>
            <span className="text-[13px] font-medium text-navy-900 ml-auto">{c.tension}</span>
          </div>

          <div className="p-5">
            <div className="grid md:grid-cols-[1fr_auto_1fr] gap-4 items-stretch">
              <div>
                <div className="text-[12px] font-semibold text-navy-700 mb-2 flex items-center gap-1.5">
                  <span aria-hidden>{jFlag(c.a.jurisdiction)}</span> {jName(c.a.jurisdiction)}
                </div>
                <CitationCard
                  section={c.a.section}
                  instrument={c.a.instrument}
                  jurisdiction={jName(c.a.jurisdiction)}
                  quote={c.a.quote}
                  source={c.a.source}
                  title={c.a.title}
                />
              </div>

              <div className="hidden md:flex items-center justify-center">
                <span className="w-9 h-9 rounded-full bg-navy-900 flex items-center justify-center shadow-sm">
                  <Scale className="w-4 h-4 text-gold-300" />
                </span>
              </div>

              <div>
                <div className="text-[12px] font-semibold text-navy-700 mb-2 flex items-center gap-1.5">
                  <span aria-hidden>{jFlag(c.b.jurisdiction)}</span> {jName(c.b.jurisdiction)}
                </div>
                <CitationCard
                  section={c.b.section}
                  instrument={c.b.instrument}
                  jurisdiction={jName(c.b.jurisdiction)}
                  quote={c.b.quote}
                  source={c.b.source}
                  title={c.b.title}
                />
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="text-[12px] font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
                <ArrowRight className="w-3.5 h-3.5 text-gold-600" /> Why these provisions conflict
              </div>
              <p className="text-[13.5px] text-slate-700 leading-relaxed">{c.explanation}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
