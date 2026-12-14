import { Award, Printer } from 'lucide-react';

export interface CertificateData {
  studentName: string;
  totalScore: number;
  rwScore: number;
  mathScore: number;
  date: Date;
  verificationId: string;
}

export default function Certificate({ data, onBack }: { data: CertificateData; onBack: () => void }) {
  const dateStr = data.date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <button
          onClick={onBack}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Back to score report
        </button>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
        >
          <Printer size={16} /> Print / Save as PDF
        </button>
      </div>

      <div className="print-area mx-auto max-w-3xl rounded-sm bg-white p-2 shadow-sm print:shadow-none">
        <div className="border-4 border-double border-blue-900/80 px-6 py-12 text-center sm:px-14">
          <div className="flex items-center justify-center gap-2 text-blue-800">
            <Award size={28} />
            <span className="text-sm font-bold uppercase tracking-[0.3em]">Apex SAT Prep</span>
          </div>

          <p className="mt-10 text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">
            Certificate of Achievement
          </p>
          <p className="mt-6 text-sm text-slate-600">This certifies that</p>
          <p className="mt-3 font-serif text-3xl font-bold text-slate-900 sm:text-4xl">{data.studentName}</p>
          <p className="mx-auto mt-6 max-w-md text-sm leading-relaxed text-slate-600">
            has completed a full-length SAT practice examination and achieved the following
            estimated scores on the 400-1600 scale.
          </p>

          <div className="mt-10 grid grid-cols-3 gap-4">
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-4">
              <p className="text-2xl font-extrabold tabular-nums text-slate-900 sm:text-3xl">{data.totalScore}</p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">Total · 400-1600</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-4">
              <p className="text-2xl font-extrabold tabular-nums text-slate-900 sm:text-3xl">{data.rwScore}</p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">Reading &amp; Writing</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-4">
              <p className="text-2xl font-extrabold tabular-nums text-slate-900 sm:text-3xl">{data.mathScore}</p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">Math</p>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-6 text-sm text-slate-600 sm:flex-row sm:items-end">
            <div>
              <p className="font-semibold text-slate-900">{dateStr}</p>
              <p className="mt-1 border-t border-slate-300 pt-1 text-xs">Date of completion</p>
            </div>
            <div className="text-center sm:text-right">
              <p className="font-mono font-semibold text-slate-900">{data.verificationId}</p>
              <p className="mt-1 border-t border-slate-300 pt-1 text-xs">Verification ID</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
