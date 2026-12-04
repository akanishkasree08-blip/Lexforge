import { BookOpen, AlertOctagon, Wrench, FileCheck2, ShieldAlert } from 'lucide-react';
import { StatCard } from './ui';
import type { AnalysisResult } from '@/lib/engine';

export default function Dashboard({ result }: { result: AnalysisResult }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        icon={<BookOpen className="w-5 h-5" strokeWidth={1.75} />}
        label="Verified citations"
        value={result.citations.length}
        sub={`from ${result.jurisdictions.length} jurisdiction${result.jurisdictions.length > 1 ? 's' : ''}`}
        tone="navy"
      />
      <StatCard
        icon={<AlertOctagon className="w-5 h-5" strokeWidth={1.75} />}
        label="Detected conflicts"
        value={result.conflicts.length}
        sub={
          result.conflicts.some((c) => c.severity === 'Critical')
            ? 'includes at least one critical finding'
            : result.conflicts.length
              ? 'statutorily evidenced tensions'
              : 'no cross-jurisdiction tension found'
        }
        tone={result.conflicts.length ? 'amber' : 'green'}
      />
      <StatCard
        icon={<Wrench className="w-5 h-5" strokeWidth={1.75} />}
        label="Engineered solutions"
        value={result.solutions.length}
        sub="rights-preserving workarounds"
        tone="gold"
      />
      <StatCard
        icon={result.unverifiedTopics.length ? <ShieldAlert className="w-5 h-5" /> : <FileCheck2 className="w-5 h-5" strokeWidth={1.75} />}
        label="Unverified areas"
        value={result.unverifiedTopics.length}
        sub={
          result.unverifiedTopics.length
            ? result.unverifiedTopics.slice(0, 2).join(', ') + (result.unverifiedTopics.length > 2 ? '…' : '')
            : 'all core areas evidenced'
        }
        tone={result.unverifiedTopics.length ? 'amber' : 'green'}
      />
    </div>
  );
}
