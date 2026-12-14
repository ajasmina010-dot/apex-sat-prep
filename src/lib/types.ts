export type Section = 'math' | 'rw';
export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Choice {
  label: string;
  text: string;
}

export interface Question {
  id: string;
  section: Section;
  topic: string;
  difficulty: Difficulty;
  module: number;
  prompt: string;
  choices: Choice[];
  answer: string;
  hints: string[];
  explanation: string;
  why_wrong: Record<string, string>;
}

export interface TopicBreakdown {
  section: Section;
  topic: string;
  correct: number;
  total: number;
}

export interface AttemptResult {
  id?: string;
  rwRaw: number;
  rwTotal: number;
  mathRaw: number;
  mathTotal: number;
  rwScore: number;
  mathScore: number;
  totalScore: number;
  durationSeconds: number;
  breakdown: TopicBreakdown[];
  answers: Record<string, string>;
}

export interface AttemptRow {
  id: string;
  rw_raw: number;
  rw_total: number;
  math_raw: number;
  math_total: number;
  rw_score: number;
  math_score: number;
  total_score: number;
  duration_seconds: number;
  created_at: string;
}

export const SECTION_META: Record<Section, { name: string; short: string }> = {
  math: { name: 'Math', short: 'Math' },
  rw: { name: 'Reading and Writing', short: 'R&W' },
};
