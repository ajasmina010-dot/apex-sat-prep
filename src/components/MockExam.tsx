import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle, Bot, Check, ChevronLeft, ChevronRight, Clock, Flag, Grid3x3, X,
} from 'lucide-react';
import AIHelpPanel from '@/components/AIHelpPanel';
import type { AttemptResult, Question, Section } from '@/lib/types';
import { formatClock } from '@/lib/scoring';

interface Props {
  questions: Question[];
  onBack: () => void;
  onSubmit: (result: AttemptResult) => void;
}

interface ModuleDef {
  section: Section;
  module: number;
  timeLimitSeconds: number;
}

const MODULE_TIME: Record<string, number> = {
  'rw:1': 8 * 60,
  'rw:2': 8 * 60,
  'math:1': 7 * 60,
  'math:2': 7 * 60,
};

export default function MockExam({ questions, onBack, onSubmit }: Props) {
  const modules = useMemo<ModuleDef[]>(() => {
    const defs: ModuleDef[] = [];
    for (const section of ['rw', 'math'] as Section[]) {
      const mods = Array.from(new Set(questions.filter((q) => q.section === section).map((q) => q.module))).sort();
      for (const module of mods) {
        defs.push({ section, module, timeLimitSeconds: MODULE_TIME[`${section}:${module}`] ?? 8 * 60 });
      }
    }
    return defs;
  }, [questions]);

  const [moduleIdx, setModuleIdx] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [marked, setMarked] = useState<Record<string, boolean>>({});
  const [showAI, setShowAI] = useState<Record<string, boolean>>({});
  const [hintState, setHintState] = useState<Record<string, number>>({});
  const [showNav, setShowNav] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(modules[0]?.timeLimitSeconds ?? 480);
  const [elapsed, setElapsed] = useState(0);
  const submittedRef = useRef(false);

  const current = modules[moduleIdx];
  const moduleQuestions = useMemo(
    () => questions.filter((q) => q.section === current.section && q.module === current.module),
    [questions, current]
  );
  const q = moduleQuestions[qIdx];

  // Timer: per-module countdown plus total elapsed
  useEffect(() => {
    const t = setInterval(() => {
      setElapsed((e) => e + 1);
      setSecondsLeft((s) => {
        if (s <= 1) {
          // auto-advance or auto-submit when a module runs out
          if (moduleIdx < modules.length - 1) {
            setModuleIdx((m) => m + 1);
            setQIdx(0);
            return modules[moduleIdx + 1].timeLimitSeconds;
          }
          if (!submittedRef.current) {
            submittedRef.current = true;
            handleSubmitRef.current();
          }
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moduleIdx, modules]);

  // Keep a ref to the latest submit closure for the timer
  const handleSubmitRef = useRef<() => void>(() => {});
  const buildResult = (): AttemptResult => {
    const sectionStats = (section: Section) => {
      const qs = questions.filter((x) => x.section === section);
      const raw = qs.filter((x) => answers[x.id] === x.answer).length;
      return { raw, total: qs.length };
    };
    const rw = sectionStats('rw');
    const math = sectionStats('math');
    const scale = (raw: number, total: number) =>
      total === 0 ? 200 : Math.round(200 + 600 * (raw / total));
    const rwScore = scale(rw.raw, rw.total);
    const mathScore = scale(math.raw, math.total);
    const map = new Map<string, { section: Section; topic: string; correct: number; total: number }>();
    for (const x of questions) {
      const k = `${x.section}:${x.topic}`;
      if (!map.has(k)) map.set(k, { section: x.section, topic: x.topic, correct: 0, total: 0 });
      const e = map.get(k)!;
      e.total += 1;
      if (answers[x.id] === x.answer) e.correct += 1;
    }
    return {
      rwRaw: rw.raw,
      rwTotal: rw.total,
      mathRaw: math.raw,
      mathTotal: math.total,
      rwScore,
      mathScore,
      totalScore: rwScore + mathScore,
      durationSeconds: elapsed,
      breakdown: Array.from(map.values()),
      answers,
    };
  };
  handleSubmitRef.current = () => onSubmit(buildResult());

  if (!q) return null;

  const isMarked = !!marked[q.id];
  const chosen = answers[q.id];
  const answeredInModule = moduleQuestions.filter((x) => answers[x.id]).length;
  const lowTime = secondsLeft <= 60;

  const goToModule = (i: number) => {
    setModuleIdx(i);
    setQIdx(0);
    setShowNav(false);
    setSecondsLeft(modules[i].timeLimitSeconds);
  };

  const submit = () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    onSubmit(buildResult());
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      {/* Top exam bar */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <span
              className={`rounded-md px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-white ${
                current.section === 'math' ? 'bg-blue-600' : 'bg-teal-600'
              }`}
            >
              {current.section === 'math' ? 'Math' : 'Reading and Writing'}
            </span>
            <span className="hidden text-sm font-medium text-slate-600 sm:inline">
              Module {current.module} · Question {qIdx + 1} of {moduleQuestions.length}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-bold tabular-nums ${
                lowTime ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200' : 'bg-slate-100 text-slate-800'
              }`}
            >
              <Clock size={15} className={lowTime ? 'animate-pulse' : ''} />
              {formatClock(secondsLeft)}
            </span>
            <button
              onClick={() => setShowNav((s) => !s)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <Grid3x3 size={15} /> Review
            </button>
          </div>
        </div>
        {/* Module tabs */}
        <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-2 sm:px-6">
          {modules.map((m, i) => (
            <button
              key={`${m.section}:${m.module}`}
              onClick={() => i <= moduleIdx && goToModule(i)}
              disabled={i > moduleIdx}
              className={`whitespace-nowrap rounded-md px-3 py-1 text-xs font-semibold transition ${
                i === moduleIdx
                  ? 'bg-slate-900 text-white'
                  : i < moduleIdx
                    ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    : 'bg-slate-50 text-slate-300'
              }`}
            >
              {m.section === 'math' ? 'Math' : 'R&W'} · M{m.module}
            </button>
          ))}
        </div>
      </header>

      {/* Review drawer */}
      {showNav && (
        <div className="fixed inset-0 z-30 flex justify-end bg-slate-900/30" onClick={() => setShowNav(false)}>
          <div className="h-full w-full max-w-sm overflow-y-auto bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Question Review</h2>
              <button onClick={() => setShowNav(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100">
                <X size={18} />
              </button>
            </div>
            {modules.map((m, mi) => {
              const mq = questions.filter((x) => x.section === m.section && x.module === m.module);
              return (
                <div key={`${m.section}:${m.module}`} className="mt-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    {m.section === 'math' ? 'Math' : 'Reading and Writing'} · Module {m.module}
                  </p>
                  <div className="mt-2 grid grid-cols-5 gap-2">
                    {mq.map((item, qi) => {
                      const answered = !!answers[item.id];
                      const flagged = !!marked[item.id];
                      const currentHere = mi === moduleIdx;
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            if (!currentHere) return;
                            setQIdx(qi);
                            setShowNav(false);
                          }}
                          className={`relative h-10 rounded-lg text-sm font-semibold transition ${
                            currentHere && qi === qIdx
                              ? 'bg-blue-600 text-white'
                              : flagged
                                ? 'bg-amber-100 text-amber-800 ring-1 ring-amber-300'
                                : answered
                                  ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          } ${currentHere ? '' : 'opacity-70'}`}
                        >
                          {qi + 1}
                          {flagged && <Flag size={9} className="absolute right-0.5 top-0.5 text-amber-600" />}
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-1.5 text-xs text-slate-400">
                    {mq.filter((x) => answers[x.id]).length}/{mq.length} answered
                  </p>
                </div>
              );
            })}
            <div className="mt-6 space-y-2 text-xs text-slate-500">
              <p><span className="mr-1.5 inline-block h-3 w-3 rounded bg-emerald-50 ring-1 ring-emerald-200 align-middle" /> Answered</p>
              <p><span className="mr-1.5 inline-block h-3 w-3 rounded bg-amber-100 ring-1 ring-amber-300 align-middle" /> Marked for review</p>
              <p><span className="mr-1.5 inline-block h-3 w-3 rounded bg-slate-100 align-middle" /> Unanswered</p>
            </div>
            <button
              onClick={() => { setShowNav(false); setConfirmSubmit(true); }}
              className="mt-6 w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              Submit Exam
            </button>
          </div>
        </div>
      )}

      {/* Submit confirmation */}
      {confirmSubmit && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center gap-2 text-amber-600">
              <AlertTriangle size={20} />
              <h3 className="text-base font-bold text-slate-900">Submit your exam?</h3>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              You answered {Object.keys(answers).length} of {questions.length} questions.
              Unanswered questions are scored as incorrect. Your scaled score (400-1600)
              is calculated immediately after submission.
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                onClick={() => setConfirmSubmit(false)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Keep working
              </button>
              <button
                onClick={submit}
                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-bold text-white transition hover:bg-blue-700"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Question body */}
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-slate-500">
              Question {qIdx + 1} of {moduleQuestions.length}
            </p>
            <button
              onClick={() => setMarked((m) => ({ ...m, [q.id]: !m[q.id] }))}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                isMarked
                  ? 'bg-amber-100 text-amber-800 ring-1 ring-amber-300'
                  : 'border border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Flag size={13} />
              {isMarked ? 'Marked for review' : 'Mark for review'}
            </button>
          </div>

          <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-slate-900">{q.prompt}</p>

          <div className="mt-5 space-y-2.5">
            {q.choices.map((c) => {
              const isChosen = chosen === c.label;
              let cls = 'border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50/50';
              if (isChosen) cls = 'border-blue-500 bg-blue-50 ring-1 ring-blue-200';
              return (
                <button
                  key={c.label}
                  onClick={() => setAnswers((a) => ({ ...a, [q.id]: c.label }))}
                  className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition ${cls}`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold ${
                      isChosen ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {isChosen ? <Check size={13} /> : c.label}
                  </span>
                  <span className="text-sm leading-relaxed text-slate-800">{c.text}</span>
                </button>
              );
            })}
          </div>

          {/* AI Help available during the exam - no explanations */}
          <div className="mt-5">
            {showAI[q.id] ? (
              <AIHelpPanel
                hints={q.hints}
                revealedCount={hintState[q.id] ?? 0}
                onReveal={() => setHintState((h) => ({ ...h, [q.id]: Math.min((h[q.id] ?? 0) + 1, q.hints.length) }))}
                onClose={() => setShowAI((s) => ({ ...s, [q.id]: false }))}
                compact
              />
            ) : (
              <button
                onClick={() => setShowAI((s) => ({ ...s, [q.id]: true }))}
                className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
              >
                <Bot size={15} /> AI Help
              </button>
            )}
            <p className="mt-2 text-xs text-slate-400">
              Explanations are hidden during the exam and unlock after you submit.
            </p>
          </div>
        </div>

        {/* Bottom nav */}
        <div className="mt-5 flex items-center justify-between pb-8">
          <button
            onClick={() => setQIdx((i) => Math.max(0, i - 1))}
            disabled={qIdx === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
          >
            <ChevronLeft size={15} /> Previous
          </button>
          <span className="text-xs text-slate-400">{answeredInModule}/{moduleQuestions.length} answered in module</span>
          {qIdx < moduleQuestions.length - 1 ? (
            <button
              onClick={() => setQIdx((i) => i + 1)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Next <ChevronRight size={15} />
            </button>
          ) : moduleIdx < modules.length - 1 ? (
            <button
              onClick={() => goToModule(moduleIdx + 1)}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Next module
            </button>
          ) : (
            <button
              onClick={() => setConfirmSubmit(true)}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-emerald-700"
            >
              Finish exam
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
