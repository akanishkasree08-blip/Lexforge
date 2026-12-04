import { FileDown, FileSearch, ShieldAlert, BookOpen } from 'lucide-react';
import { SectionTitle, VerifiedTag, CitationCard, Badge } from './ui';
import { JURISDICTIONS } from '@/lib/corpus';
import type { AnalysisResult } from '@/lib/engine';
import { openReportHtml, type ReportMeta } from '@/lib/report';

const jName = (code: string) => JURISDICTIONS.find((j) => j.code === code)?.name ?? code;

export default function ReportGenerator({ result }: { result: AnalysisResult }) {
  const generate = () => {
    const findingsHtml = result.findings
      .map((f) => {
        const badge = f.verified
          ? '<span class="badge ok">Verified</span>'
          : '<span class="badge unv">Unverified</span>';
        const body = f.citation
          ? `<div class="cited"><strong>${f.citation.section}</strong> — ${f.citation.instrument}<br/>“${f.citation.quote}”<br/><em>${f.citation.source}</em></div>`
          : `<div class="unverified">${f.note ?? 'Not verifiable against the corpus.'}</div>`;
        return `<div class="finding"><span class="claim">${f.claim}</span> ${badge}${body}</div>`;
      })
      .join('');

    const conflictsHtml = result.conflicts.length
      ? `<h2>Detected conflicts</h2>` +
        result.conflicts
          .map(
            (c) =>
              `<div class="finding"><span class="claim">[${c.severity}] ${c.tension}</span><div class="cited">${c.a.section} (${jName(c.a.jurisdiction)}) vs. ${c.b.section} (${jName(c.b.jurisdiction)})<br/>“${c.a.quote}”<br/>“${c.b.quote}”</div><p>${c.explanation}</p></div>`
          )
          .join('')
      : '<h2>Detected conflicts</h2><p>No cross-jurisdictional conflict was established from the corpus for this scenario.</p>';

    const solutionsHtml = `<h2>Recommended engineering solutions</h2>` +
      result.solutions
        .map(
          (s) =>
            `<div class="sol"><strong>${s.title}</strong><p class="detail">${s.detail}</p><ul>${s.preservesRights
              .map((r) => `<li>Rights preserved: ${r}</li>`)
              .join('')}${s.needsVerification.map((v) => `<li>Verify: ${v}</li>`).join('')}</ul></div>`
        )
        .join('');

    const meta: ReportMeta = {
      feature: result.feature,
      jurisdictions: result.jurisdictions.map(jName),
      generatedAt: new Date(result.timestamp).toLocaleString(),
      conflictCount: result.conflicts.length,
      citationCount: result.citations.length,
      unverifiedCount: result.findings.filter((f) => !f.verified).length,
      isDemo: result.isDemo,
      amendmentApplied: result.amendmentLabel,
    };

    openReportHtml(meta, findingsHtml + conflictsHtml + solutionsHtml);
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
        <SectionTitle hint="Every claim below carries the exact retrieved quotation, or is explicitly marked Unverified. LexForge never invents a citation.">
          Evidence-based report
        </SectionTitle>
        <button
          onClick={generate}
          className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-[13.5px] font-semibold text-white shadow-sm hover:bg-navy-800 active:scale-[0.99] transition-all"
        >
          <FileDown className="w-4 h-4" /> Generate printable report
        </button>
      </div>

      <div className="card divide-y divide-slate-100">
        {result.findings.map((f, i) => (
          <div key={i} className="p-5">
            <div className="flex flex-wrap items-center gap-2.5">
              {f.verified ? (
                <BookOpen className="w-4 h-4 text-navy-500 shrink-0" />
              ) : (
                <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0" />
              )}
              <p className="text-[14px] font-medium text-navy-900 leading-snug">{f.claim}</p>
              <span className="ml-auto"><VerifiedTag verified={f.verified} /></span>
            </div>
            {f.citation ? (
              <div className="mt-3">
                <CitationCard
                  section={f.citation.section}
                  instrument={f.citation.instrument}
                  jurisdiction={jName(f.citation.jurisdiction)}
                  quote={f.citation.quote}
                  source={f.citation.source}
                  title={f.citation.title}
                />
              </div>
            ) : (
              f.note && (
                <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
                  <Badge tone="amber">Unverified</Badge>
                  <p className="text-[13px] text-amber-800 mt-1.5 leading-relaxed">{f.note}</p>
                </div>
              )
            )}
          </div>
        ))}
      </div>

      <p className="mt-4 text-[12px] text-slate-400 flex items-center gap-1.5">
        <FileSearch className="w-3.5 h-3.5" />
        The printable report opens in a new window and can be saved or printed as PDF from your browser.
      </p>
    </div>
  );
}
