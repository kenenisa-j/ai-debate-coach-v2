export interface DiagnosticRow {
  category: 'Logic (Logos)' | 'Evidence (Ethos)' | 'Persuasion (Pathos)';
  score: number;
  feedback: string;
  tip: string;
}

export interface TimelineEvent {
  id: string;
  round: number;
  title: string;
  type: 'info' | 'warning' | 'error';
  description: string;
}

export interface DebaterArchetypeProfile {
  name: string;
  emoji: string;
  description: string;
  strengths: string[];
  weaknesses: string[];
}

export interface PostDebateViewProps {
  masterScore: number;
  diagnostics: DiagnosticRow[];
  timeline: TimelineEvent[];
  archetype?: DebaterArchetypeProfile;
}
