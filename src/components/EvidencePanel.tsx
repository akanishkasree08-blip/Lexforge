import { useState } from 'react';
import { ChevronDown, BookOpen } from 'lucide-react';
import { CitationCard, SectionTitle, EmptyState } from './ui';
import { JURISDICTIONS, type Jurisdiction } from '@/lib/corpus';
import type { Citation } from '@/lib/engine';

const jName = (code: Jurisdiction) => JURISDICTIONS.find((j) => j.code === code)?.name ?? code;

export default function EvidencePanel({ citations }: { citations: Citation[] }) {
  const [openId, setOpenId] = useState<string | null>(citations[0]?.entryId ?? null);

  if (!citations.length) {
    return (
      <EmptyState
        title="No statutory evidence retrieved"
        body="The Legal Research Agent found no provision in the corpus matching this feature and jurisdiction combination. Nothing is asserted without evidence."
      />
    );
  }

  const grouped = citations.reduce<Record<string, Citation[]>>((acc, c) => {
    (acc[c.jurisdiction] ??= []).push(c);
    return acc;
  }, {});

  return (
    <div>
      <SectionTitle hint="Verbatim text of every provision the analysis relies on, with instrument and official source. Nothing here is generated — only retrieved.">
        Statutory evidence ({citations.length} provisions)
      </SectionTitle>
      <div className="space-y-4">
        {Object.entries(grouped).map(([jur, items]) => (
          <div key={jur}>
            <div className="flex items-center gap-2 mb-2.5">
              <span className="text-base" aria-hidden>
                {JURISDICTIONS.find((j) => j.code === jur)?.flag}
              </span>
              <span className="text-[13px] font-semibold text-navy-800">{jName(jur as Jurisdiction)}</span>
              <span className="text-[12px] text-slate-400">{items.length} provision{items.length > 1 ? 's' : ''}</span>
            </div>
            <div className="space-y-2">
              {items.map((c) => {
                const open = openId === c.entryId;
                return (
                  <div key={c.entryId} className="card overflow-hidden">
                    <button
                      onClick={() => setOpenId(open ? null : c.entryId)}
                      className="w-full px-4 py-3 flex items-center gap-3 text-left hover:bg-navy-50/50 transition-colors"
                    >
                      <BookOpen className="w-4 h-4 text-navy-500 shrink-0" />
                      <span className="font-mono text-[12.5px] font-semibold text-navy-800">{c.section}</span>
                      <span className="text-[13px] text-slate-600 truncate">{c.title}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 ml-auto shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {open && (
                      <div className="px-4 pb-4 animate-fadeIn">
                        <CitationCard
                          section={c.section}
                          instrument={c.instrument}
                          jurisdiction={jName(c.jurisdiction)}
                          quote={c.quote}
                          source={c.source}
                          title={c.title}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
