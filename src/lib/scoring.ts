import type { Question, Section, TopicBreakdown } from '@/lib/types';

/**
 * Estimated scaled score for one section (200-800).
 * Linear: perfect raw earns 800, zero earns 200.
 */
export function scaleSectionScore(raw: number, total: number): number {
  if (total <= 0) return 200;
  const pct = Math.min(1, Math.max(0, raw / total));
  return Math.round(200 + 600 * pct);
}

export function buildBreakdown(questions: Question[], answers: Record<string, string>): TopicBreakdown[] {
  const map = new Map<string, TopicBreakdown>();
  for (const q of questions) {
    const key = `${q.section}:${q.topic}`;
    if (!map.has(key)) {
      map.set(key, { section: q.section, topic: q.topic, correct: 0, total: 0 });
    }
    const entry = map.get(key)!;
    entry.total += 1;
    if (answers[q.id] === q.answer) entry.correct += 1;
  }
  return Array.from(map.values()).sort((a, b) => a.section.localeCompare(b.section) || a.topic.localeCompare(b.topic));
}

export function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function formatDuration(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

export function sectionOf(q: Question): Section {
  return q.section;
}
