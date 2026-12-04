import { AMENDMENTS, type AmendmentSpec } from './engine';

// ---------------------------------------------------------------------------
// Delay helpers to make the multi-agent pipeline feel alive (min durations)
// ---------------------------------------------------------------------------

export const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export interface AgentRunHandle {
  cancel: () => void;
}

// ---------------------------------------------------------------------------
// Report generation (opens a printable window — no external deps)
// ---------------------------------------------------------------------------

export interface ReportMeta {
  feature: string;
  jurisdictions: string[];
  generatedAt: string;
  conflictCount: number;
  citationCount: number;
  unverifiedCount: number;
  isDemo: boolean;
  amendmentApplied?: string;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function openReportHtml(meta: ReportMeta, reportHtml: string): void {
  const win = window.open('', '_blank', 'width=880,height=1000');
  if (!win) return;
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>LexForge Compliance Report — ${escapeHtml(meta.generatedAt)}</title>
<style>
  body { font-family: Georgia, 'Times New Roman', serif; color: #101828; margin: 48px; line-height: 1.55; }
  .brand { letter-spacing: 0.2em; font-size: 12px; color: #a86d15; text-transform: uppercase; margin-bottom: 4px; }
  h1 { font-size: 28px; margin: 0 0 4px 0; }
  h2 { font-size: 18px; margin-top: 28px; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; }
  .meta { color: #475569; font-size: 13px; margin-bottom: 24px; }
  .disclaimer { background: #fbf9ed; border: 1px solid #eedd9d; padding: 12px 16px; border-radius: 8px; font-size: 13px; margin: 24px 0; }
  .finding { margin-bottom: 14px; }
  .finding .claim { font-weight: bold; }
  .cited { background: #f2f6fb; border-left: 3px solid #16294a; padding: 8px 12px; margin-top: 6px; font-family: 'Courier New', monospace; font-size: 12px; }
  .unverified { background: #fef3c7; border-left: 3px solid #d97706; padding: 8px 12px; margin-top: 6px; font-size: 12px; }
  .badge { display: inline-block; padding: 2px 8px; border-radius: 10px; font-size: 11px; font-family: Arial, sans-serif; }
  .ok { background: #dcfce7; color: #166534; }
  .unv { background: #fef3c7; color: #92400e; }
  .sol { margin-bottom: 18px; }
  .sol .detail { margin: 6px 0; }
  .sol ul { margin: 6px 0 0 18px; padding: 0; font-size: 14px; }
  .meta-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin: 16px 0; }
  .meta-item { border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; text-align: center; }
  .meta-item .num { font-size: 22px; font-weight: bold; }
  .meta-item .lbl { font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
  footer { margin-top: 32px; border-top: 1px solid #e2e8f0; padding-top: 12px; font-size: 11px; color: #94a3b8; }
  @media print { body { margin: 24px; } }
</style>
</head>
<body>
  <div class="brand">LEXFORGE — Cross-Jurisdictional Regulatory Conflict Resolver</div>
  <h1>Compliance-Engineering Draft Report</h1>
  <div class="meta">
    Feature analysed: ${escapeHtml(meta.feature)}<br/>
    Jurisdictions: ${escapeHtml(meta.jurisdictions.join(' × '))} · Generated: ${escapeHtml(meta.generatedAt)}
    ${meta.amendmentApplied ? `<br/>Amendment simulated: ${escapeHtml(meta.amendmentApplied)}` : ''}
  </div>
  <div class="meta-grid">
    <div class="meta-item"><div class="num">${meta.citationCount}</div><div class="lbl">Cited provisions</div></div>
    <div class="meta-item"><div class="num">${meta.conflictCount}</div><div class="lbl">Conflicts</div></div>
    <div class="meta-item"><div class="num">${meta.unverifiedCount}</div><div class="lbl">Unverified claims</div></div>
    <div class="meta-item"><div class="num">${meta.isDemo ? 'DEMO' : 'LIVE'}</div><div class="lbl">Run type</div></div>
  </div>
  ${reportHtml}
  <div class="disclaimer">LexForge provides compliance-engineering drafts for informational purposes only and does not constitute formal legal advice.</div>
  <footer>Every statutory quotation above was retrieved verbatim from the LexForge corpus. Claims that could not be verified against the corpus are marked Unverified rather than supported with invented citations.</footer>
</body>
</html>`;
  win.document.write(html);
  win.document.close();
}

export { AMENDMENTS };
export type { AmendmentSpec };
