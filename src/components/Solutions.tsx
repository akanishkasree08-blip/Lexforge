import { CheckCircle2, HelpCircle, BookMarked } from 'lucide-react';
import { SectionTitle, Badge } from './ui';
import { findEntry, JURISDICTIONS, type Jurisdiction } from '@/lib/corpus';
import type { Solution } from '@/lib/engine';

const jName = (code: Jurisdiction) => JURISDICTIONS.find((j) => j.code === code)?.name ?? code;

export default function Solutions({ solutions }: { solutions: Solution[] }) {
  return (
    <div>
      <SectionTitle hint="Every solution is engineered so that no mandatory statutory right — such as erasure or breach notification — is removed or weakened. Anything the corpus cannot confirm is flagged for verification, never asserted.">
        Smart Solution Generator
      </SectionTitle>
      <div className="space-y-5">
        {solutions.map((s, i) => (
          <div key={i} className="card p-6 animate-fadeUp" style={{ animationDelay: `${i * 60}ms` }}>
            <h3 className="font-display text-lg font-semibold text-navy-900">{s.title}</h3>
            <p className="text-[14px] text-slate-700 leading-relaxed mt-2">{s.detail}</p>

            <div className="grid md:grid-cols-2 gap-4 mt-5">
              <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
                <div className="text-[12px] font-semibold text-emerald-700 mb-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Mandatory rights preserved
                </div>
                <ul className="space-y-1.5">
                  {s.preservesRights.map((r, j) => (
                    <li key={j} className="text-[13px] text-emerald-900 leading-relaxed flex gap-2">
                      <span className="text-emerald-500 mt-0.5 shrink-0">•</span>{r}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-amber-100 bg-amber-50/50 p-4">
                <div className="text-[12px] font-semibold text-amber-700 mb-2 flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4" /> Needs verification against actual law
                </div>
                <ul className="space-y-1.5">
                  {s.needsVerification.map((r, j) => (
                    <li key={j} className="text-[13px] text-amber-900 leading-relaxed flex gap-2">
                      <span className="text-amber-500 mt-0.5 shrink-0">•</span>{r}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {s.basedOn.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <BookMarked className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-[12px] text-slate-500 font-medium">Statutory basis:</span>
                {s.basedOn.map((id) => {
                  const e = findEntry(id);
                  if (!e) return null;
                  return (
                    <Badge key={id} tone="navy">
                      {e.section} · {jName(e.jurisdiction as Jurisdiction)}
                    </Badge>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
