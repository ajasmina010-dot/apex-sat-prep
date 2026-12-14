import { Bot, BookOpen, GraduationCap, History, Layers, Sparkles, Timer } from 'lucide-react';
import type { AttemptRow } from '@/lib/types';

interface Props {
  questionCount: number;
  history: AttemptRow[];
  onStartBank: () => void;
  onStartMock: () => void;
}

const FEATURES = [
  {
    icon: BookOpen,
    title: 'Question Bank',
    desc: 'Filter Math and Reading & Writing practice by topic and difficulty. Every question includes progressive AI hints and full answer explanations.',
  },
  {
    icon: Timer,
    title: 'Full Mock Exam',
    desc: 'A Bluebook-style, timed, multi-module exam with mark-for-review and a real 400-1600 scaled score at the end.',
  },
  {
    icon: Bot,
    title: 'AI Help, Never Paywalled',
    desc: 'Step-by-step hints that guide your thinking without spoiling the answer. Free on every question, in every mode.',
  },
];

export default function Home({ questionCount, history, onStartBank, onStartMock }: Props) {
  const best = history.reduce<number | null>((acc, h) => (acc === null || h.total_score > acc ? h.total_score : acc), null);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      {/* Hero */}
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-3.5 py-1.5 text-xs font-semibold text-blue-700">
          <Sparkles size={13} /> 100% free - no accounts, no Pro badges, no locked tests
        </span>
        <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
          Practice for the SAT,
          <span className="text-blue-600"> distraction-free.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
          Two modes, one calm workspace: drill a filterable question bank with AI-guided hints
          and complete explanations, or sit a full timed mock exam scored on the real 400-1600 scale.
        </p>
      </div>

      {/* Mode cards */}
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        <button
          onClick={onStartBank}
          className="group rounded-2xl border border-slate-200 bg-white p-7 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
            <BookOpen size={20} />
          </span>
          <h2 className="mt-4 text-lg font-bold text-slate-900">Question Bank</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            Practice {questionCount}+ questions by section, topic, and difficulty.
            Check answers instantly and unpack every option.
          </p>
          <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-blue-600 transition group-hover:gap-2">
            Start practicing
          </span>
        </button>

        <button
          onClick={onStartMock}
          className="group rounded-2xl border border-slate-200 bg-white p-7 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-lg"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-600 text-white">
            <Timer size={20} />
          </span>
          <h2 className="mt-4 text-lg font-bold text-slate-900">Full Mock Exam</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            Timed modules across Reading & Writing and Math, with mark-for-review,
            a review screen, and a 400-1600 scaled score report.
          </p>
          <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-teal-600 transition group-hover:gap-2">
            Start exam
          </span>
        </button>
      </div>

      {/* Feature strip */}
      <div className="mt-10 grid gap-5 sm:grid-cols-3">
        {FEATURES.map((f) => (
          <div key={f.title} className="rounded-xl border border-slate-100 bg-white/70 p-5">
            <f.icon size={18} className="text-blue-600" />
            <h3 className="mt-2.5 text-sm font-bold text-slate-900">{f.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">{f.desc}</p>
          </div>
        ))}
      </div>

      {/* Progress snapshot */}
      {history.length > 0 && (
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <History size={18} />
            </span>
            <div>
              <p className="text-sm font-bold text-slate-900">
                {history.length} mock exam{history.length > 1 ? 's' : ''} completed
              </p>
              <p className="text-sm text-slate-500">
                {best !== null && <>Your best total: <span className="font-bold text-slate-700">{best}/1600</span></>}
              </p>
            </div>
          </div>
          <button onClick={onStartMock} className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800">
            Beat your best
          </button>
        </div>
      )}

      <p className="mt-10 flex items-center justify-center gap-1.5 text-xs text-slate-400">
        <GraduationCap size={13} />
        <Layers size={13} className="mx-1" />
        Built for focused practice - everything unlocked from the start.
      </p>
    </div>
  );
}
