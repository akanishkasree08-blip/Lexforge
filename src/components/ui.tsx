import type { ReactNode } from 'react';
import { Scale, ShieldCheck, AlertTriangle, BadgeCheck } from 'lucide-react';

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="w-9 h-9 rounded-xl bg-navy-900 flex items-center justify-center shadow-sm">
        <Scale className="w-5 h-5 text-gold-300" strokeWidth={1.75} />
      </span>
      {!compact && (
        <span className="leading-tight">
          <span className="font-display font-semibold text-navy-900 text-lg tracking-tight block">
            Lex<span className="text-gold-600">Forge</span>
          </span>
          <span className="block text-[10px] uppercase tracking-[0.18em] text-slate-500 -mt-0.5">
            Regulatory Conflict Resolver
          </span>
        </span>
      )}
    </div>
  );
}

export function Badge({
  tone,
  children,
}: {
  tone: 'navy' | 'gold' | 'green' | 'amber' | 'red' | 'slate';
  children: ReactNode;
}) {
  const tones: Record<string, string> = {
    navy: 'bg-navy-50 text-navy-700 border-navy-200',
    gold: 'bg-gold-50 text-gold-700 border-gold-200',
    green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
    red: 'bg-red-50 text-red-700 border-red-200',
    slate: 'bg-slate-50 text-slate-600 border-slate-200',
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function VerifiedTag({ verified }: { verified: boolean }) {
  if (verified) {
    return (
      <Badge tone="green">
        <BadgeCheck className="w-3 h-3" /> Verified citation
      </Badge>
    );
  }
  return (
    <Badge tone="amber">
      <AlertTriangle className="w-3 h-3" /> Unverified
    </Badge>
  );
}

export function SeverityPill({ severity }: { severity: 'Critical' | 'High' | 'Medium' }) {
  const map = {
    Critical: 'bg-red-50 text-red-700 border-red-200',
    High: 'bg-amber-50 text-amber-700 border-amber-200',
    Medium: 'bg-navy-50 text-navy-700 border-navy-200',
  } as const;
  return (
    <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${map[severity]}`}>
      {severity}
    </span>
  );
}

export function StatCard({
  icon,
  label,
  value,
  sub,
  tone = 'navy',
}: {
  icon: ReactNode;
  label: string;
  value: string | number;
  sub?: string;
  tone?: 'navy' | 'gold' | 'green' | 'amber';
}) {
  const tones = {
    navy: 'text-navy-700 bg-navy-50',
    gold: 'text-gold-600 bg-gold-50',
    green: 'text-emerald-600 bg-emerald-50',
    amber: 'text-amber-600 bg-amber-50',
  } as const;
  return (
    <div className="card p-5 flex items-start gap-4">
      <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${tones[tone]}`}>
        {icon}
      </span>
      <div className="min-w-0">
        <div className="text-2xl font-display font-semibold text-navy-900 leading-tight">{value}</div>
        <div className="text-[13px] font-medium text-slate-600">{label}</div>
        {sub && <div className="text-[11px] text-slate-400 mt-0.5">{sub}</div>}
      </div>
    </div>
  );
}

export function DisclaimerBanner() {
  return (
    <div className="rounded-xl border border-gold-200 bg-gold-50 px-4 py-3 flex items-start gap-3">
      <ShieldCheck className="w-4 h-4 text-gold-600 mt-0.5 shrink-0" />
      <p className="text-[13px] text-gold-800 leading-relaxed">
        LexForge provides compliance-engineering drafts for informational purposes only and does not
        constitute formal legal advice.
      </p>
    </div>
  );
}

export function SectionTitle({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <div className="mb-4">
      <h2 className="font-display text-xl font-semibold text-navy-900">{children}</h2>
      {hint && <p className="text-[13px] text-slate-500 mt-0.5">{hint}</p>}
    </div>
  );
}

export function CitationCard({
  section,
  instrument,
  jurisdiction,
  quote,
  source,
  title,
  simulated,
}: {
  section: string;
  instrument: string;
  jurisdiction: string;
  quote: string;
  source: string;
  title: string;
  simulated?: boolean;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-4 py-2.5 bg-navy-50/70 border-b border-slate-100 flex flex-wrap items-center gap-2">
        <span className="font-mono text-[12px] font-semibold text-navy-800">{section}</span>
        <span className="text-[12px] text-slate-500">{title}</span>
        {simulated && <Badge tone="amber">Simulated amendment</Badge>}
        <span className="ml-auto text-[11px] text-slate-400 font-medium">{jurisdiction}</span>
      </div>
      <div className="p-4 space-y-3">
        <blockquote className="statute-quote">“{quote}”</blockquote>
        <div className="text-[11px] text-slate-500 leading-relaxed">
          <span className="font-semibold text-slate-600">{instrument}</span>
          <br />
          {source}
        </div>
      </div>
    </div>
  );
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="card p-10 text-center">
      <Scale className="w-10 h-10 text-slate-300 mx-auto mb-3" strokeWidth={1.5} />
      <h3 className="font-display font-semibold text-navy-900 mb-1">{title}</h3>
      <p className="text-sm text-slate-500 max-w-md mx-auto leading-relaxed">{body}</p>
    </div>
  );
}
