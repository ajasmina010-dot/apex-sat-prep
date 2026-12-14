import { useEffect, useState } from 'react';
import { Award, ChevronLeft, History, ScrollText, Target, TrendingUp } from 'lucide-react';
import Certificate, { type CertificateData } from '@/components/Certificate';
import type { AttemptResult, AttemptRow, Section, TopicBreakdown } from '@/lib/types';
import { formatDuration } from '@/lib/scoring';
import { supabase } from '@/lib/supabase';

interface Props {
  result: AttemptResult;
  verificationId: string;
  onBack: () => void;
}

function ScoreRing({ score, max, label }: { score: number; max: number; label: string }) {
  const pct = score / max;
  const r = 54;
  const circ = 2 * Math.PI * r;
  return (
    <div className="relative flex h-36 w-36 items-center justify-center">
      <svg className="h-36 w-36 -rotate-90" viewBox="0 0 128 128">
        <circle cx="64" cy="64" r={r} fill="none" stroke="#e2e8f0" strokeWidth="10" />
        <circle
          cx="64" cy="64" r={r} fill="none"
          stroke="currentColor" strokeWidth="10" strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={circ * (1 - pct)}
          className="text-blue-600 transition-all duration-1000"
        />
      </svg>
      <div className="absolute text-center">
        <p className="text-3xl font-extrabold tabular-nums text-slate-900">{score}</p>
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      </div>
    </div>
  );
}

function SectionBar({ name, score, raw, total, color }: {
  name: string; score: number; raw: number; total: number; color: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-800">{name}</p>
        <p className="text-xl font-extrabold tabular-nums text-slate-900">{score}</p>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full ${color} transition-all duration-1000`}
          style={{ width: `${((score - 200) / 600) * 100}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-slate-500">
        Raw: {raw}/{total} correct ({total > 0 ? Math.round((raw / total) * 100) : 0}%)
      </p>
    </div>
  );
}

export default function Results({ result, verificationId, onBack }: Props) {
  const [history, setHistory] = useState<AttemptRow[]>([]);
  const [name, setName] = useState('');
  const [certificate, setCertificate] = useState<CertificateData | null>(null);

  useEffect(() => {
    supabase
      .from('mock_attempts')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10)
      .then(({ data }) => {
        if (data) setHistory(data);
      });
  }, []);

  const totalRaw = result.rwRaw + result.mathRaw;
  const totalQ = result.rwTotal + result.mathTotal;
  const accuracy = totalQ > 0 ? Math.round((totalRaw / totalQ) * 100) : 0;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-slate-900"
      >
        <ChevronLeft size={16} /> Home
      </button>

      <div className="mt-4 flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
          <Award size={18} />
        </span>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">Your Score Report</h1>
          <p className="text-sm text-slate-500">
            Completed in {formatDuration(result.durationSeconds)} · {totalRaw}/{totalQ} correct ({accuracy}% accuracy)
          </p>
        </div>
      </div>

      {/* Total score hero */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-gradient-to-br from-blue-50 via-white to-teal-50 p-8 text-center shadow-sm">
        <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Total SAT Score</p>
        <p className="mt-2 text-6xl font-extrabold tabular-nums tracking-tight text-slate-900">
          {result.totalScore}
        </p>
        <p className="mt-1 text-sm text-slate-500">out of 1600 · scale 400-1600</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-8">
          <ScoreRing score={result.rwScore} max={800} label="R&W 200-800" />
          <ScoreRing score={result.mathScore} max={800} label="Math 200-800" />
        </div>
      </div>

      {/* Section breakdown */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <SectionBar
          name="Reading and Writing"
          score={result.rwScore}
          raw={result.rwRaw}
          total={result.rwTotal}
          color="bg-teal-500"
        />
        <SectionBar
          name="Math"
          score={result.mathScore}
          raw={result.mathRaw}
          total={result.mathTotal}
          color="bg-blue-500"
        />
      </div>

      {/* Topic breakdown */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <Target size={16} className="text-slate-500" />
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-600">Section Breakdown by Topic</h2>
        </div>
        <div className="mt-4 space-y-3">
          {result.breakdown.map((b: TopicBreakdown) => {
            const pct = b.total > 0 ? Math.round((b.correct / b.total) * 100) : 0;
            return (
              <div key={`${b.section}:${b.topic}`}>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-700">
                    <span className={`mr-2 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                      b.section === 'math' ? 'bg-blue-50 text-blue-700' : 'bg-teal-50 text-teal-700'
                    }`}>
                      {b.section === 'math' ? 'Math' : 'R&W'}
                    </span>
                    {b.topic}
                  </span>
                  <span className="font-semibold tabular-nums text-slate-600">{b.correct}/{b.total}</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${b.section === 'math' ? 'bg-blue-500' : 'bg-teal-500'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Certificate */}
      <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50/60 p-6 shadow-sm print:hidden">
        <div className="flex items-center gap-2">
          <ScrollText size={16} className="text-amber-600" />
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-600">Certificate of Achievement</h2>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Enter your name to generate a printable certificate with your scores,
          completion date, and a unique verification ID.
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            maxLength={60}
            className="flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
          <button
            onClick={() =>
              setCertificate({
                studentName: name.trim() || 'SAT Student',
                totalScore: result.totalScore,
                rwScore: result.rwScore,
                mathScore: result.mathScore,
                date: new Date(),
                verificationId,
              })
            }
            className="rounded-lg bg-amber-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-amber-700"
          >
            Generate Certificate
          </button>
        </div>
        {certificate && (
          <div className="mt-6">
            <Certificate data={certificate} onBack={() => setCertificate(null)} />
          </div>
        )}
      </div>

      {/* History */}
      {history.length > 0 && (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <History size={16} className="text-slate-500" />
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-600">Recent Attempts</h2>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-400">
                  <th className="pb-2 pr-4 font-semibold">Date</th>
                  <th className="pb-2 pr-4 font-semibold">Total</th>
                  <th className="pb-2 pr-4 font-semibold">R&W</th>
                  <th className="pb-2 pr-4 font-semibold">Math</th>
                  <th className="pb-2 font-semibold">Time</th>
                </tr>
              </thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h.id} className="border-b border-slate-50 last:border-0">
                    <td className="py-2.5 pr-4 text-slate-600">
                      {new Date(h.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </td>
                    <td className="py-2.5 pr-4 font-bold tabular-nums text-slate-900">{h.total_score}</td>
                    <td className="py-2.5 pr-4 tabular-nums text-slate-600">{h.rw_score}</td>
                    <td className="py-2.5 pr-4 tabular-nums text-slate-600">{h.math_score}</td>
                    <td className="py-2.5 tabular-nums text-slate-500">{formatDuration(h.duration_seconds)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {history.length > 1 && (
            <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-400">
              <TrendingUp size={12} />
              Compare your totals across attempts to track progress.
            </p>
          )}
        </div>
      )}

      <div className="mt-8 pb-10">
        <button
          onClick={onBack}
          className="w-full rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700"
        >
          Back to Home
        </button>
      </div>
    </div>
  );
}
