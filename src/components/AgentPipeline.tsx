import { AGENTS } from '@/lib/engine';

export default function AgentPipeline({
  statuses,
}: {
  statuses: Array<'queued' | 'running' | 'done'>;
}) {
  return (
    <ol className="space-y-2.5">
      {AGENTS.map((agent, i) => {
        const st = statuses[i] ?? 'queued';
        return (
          <li
            key={agent.name}
            className={`flex items-start gap-3 rounded-xl border p-3.5 transition-all duration-300 ${
              st === 'running'
                ? 'border-gold-300 bg-gold-50/60 shadow-sm'
                : st === 'done'
                  ? 'border-emerald-200 bg-emerald-50/40'
                  : 'border-slate-200 bg-white opacity-60'
            }`}
          >
            <span
              className={`w-7 h-7 rounded-lg flex items-center justify-center text-[12px] font-bold shrink-0 mt-0.5 ${
                st === 'done'
                  ? 'bg-emerald-500 text-white'
                  : st === 'running'
                    ? 'bg-gold-400 text-navy-950 animate-pulseSoft'
                    : 'bg-slate-100 text-slate-400'
              }`}
            >
              {st === 'done' ? '✓' : i + 1}
            </span>
            <div className="min-w-0">
              <div className="text-[13.5px] font-semibold text-navy-900">{agent.name}</div>
              <div className="text-[12px] text-slate-500 leading-relaxed">{agent.description}</div>
            </div>
            {st === 'running' && (
              <span className="ml-auto text-[11px] font-medium text-gold-700 shrink-0 mt-1">working…</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
