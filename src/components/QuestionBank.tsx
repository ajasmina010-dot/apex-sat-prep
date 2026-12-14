import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen, CheckCircle2, ChevronLeft, ChevronRight, Eye, Filter, Sigma, X,
} from 'lucide-react';
import AIHelpPanel from '@/components/AIHelpPanel';
import { supabase } from '@/lib/supabase';
import type { Difficulty, Question, Section } from '@/lib/types';
import { formatClock } from '@/lib/scoring';

interface Props {
  questions: Question[];
  onBack: () => void;
}

const DIFFS: Difficulty[] = ['easy', 'medium', 'hard'];

export default function QuestionBank({ questions, onBack }: Props) {
  const [section, setSection] = useState<Section | 'all'>('all');
  const [topic, setTopic] = useState<string>('all');
  const [difficulty, setDifficulty] = useState<Difficulty | 'all'>('all');
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [hintState, setHintState] = useState<Record<string, number>>({});
  const [showAI, setShowAI] = useState<Record<string, boolean>>({});
  const [showExplanation, setShowExplanation] = useState<Record<string, boolean>>({});
  const [startedAt] = useState<number>(() => Date.now());

  const topics = useMemo(
    () => Array.from(new Set(questions.map((q) => q.topic))).sort(),
    [questions]
  );

  const filtered = useMemo(
    () =>
      questions.filter(
        (q) =>
          (section === 'all' || q.section === section) &&
          (topic === 'all' || q.topic === topic) &&
          (difficulty === 'all' || q.difficulty === difficulty)
      ),
    [questions, section, topic, difficulty]
  );

  useEffect(() => setIndex(0), [section, topic, difficulty]);

  const q = filtered[index];
  const answeredCount = Object.keys(checked).length;

  // Reset per-question panels when navigating
  const key = q?.id ?? '';
  const isChecked = !!checked[key];
  const isMarked = !!selected[key];
  const isCorrect = isMarked && selected[key] === q?.answer;
  const hintsUsed = hintState[key] ?? 0;

  if (!q && filtered.length > 0) {
    return null;
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-slate-900"
        >
          <ChevronLeft size={16} /> Home
        </button>
        <p className="text-sm text-slate-500">
          {answeredCount} of {filtered.length} answered · {formatClock(Math.floor((Date.now() - startedAt) / 1000))} elapsed
        </p>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
          <BookOpen size={17} />
        </span>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">Question Bank</h1>
          <p className="text-sm text-slate-500">Practice freely - hints, answers, and full explanations unlocked.</p>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2 text-slate-500">
          <Filter size={15} />
          <span className="text-xs font-semibold uppercase tracking-wide">Filters</span>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <div>
            <label className="text-xs font-medium text-slate-500">Section</label>
            <select
              value={section}
              onChange={(e) => { setSection(e.target.value as Section | 'all'); setTopic('all'); }}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              <option value="all">All sections</option>
              <option value="math">Math</option>
              <option value="rw">Reading and Writing</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-500">Topic</label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              <option value="all">All topics</option>
              {topics.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-500">Difficulty</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as Difficulty | 'all')}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              <option value="all">All difficulties</option>
              {DIFFS.map((d) => (
                <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Question area */}
      {filtered.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white/60 p-10 text-center">
          <Sigma size={28} className="mx-auto text-slate-400" />
          <p className="mt-3 font-medium text-slate-700">No questions match these filters.</p>
          <p className="text-sm text-slate-500">Try broadening your selection.</p>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                  {q.section === 'math' ? 'Math' : 'Reading and Writing'}
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{q.topic}</span>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                    q.difficulty === 'easy'
                      ? 'bg-emerald-50 text-emerald-700'
                      : q.difficulty === 'medium'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {q.difficulty}
                </span>
              </div>
              <span className="text-sm font-medium text-slate-500">
                {index + 1} / {filtered.length}
              </span>
            </div>

            <p className="mt-5 whitespace-pre-line text-[15px] leading-relaxed text-slate-900">{q.prompt}</p>

            <div className="mt-5 space-y-2.5">
              {q.choices.map((c) => {
                const chosen = selected[key] === c.label;
                const correct = c.label === q.answer;
                let cls = 'border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50/50';
                if (isChecked && correct) cls = 'border-emerald-400 bg-emerald-50';
                else if (isChecked && chosen && !correct) cls = 'border-rose-400 bg-rose-50';
                else if (chosen) cls = 'border-blue-500 bg-blue-50';
                return (
                  <button
                    key={c.label}
                    onClick={() => !isChecked && setSelected((s) => ({ ...s, [key]: c.label }))}
                    className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition ${cls}`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold ${
                        chosen ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {c.label}
                    </span>
                    <span className="text-sm leading-relaxed text-slate-800">{c.text}</span>
                    {isChecked && correct && <CheckCircle2 size={18} className="ml-auto shrink-0 text-emerald-600" />}
                    {isChecked && chosen && !correct && <X size={18} className="ml-auto shrink-0 text-rose-600" />}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              {!isChecked ? (
                <button
                  onClick={() => setChecked((c) => ({ ...c, [key]: true }))}
                  disabled={!isMarked}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Check Answer
                </button>
              ) : (
                <button
                  onClick={() => setShowExplanation((s) => ({ ...s, [key]: !s[key] }))}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  <Eye size={15} />
                  {showExplanation[key] ? 'Hide' : 'Show'} Full Explanation
                </button>
              )}
              <button
                onClick={() => setShowAI((s) => ({ ...s, [key]: !s[key] }))}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                  showAI[key]
                    ? 'bg-blue-100 text-blue-700'
                    : 'border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
                }`}
              >
                AI Help
              </button>
            </div>

            {/* Explanation */}
            {isChecked && showExplanation[key] && (
              <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/80 p-5">
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Explanation</p>
                <p className="mt-2 text-sm leading-relaxed text-slate-800">{q.explanation}</p>
                <p className="mt-4 text-xs font-bold uppercase tracking-wide text-slate-500">Why the other choices fail</p>
                <ul className="mt-2 space-y-1.5">
                  {Object.entries(q.why_wrong).map(([label, why]) => (
                    <li key={label} className="text-sm leading-relaxed text-slate-700">
                      <span className="font-bold text-slate-900">{label}.</span> {why}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right rail: AI Help */}
          <div>
            {showAI[key] ? (
              <AIHelpPanel
                hints={q.hints}
                revealedCount={hintsUsed}
                onReveal={() => setHintState((h) => ({ ...h, [key]: Math.min((h[key] ?? 0) + 1, q.hints.length) }))}
                onClose={() => setShowAI((s) => ({ ...s, [key]: false }))}
              />
            ) : (
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm font-semibold text-slate-900">Practice tip</p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  Commit to an answer before checking. Then read why every wrong choice fails —
                  that is where the points come from on test day.
                </p>
              </div>
            )}

            {/* Question navigator */}
            <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Navigator</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {filtered.map((item, i) => (
                  <button
                    key={item.id}
                    onClick={() => setIndex(i)}
                    className={`h-8 w-8 rounded-lg text-xs font-semibold transition ${
                      i === index
                        ? 'bg-blue-600 text-white'
                        : checked[item.id]
                          ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Prev / next */}
      {filtered.length > 0 && (
        <div className="mt-6 flex items-center justify-between">
          <button
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
            disabled={index === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
          >
            <ChevronLeft size={15} /> Previous
          </button>
          <button
            onClick={() => setIndex((i) => Math.min(filtered.length - 1, i + 1))}
            disabled={index >= filtered.length - 1}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
          >
            Next <ChevronRight size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
