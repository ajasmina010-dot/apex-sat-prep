import { Bot, Lightbulb, CheckCircle2 } from 'lucide-react';

interface Props {
  hints: string[];
  revealedCount: number;
  onReveal: () => void;
  onClose?: () => void;
  compact?: boolean;
}

export default function AIHelpPanel({ hints, revealedCount, onReveal, onClose, compact }: Props) {
  const revealed = hints.slice(0, revealedCount);
  const exhausted = revealedCount >= hints.length;

  return (
    <div className={`rounded-xl border border-blue-200 bg-blue-50/70 ${compact ? 'p-4' : 'p-5'}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
            <Bot size={17} />
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-900">AI Help</p>
            <p className="text-xs text-slate-500">Step-by-step guidance, never the answer</p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-600"
            aria-label="Close AI Help"
          >
            <Lightbulb size={16} />
          </button>
        )}
      </div>

      <div className="mt-3 space-y-2.5">
        {revealed.length === 0 && (
          <p className="text-sm text-slate-600">
            Stuck? I can walk you through the concept with a nudge in the right direction —
            you decide when you have seen enough.
          </p>
        )}
        {revealed.map((hint, i) => (
          <div key={i} className="flex gap-2.5 rounded-lg bg-white/80 p-3 ring-1 ring-blue-100">
            <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-blue-600" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">Hint {i + 1}</p>
              <p className="mt-0.5 text-sm leading-relaxed text-slate-700">{hint}</p>
            </div>
          </div>
        ))}
      </div>

      {!exhausted && (
        <button
          onClick={onReveal}
          className="mt-3 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.98]"
        >
          <Lightbulb size={15} />
          {revealedCount === 0 ? 'Give me a hint' : `Hint ${revealedCount + 1} of ${hints.length}`}
        </button>
      )}
      {exhausted && revealed.length > 0 && (
        <p className="mt-3 text-xs font-medium text-blue-700">
          That is every hint for this question — try applying them and commit to an answer.
        </p>
      )}
    </div>
  );
}
