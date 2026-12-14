import { useEffect, useState } from 'react';
import { GraduationCap, Loader2 } from 'lucide-react';
import Home from '@/components/Home';
import QuestionBank from '@/components/QuestionBank';
import MockExam from '@/components/MockExam';
import Results from '@/components/Results';
import { supabase } from '@/lib/supabase';
import type { AttemptResult, AttemptRow, Question } from '@/lib/types';

type View = 'home' | 'bank' | 'mock' | 'results';

export default function App() {
  const [view, setView] = useState<View>('home');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [history, setHistory] = useState<AttemptRow[]>([]);
  const [lastResult, setLastResult] = useState<AttemptResult | null>(null);
  const [lastVerificationId, setLastVerificationId] = useState('');

  useEffect(() => {
    supabase
      .from('questions')
      .select('*')
      .then(({ data, error }) => {
        if (error) {
          setLoadError('Could not load the question bank. Please refresh the page.');
          setLoading(false);
          return;
        }
        setQuestions(
          (data ?? []).map((row: any) => ({
            ...row,
            choices: typeof row.choices === 'string' ? JSON.parse(row.choices) : row.choices,
            hints: typeof row.hints === 'string' ? JSON.parse(row.hints) : row.hints,
            why_wrong: typeof row.why_wrong === 'string' ? JSON.parse(row.why_wrong) : row.why_wrong,
          }))
        );
        setLoading(false);
      });

    supabase
      .from('mock_attempts')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10)
      .then(({ data }) => {
        if (data) setHistory(data);
      });
  }, []);

  const handleMockSubmit = (result: AttemptResult) => {
    const suffix = Array.from(crypto.getRandomValues(new Uint8Array(4)))
      .map((b) => (b % 36).toString(36).toUpperCase().padStart(1, '0'))
      .join('');
    const verificationId = `APEX-${new Date().getFullYear()}-${suffix}`;
    setLastResult(result);
    setLastVerificationId(verificationId);
    setView('results');
    supabase
      .from('mock_attempts')
      .insert({
        rw_raw: result.rwRaw,
        rw_total: result.rwTotal,
        math_raw: result.mathRaw,
        math_total: result.mathTotal,
        rw_score: result.rwScore,
        math_score: result.mathScore,
        total_score: result.totalScore,
        duration_seconds: result.durationSeconds,
        breakdown: result.breakdown,
        verification_id: verificationId,
      })
      .select()
      .then(({ data }) => {
        if (data && data[0]) {
          setHistory((h) => [data[0] as AttemptRow, ...h].slice(0, 10));
        }
      });
  };

  const goHome = () => setView('home');

  let screen: React.ReactNode;
  if (loading) {
    screen = (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex items-center gap-2 text-slate-500">
          <Loader2 size={20} className="animate-spin" />
          <span className="text-sm font-medium">Loading your practice workspace...</span>
        </div>
      </div>
    );
  } else if (loadError) {
    screen = (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="max-w-sm rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
          <p className="font-semibold text-rose-800">Something went wrong</p>
          <p className="mt-1 text-sm text-rose-600">{loadError}</p>
        </div>
      </div>
    );
  } else if (view === 'home') {
    screen = <Home questionCount={questions.length} history={history} onStartBank={() => setView('bank')} onStartMock={() => setView('mock')} />;
  } else if (view === 'bank') {
    screen = <QuestionBank questions={questions} onBack={goHome} />;
  } else if (view === 'mock') {
    screen = <MockExam questions={questions} onBack={goHome} onSubmit={handleMockSubmit} />;
  } else {
    screen = lastResult ? <Results result={lastResult} verificationId={lastVerificationId} onBack={goHome} /> : <Home questionCount={questions.length} history={history} onStartBank={() => setView('bank')} onStartMock={() => setView('mock')} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased">
      {view !== 'mock' && (
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
            <button onClick={goHome} className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
                <GraduationCap size={18} />
              </span>
              <span className="text-base font-extrabold tracking-tight text-slate-900">Apex SAT Prep</span>
            </button>
            <nav className="flex items-center gap-1">
              <button
                onClick={() => setView('bank')}
                className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                  view === 'bank' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Question Bank
              </button>
              <button
                onClick={() => setView('mock')}
                className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                  view === 'results' ? 'bg-teal-50 text-teal-700' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Mock Exam
              </button>
            </nav>
          </div>
        </header>
      )}
      {screen}
    </div>
  );
}
